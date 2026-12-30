import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const resume = vi.fn(() => Promise.resolve());
const oscillators = vi.fn();
const buffers = vi.fn();

const param = () => ({
  value: 0,
  setValueAtTime: vi.fn(),
  exponentialRampToValueAtTime: vi.fn(),
});

const node = () => ({
  type: "",
  buffer: null,
  gain: param(),
  frequency: param(),
  connect: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
});

class FakeAudioContext {
  state = "suspended";
  currentTime = 0;
  sampleRate = 100;
  destination = {};
  resume = resume;
  createGain = node;
  createBiquadFilter = node;
  createBufferSource = node;
  createBuffer(_: number, length: number, sampleRate: number) {
    buffers();
    const data = new Float32Array(length);
    return { sampleRate, getChannelData: () => data };
  }
  createOscillator = () => {
    oscillators();
    return node();
  };
}

beforeEach(() => {
  vi.resetModules();
  resume.mockClear();
  oscillators.mockClear();
  buffers.mockClear();
  vi.stubGlobal("AudioContext", FakeAudioContext);
  Object.defineProperty(navigator, "userActivation", {
    configurable: true,
    value: undefined,
  });
});

afterEach(() => vi.unstubAllGlobals());

describe("sounds", () => {
  it("stays quiet where audio is not available", async () => {
    vi.stubGlobal("AudioContext", undefined);
    const { playSound } = await import("./sounds");

    expect(() => playSound("open")).not.toThrow();
  });

  it("wakes a suspended context and reuses the click noise", async () => {
    const { playSound } = await import("./sounds");

    playSound("open");
    playSound("copy");

    expect(oscillators).toHaveBeenCalledTimes(3);
    expect(buffers).toHaveBeenCalledTimes(1);
    expect(resume).toHaveBeenCalled();
  });

  it("limits how often the hover sound can repeat", async () => {
    const clock = vi.spyOn(performance, "now");
    const { playSound } = await import("./sounds");

    clock.mockReturnValue(1000);
    playSound("hover");
    clock.mockReturnValue(1030);
    playSound("hover");
    clock.mockReturnValue(1200);
    playSound("hover");

    expect(oscillators).toHaveBeenCalledTimes(2);
    clock.mockRestore();
  });

  it("plays quiet and loud ticks", async () => {
    const clock = vi.spyOn(performance, "now");
    const { playSound } = await import("./sounds");

    clock.mockReturnValue(1000);
    playSound("tick");
    clock.mockReturnValue(2000);
    playSound("tick", { level: 9 });

    expect(resume).toHaveBeenCalledTimes(2);
    clock.mockRestore();
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const resume = vi.fn(() => Promise.resolve());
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
  Q: param(),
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
  createOscillator = node;
  createBiquadFilter = node;
  createBufferSource = node;

  createBuffer(_: number, length: number, sampleRate: number) {
    buffers();
    const data = new Float32Array(length);
    return { sampleRate, getChannelData: () => data };
  }
}

beforeEach(() => {
  vi.resetModules();
  resume.mockClear();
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

    expect(() => playSound("press")).not.toThrow();
  });

  it("builds the key press from noise, reusing the same buffer", async () => {
    const { playSound } = await import("./sounds");

    playSound("press");
    playSound("press");

    expect(buffers).toHaveBeenCalledTimes(1);
    expect(resume).toHaveBeenCalled();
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

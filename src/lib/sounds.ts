export type SoundName =
  | "tick"
  | "sweepUp"
  | "sweepDown"
  | "fail"
  | "recover"
  | "copy"
  | "success"
  | "enable"
  | "gear"
  | "press";

// Short mechanical clicks, built from filtered noise rather than tones.
type ClickSound = "press";

export interface SoundOptions {
  level?: number;
}

interface Tone {
  frequency: number;
  endFrequency?: number;
  type?: OscillatorType;
  delay?: number;
  duration: number;
  gain: number;
}

const MASTER_GAIN = 0.8;
const TICK_INTERVAL = 45;
const GEAR_INTERVAL = 22;

// Pentatonic notes (C5 D5 E5 G5 A5) so scrubbing across values always sounds
// pleasant, whatever order the days are visited in.
const TICK_NOTES = [523.25, 587.33, 659.25, 783.99, 880];

let context: AudioContext | null = null;
let master: GainNode | null = null;
let lastTick = 0;
let lastGear = 0;
let noise: AudioBuffer | null = null;

function getContext(): AudioContext | null {
  // Browsers only allow audio after the person has interacted with the page.
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) {
    return null;
  }

  if (!context) {
    if (typeof AudioContext === "undefined") return null;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = MASTER_GAIN;
    master.connect(context.destination);
  }

  if (context.state === "suspended") void context.resume();
  return context;
}

export function unlockAudio() {
  getContext();
}

function playTone(audio: AudioContext, tone: Tone) {
  if (!master) return;

  const start = audio.currentTime + (tone.delay ?? 0);
  const end = start + tone.duration;
  const oscillator = audio.createOscillator();
  const envelope = audio.createGain();

  oscillator.type = tone.type ?? "sine";
  oscillator.frequency.setValueAtTime(tone.frequency, start);
  if (tone.endFrequency) {
    oscillator.frequency.exponentialRampToValueAtTime(tone.endFrequency, end);
  }

  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(tone.gain, start + 0.006);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(envelope);
  envelope.connect(master);
  oscillator.start(start);
  oscillator.stop(end + 0.02);
}

// A shared half-second of white noise; gear ticks are shaped from it.
function getNoise(audio: AudioContext): AudioBuffer {
  if (noise && noise.sampleRate === audio.sampleRate) return noise;
  noise = audio.createBuffer(1, audio.sampleRate / 2, audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

// One tooth of a small ratchet: a tight, filtered click. Played in quick
// succession it reads as a gear turning ("trrr").
function playGear(audio: AudioContext) {
  if (!master) return;

  const start = audio.currentTime;
  const end = start + 0.015;
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const envelope = audio.createGain();

  source.buffer = getNoise(audio);
  filter.type = "bandpass";
  filter.frequency.value = 2800 + Math.random() * 1000;
  filter.Q.value = 2.2;

  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(
    0.07 + Math.random() * 0.03,
    start + 0.001
  );
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);

  source.connect(filter);
  filter.connect(envelope);
  envelope.connect(master);
  source.start(start);
  source.stop(end + 0.02);
}

interface NoiseTick {
  delay: number;
  frequency: number;
  q: number;
  /** Seconds until it has faded out. */
  decay: number;
  gain: number;
}

// A single filtered click shaped from the shared noise buffer.
function playNoiseTick(audio: AudioContext, tick: NoiseTick) {
  if (!master) return;

  const start = audio.currentTime + tick.delay;
  const end = start + tick.decay;
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const envelope = audio.createGain();

  source.buffer = getNoise(audio);
  filter.type = "bandpass";
  filter.frequency.value = tick.frequency;
  filter.Q.value = tick.q;

  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(tick.gain, start + 0.001);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);

  source.connect(filter);
  filter.connect(envelope);
  envelope.connect(master);
  source.start(start);
  source.stop(end + 0.02);
}

// A button being pressed: a sharp click with a soft low thock under it, then
// a lighter click as it comes back up.
function playPress(audio: AudioContext) {
  const jitter = () => 0.9 + Math.random() * 0.2;
  playNoiseTick(audio, {
    delay: 0.004,
    frequency: 2400 * jitter(),
    q: 4,
    decay: 0.012,
    gain: 0.32,
  });
  playNoiseTick(audio, {
    delay: 0.005,
    frequency: 750 * jitter(),
    q: 2,
    decay: 0.022,
    gain: 0.16,
  });
  playNoiseTick(audio, {
    delay: 0.065,
    frequency: 3100 * jitter(),
    q: 4,
    decay: 0.008,
    gain: 0.15,
  });
}

const CLICKS: Record<ClickSound, (audio: AudioContext) => void> = {
  press: playPress,
};

const RECIPES: Record<
  Exclude<SoundName, "tick" | "gear" | ClickSound>,
  Tone[]
> = {
  sweepUp: [{ frequency: 280, endFrequency: 880, duration: 0.32, gain: 0.05 }],
  sweepDown: [
    { frequency: 880, endFrequency: 280, duration: 0.32, gain: 0.05 },
  ],
  fail: [{ frequency: 150, endFrequency: 45, duration: 0.24, gain: 0.14 }],
  recover: [
    { frequency: 392, type: "triangle", duration: 0.11, gain: 0.06 },
    {
      frequency: 587.33,
      type: "triangle",
      delay: 0.09,
      duration: 0.2,
      gain: 0.06,
    },
  ],
  copy: [
    { frequency: 1200, duration: 0.04, gain: 0.05 },
    { frequency: 1600, delay: 0.045, duration: 0.05, gain: 0.05 },
  ],
  success: [
    { frequency: 523.25, type: "triangle", duration: 0.13, gain: 0.06 },
    {
      frequency: 659.25,
      type: "triangle",
      delay: 0.1,
      duration: 0.13,
      gain: 0.06,
    },
    {
      frequency: 783.99,
      type: "triangle",
      delay: 0.2,
      duration: 0.26,
      gain: 0.06,
    },
  ],
  enable: [
    { frequency: 660, type: "triangle", duration: 0.09, gain: 0.05 },
    {
      frequency: 880,
      type: "triangle",
      delay: 0.08,
      duration: 0.14,
      gain: 0.05,
    },
  ],
};

export function playSound(name: SoundName, options: SoundOptions = {}) {
  const audio = getContext();
  if (audio) play(audio, name, options);
}

function isClick(name: SoundName): name is ClickSound {
  return name in CLICKS;
}

function play(audio: AudioContext, name: SoundName, options: SoundOptions) {
  if (name === "tick") {
    const now = performance.now();
    if (now - lastTick < TICK_INTERVAL) return;
    lastTick = now;

    const level = Math.min(4, Math.max(0, options.level ?? 0));
    playTone(audio, {
      frequency: level === 0 ? 261.63 : TICK_NOTES[level],
      type: "triangle",
      duration: 0.07,
      gain: level === 0 ? 0.02 : 0.03 + level * 0.008,
    });
    return;
  }

  if (isClick(name)) {
    CLICKS[name](audio);
    return;
  }

  if (name === "gear") {
    const now = performance.now();
    if (now - lastGear < GEAR_INTERVAL) return;
    lastGear = now;
    playGear(audio);
    return;
  }

  RECIPES[name].forEach((tone) => playTone(audio, tone));
}

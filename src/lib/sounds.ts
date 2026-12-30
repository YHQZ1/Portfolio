export type SoundName =
  | "tick"
  | "hover"
  | "open"
  | "close"
  | "sweepUp"
  | "sweepDown"
  | "fail"
  | "copy"
  | "success"
  | "enable";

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
  attack?: number;
}

const MASTER_GAIN = 0.8;
const TICK_INTERVAL = 45;
const HOVER_INTERVAL = 90;

const TICK_NOTES = [523.25, 587.33, 659.25, 783.99, 880];

let context: AudioContext | null = null;
let master: GainNode | null = null;
let lastTick = 0;
let lastHover = 0;
let noise: AudioBuffer | null = null;

function getContext(): AudioContext | null {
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
  envelope.gain.exponentialRampToValueAtTime(
    tone.gain,
    start + (tone.attack ?? 0.004)
  );
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(envelope);
  envelope.connect(master!);
  oscillator.start(start);
  oscillator.stop(end + 0.02);
}

function getNoise(audio: AudioContext): AudioBuffer {
  if (noise && noise.sampleRate === audio.sampleRate) return noise;
  noise = audio.createBuffer(1, audio.sampleRate / 10, audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

interface Click {
  frequency: number;
  delay?: number;
  gain: number;
}

// A few milliseconds of high-passed noise: a light edge in front of a tone.
function playClick(audio: AudioContext, click: Click) {
  const start = audio.currentTime + (click.delay ?? 0);
  const end = start + 0.016;
  const source = audio.createBufferSource();
  const filter = audio.createBiquadFilter();
  const envelope = audio.createGain();

  source.buffer = getNoise(audio);
  filter.type = "highpass";
  filter.frequency.value = click.frequency;

  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(click.gain, start + 0.003);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);

  source.connect(filter);
  filter.connect(envelope);
  envelope.connect(master!);
  source.start(start);
  source.stop(end + 0.02);
}

interface Recipe {
  clicks?: Click[];
  tones: Tone[];
}

const RECIPES: Record<Exclude<SoundName, "tick">, Recipe> = {
  // Slow to start and very quiet, since it fires as the pointer crosses a grid.
  hover: {
    tones: [{ frequency: 659.25, duration: 0.12, gain: 0.018, attack: 0.02 }],
  },
  open: {
    clicks: [{ frequency: 2600, gain: 0.054 }],
    tones: [{ frequency: 1760, duration: 0.07, gain: 0.04 }],
  },
  close: {
    clicks: [{ frequency: 1950, gain: 0.045 }],
    tones: [{ frequency: 1174.66, duration: 0.055, gain: 0.035 }],
  },
  copy: {
    clicks: [
      { frequency: 3250, gain: 0.045 },
      { frequency: 3250, delay: 0.06, gain: 0.045 },
    ],
    tones: [
      { frequency: 2093, duration: 0.035, gain: 0.03 },
      { frequency: 2637, delay: 0.06, duration: 0.05, gain: 0.03 },
    ],
  },
  success: {
    clicks: [{ frequency: 3900, gain: 0.027 }],
    tones: [
      { frequency: 1046.5, duration: 0.14, gain: 0.045 },
      { frequency: 1318.51, delay: 0.07, duration: 0.16, gain: 0.04 },
      { frequency: 1567.98, delay: 0.14, duration: 0.3, gain: 0.04 },
    ],
  },
  fail: {
    tones: [{ frequency: 220, endFrequency: 90, duration: 0.18, gain: 0.12 }],
  },
  enable: {
    clicks: [{ frequency: 2925, gain: 0.045 }],
    tones: [
      { frequency: 1318.51, duration: 0.06, gain: 0.04 },
      { frequency: 1975.53, delay: 0.06, duration: 0.1, gain: 0.035 },
    ],
  },
  sweepUp: {
    tones: [
      { frequency: 440, endFrequency: 1320, duration: 0.18, gain: 0.035 },
    ],
  },
  sweepDown: {
    tones: [
      { frequency: 1320, endFrequency: 440, duration: 0.18, gain: 0.035 },
    ],
  },
};

export function playSound(name: SoundName, options: SoundOptions = {}) {
  const audio = getContext();
  if (audio) play(audio, name, options);
}

function play(audio: AudioContext, name: SoundName, options: SoundOptions) {
  if (name === "tick") {
    const now = performance.now();
    if (now - lastTick < TICK_INTERVAL) return;
    lastTick = now;

    const level = Math.min(4, Math.max(0, options.level ?? 0));
    playTone(audio, {
      frequency: level === 0 ? 523.25 : TICK_NOTES[level] * 2,
      type: "triangle",
      duration: 0.045,
      gain: level === 0 ? 0.02 : 0.03 + level * 0.008,
    });
    return;
  }

  if (name === "hover") {
    const now = performance.now();
    if (now - lastHover < HOVER_INTERVAL) return;
    lastHover = now;
  }

  const { clicks = [], tones } = RECIPES[name];
  clicks.forEach((click) => playClick(audio, click));
  tones.forEach((tone) => playTone(audio, tone));
}

// Generative solo piano: a rolling left-hand arpeggio with a stepwise melody
// on top, played with recorded piano samples. It never loops on a seam
// because each bar is written just ahead of time while it plays.
//
// Piano samples: Salamander Grand Piano by Alexander Holm, CC BY 3.0
// (https://creativecommons.org/licenses/by/3.0/), trimmed and converted to mono.

const BPM = 70;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const EIGHTH = BEAT / 2;

// Flowing piano in A major: F#m, D, A, E (MIDI notes).
// lh = left-hand rolling arpeggio, rh = notes the melody can land on.
const CHORDS = [
  { lh: [42, 49, 54, 57, 61, 57, 54, 49], rh: [66, 69, 73, 78, 81] }, // F#m
  { lh: [38, 45, 50, 54, 57, 54, 50, 45], rh: [66, 69, 74, 78, 81] }, // D
  { lh: [45, 52, 57, 61, 64, 61, 57, 52], rh: [64, 69, 73, 76, 81] }, // A
  { lh: [40, 47, 52, 56, 59, 56, 52, 47], rh: [64, 68, 71, 76, 80] }, // E
];

// Recorded notes, every minor third from D#2 to A5. Others are pitched
// from the nearest one, never more than a semitone and a half away.
const SAMPLES: Record<string, number> = {
  Ds2: 39, Fs2: 42, A2: 45, C3: 48, Ds3: 51, Fs3: 54, A3: 57, C4: 60,
  Ds4: 63, Fs4: 66, A4: 69, C5: 72, Ds5: 75, Fs5: 78, A5: 81,
};

function impulse(ctx: BaseAudioContext, seconds: number, decay: number) {
  const rate = ctx.sampleRate;
  const len = Math.floor(rate * seconds);
  const buf = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
  }
  const conv = ctx.createConvolver();
  conv.buffer = buf;
  return conv;
}

export class AmbientEngine {
  private bar = 0;
  private melody = 2;
  private nextBarTime = 0;
  private bus: GainNode;
  private buffers: { midi: number; buffer: AudioBuffer }[] = [];
  readonly master: GainNode;

  constructor(readonly ctx: BaseAudioContext) {
    const master = ctx.createGain();
    master.gain.value = 0;

    const bus = ctx.createGain();
    const dry = ctx.createGain();
    dry.gain.value = 0.9;
    const wet = ctx.createGain();
    wet.gain.value = 0.25;
    const verb = impulse(ctx, 2.8, 3.5);
    const air = ctx.createBiquadFilter();
    air.type = "highshelf";
    air.frequency.value = 6000;
    air.gain.value = -3;

    bus.connect(dry).connect(air);
    bus.connect(verb).connect(wet).connect(air);
    air.connect(master);
    master.connect(ctx.destination);

    this.bus = bus;
    this.master = master;
  }

  reset(at: number) {
    this.nextBarTime = at;
  }

  async load(base = "/audio/piano/") {
    if (this.buffers.length) return;
    const entries = await Promise.all(
      Object.entries(SAMPLES).map(async ([name, midi]) => {
        const res = await fetch(`${base}${name}.mp3`);
        const data = await res.arrayBuffer();
        return { midi, buffer: await this.ctx.decodeAudioData(data) };
      }),
    );
    this.buffers = entries.sort((a, b) => a.midi - b.midi);
  }

  private piano(midi: number, when: number, velocity: number, length = 3) {
    if (!this.buffers.length) return;
    const { ctx } = this;
    let nearest = this.buffers[0];
    for (const b of this.buffers) {
      if (Math.abs(b.midi - midi) < Math.abs(nearest.midi - midi)) nearest = b;
    }
    const src = ctx.createBufferSource();
    src.buffer = nearest.buffer;
    src.playbackRate.value = Math.pow(2, (midi - nearest.midi) / 12);

    // The recording carries the attack and decay; this only sets the level
    // and lifts the "damper" smoothly when the note is released.
    const env = ctx.createGain();
    const level = velocity * 4.2;
    env.gain.setValueAtTime(level, when);
    env.gain.setValueAtTime(level, when + length);
    env.gain.linearRampToValueAtTime(0, when + length + 0.35);

    src.connect(env).connect(this.bus);
    src.start(when);
    src.stop(when + length + 0.4);
  }

  // Writes every bar that starts before `until`.
  scheduleUntil(until: number) {
    while (this.nextBarTime < until) {
      const t = this.nextBarTime;
      const chord = CHORDS[this.bar % CHORDS.length];

      // Every note is released at the chord change, like lifting the pedal,
      // so nothing rings on into the next chord.
      const barEnd = t + BAR + 0.25;
      const hold = (start: number, wanted: number) => Math.max(0.3, Math.min(wanted, barEnd - start));

      // Left hand: eight rolling eighth notes.
      chord.lh.forEach((midi, i) => {
        const start = t + i * EIGHTH + (Math.random() - 0.5) * 0.015;
        const accent = i === 0 ? 0.075 : i % 2 === 0 ? 0.05 : 0.04;
        this.piano(midi, start, accent, hold(start, 2.6));
      });

      // Right hand: a melody that moves by step, with a held note to breathe.
      const rhythm =
        this.bar % 4 === 3
          ? [0, 1, 1.5, 2]
          : [[0, 1, 2, 3], [0, 0.5, 1, 2, 3], [0, 1.5, 2, 2.5, 3]][Math.floor(Math.random() * 3)];
      for (const beat of rhythm) {
        const step = Math.random() < 0.65 ? (Math.random() < 0.5 ? 1 : -1) : 0;
        this.melody = Math.max(0, Math.min(chord.rh.length - 1, this.melody + step));
        const start = t + beat * BEAT + (Math.random() - 0.5) * 0.02;
        this.piano(chord.rh[this.melody], start, 0.075 + Math.random() * 0.03, hold(start, 3));
      }

      this.bar += 1;
      this.nextBarTime += BAR;
    }
  }
}

// Live player used by the site's music button.
export class AmbientPiano {
  private ctx: AudioContext | null = null;
  private engine: AmbientEngine | null = null;
  private timer: number | null = null;

  get playing() {
    return this.timer !== null;
  }

  async start() {
    if (this.playing) return;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.engine = new AmbientEngine(this.ctx);
    }
    const ctx = this.ctx;
    const engine = this.engine!;
    await ctx.resume();
    await engine.load();
    const now = ctx.currentTime;
    const g = engine.master.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(1.0, now + 3);
    engine.reset(now + 0.1);
    engine.scheduleUntil(now + 2);
    this.timer = window.setInterval(() => engine.scheduleUntil(ctx.currentTime + 2), 300);
  }

  stop() {
    if (!this.ctx || !this.engine || this.timer === null) return;
    window.clearInterval(this.timer);
    this.timer = null;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const g = this.engine.master.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + 2);
    window.setTimeout(() => {
      if (this.timer === null) ctx.suspend();
    }, 2300);
  }
}

// Generative ambient music, synthesised in the browser with Web Audio.
// Solo piano: a rolling left-hand arpeggio with a stepwise melody on top.
// Nothing to download, and it never loops on a seam because each bar
// is written just ahead of time while it plays.

const BPM = 70;
const BEAT = 60 / BPM;
const BAR = BEAT * 4;
const EIGHTH = BEAT / 2;

// Flowing piano in A major: F#m, D, A, E (MIDI notes).
// lh = left-hand rolling arpeggio, rh = notes the melody can land on.
const CHORDS = [
  { lh: [42, 49, 54, 57, 61, 57, 54, 49], rh: [69, 71, 73, 76, 78] },
  { lh: [38, 45, 50, 54, 57, 54, 50, 45], rh: [66, 69, 71, 73, 74] },
  { lh: [45, 52, 57, 61, 64, 61, 57, 52], rh: [68, 69, 71, 73, 76] },
  { lh: [40, 47, 52, 56, 59, 56, 52, 47], rh: [64, 66, 68, 71, 73] },
];

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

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
  readonly master: GainNode;

  constructor(readonly ctx: BaseAudioContext) {
    const master = ctx.createGain();
    master.gain.value = 0;

    const bus = ctx.createGain();
    const dry = ctx.createGain();
    dry.gain.value = 0.75;
    const wet = ctx.createGain();
    wet.gain.value = 0.45;
    const verb = impulse(ctx, 3.5, 3);
    const air = ctx.createBiquadFilter();
    air.type = "highshelf";
    air.frequency.value = 6000;
    air.gain.value = -6;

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

  private piano(midi: number, when: number, velocity: number, length = 5) {
    const { ctx } = this;
    const f = hz(midi);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, when);
    env.gain.linearRampToValueAtTime(velocity, when + 0.015);
    env.gain.exponentialRampToValueAtTime(velocity * 0.3, when + 0.9);
    env.gain.exponentialRampToValueAtTime(0.0001, when + length);

    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.setValueAtTime(Math.min(3800, f * 6), when);
    tone.frequency.exponentialRampToValueAtTime(Math.max(450, f * 1.5), when + length);

    const partials: [number, number][] = [
      [1, 1],
      [2, 0.22],
      [3, 0.05],
    ];
    for (const [mult, amp] of partials) {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f * mult;
      osc.detune.value = (Math.random() - 0.5) * 5;
      const g = ctx.createGain();
      g.gain.value = amp;
      osc.connect(g).connect(env);
      osc.start(when);
      osc.stop(when + length + 0.1);
    }
    env.connect(tone).connect(this.bus);
  }

  // Writes every bar that starts before `until`.
  scheduleUntil(until: number) {
    while (this.nextBarTime < until) {
      const t = this.nextBarTime;
      const chord = CHORDS[this.bar % CHORDS.length];

      // Left hand: eight rolling eighth notes, held like a sustain pedal.
      chord.lh.forEach((midi, i) => {
        const loose = (Math.random() - 0.5) * 0.02;
        const accent = i === 0 ? 0.075 : i % 2 === 0 ? 0.05 : 0.04;
        this.piano(midi, t + i * EIGHTH + loose, accent, 2.6);
      });

      // Right hand: a melody that moves by step, with a held note to breathe.
      const rhythm =
        this.bar % 4 === 3
          ? [0, 1, 1.5, 2]
          : [[0, 1, 2, 3], [0, 0.5, 1, 2, 3], [0, 1.5, 2, 2.5, 3]][Math.floor(Math.random() * 3)];
      for (const beat of rhythm) {
        const step = Math.random() < 0.65 ? (Math.random() < 0.5 ? 1 : -1) : 0;
        this.melody = Math.max(0, Math.min(chord.rh.length - 1, this.melody + step));
        const loose = (Math.random() - 0.5) * 0.03;
        this.piano(chord.rh[this.melody], t + beat * BEAT + loose, 0.075 + Math.random() * 0.03, 3);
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

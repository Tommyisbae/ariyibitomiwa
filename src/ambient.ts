// Generative ambient piano, synthesised in the browser with Web Audio.
// No audio file to download, and it never repeats a seam because each
// bar is scheduled just ahead of time while it plays.

type Voice = { ctx: AudioContext; out: GainNode };

const BPM = 56;
const BEAT = 60 / BPM;

// Gentle major-seventh progression: Cmaj9, Am9, Fmaj9, G6/9 (MIDI notes).
const CHORDS = [
  { bass: 36, notes: [55, 59, 62, 64, 67] },
  { bass: 33, notes: [55, 60, 64, 67, 71] },
  { bass: 29, notes: [57, 60, 64, 67, 69] },
  { bass: 31, notes: [57, 59, 62, 64, 69] },
];

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

function reverb(ctx: AudioContext, seconds = 4.5) {
  const rate = ctx.sampleRate;
  const len = Math.floor(rate * seconds);
  const buf = ctx.createBuffer(2, len, rate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
  }
  const conv = ctx.createConvolver();
  conv.buffer = buf;
  return conv;
}

function note(v: Voice, midi: number, when: number, velocity: number, length: number) {
  const { ctx, out } = v;
  const f = hz(midi);
  const env = ctx.createGain();
  env.gain.setValueAtTime(0, when);
  env.gain.linearRampToValueAtTime(velocity, when + 0.012);
  env.gain.exponentialRampToValueAtTime(velocity * 0.35, when + 0.6);
  env.gain.exponentialRampToValueAtTime(0.0001, when + length);

  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.setValueAtTime(Math.min(4200, f * 7), when);
  tone.frequency.exponentialRampToValueAtTime(Math.max(500, f * 2), when + length);

  // A few soft partials give a felt-piano colour.
  const partials: [number, number, OscillatorType][] = [
    [1, 1, "sine"],
    [2, 0.28, "sine"],
    [3, 0.08, "triangle"],
  ];
  for (const [mult, amp, type] of partials) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = f * mult;
    osc.detune.value = (Math.random() - 0.5) * 6;
    const g = ctx.createGain();
    g.gain.value = amp;
    osc.connect(g).connect(env);
    osc.start(when);
    osc.stop(when + length + 0.1);
  }
  env.connect(tone).connect(out);
}

export class AmbientPiano {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: number | null = null;
  private bar = 0;
  private nextBarTime = 0;

  get playing() {
    return this.timer !== null;
  }

  async start() {
    if (this.playing) return;
    if (!this.ctx) {
      const ctx = new AudioContext();
      const master = ctx.createGain();
      master.gain.value = 0;
      const dry = ctx.createGain();
      dry.gain.value = 0.55;
      const wet = ctx.createGain();
      wet.gain.value = 0.6;
      const verb = reverb(ctx);
      const bus = ctx.createGain();
      bus.connect(dry).connect(master);
      bus.connect(verb).connect(wet).connect(master);
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.master = master;
      (this as unknown as { bus: GainNode }).bus = bus;
    }
    await this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setValueAtTime(this.master!.gain.value, now);
    this.master!.gain.linearRampToValueAtTime(0.16, now + 2.5);
    this.nextBarTime = now + 0.1;
    this.schedule();
    this.timer = window.setInterval(() => this.schedule(), 250);
  }

  stop() {
    if (!this.ctx || !this.master || this.timer === null) return;
    window.clearInterval(this.timer);
    this.timer = null;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 1.2);
    const ctx = this.ctx;
    window.setTimeout(() => {
      if (this.timer === null) ctx.suspend();
    }, 1400);
  }

  private schedule() {
    const ctx = this.ctx!;
    const v: Voice = { ctx, out: (this as unknown as { bus: GainNode }).bus };
    while (this.nextBarTime < ctx.currentTime + 1.5) {
      const t = this.nextBarTime;
      const chord = CHORDS[this.bar % CHORDS.length];
      const barLen = BEAT * 4;

      // Low root, held through the bar.
      note(v, chord.bass + 12, t, 0.22, barLen * 1.6);
      // Slow, slightly loose arpeggio.
      const order = this.bar % 2 === 0 ? [0, 2, 1, 3, 4, 2] : [1, 3, 2, 4, 0, 3];
      order.forEach((idx, i) => {
        const swing = (Math.random() - 0.5) * 0.04;
        const vel = 0.1 + Math.random() * 0.05;
        note(v, chord.notes[idx], t + i * (barLen / 6) + swing, vel, 3.8);
      });
      // Every other bar, a quiet high note on top.
      if (this.bar % 2 === 1) {
        const top = chord.notes[4] + 12;
        note(v, top, t + barLen * 0.55, 0.06, 4.5);
      }

      this.bar += 1;
      this.nextBarTime += barLen;
    }
  }
}

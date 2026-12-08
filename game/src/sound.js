// Pocket Pitch Cup - tiny WebAudio bleeps generated in code. No audio files.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.enabled = false;
  }

  unlock() {
    if (this.ctx) { this.enabled = true; return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.enabled = true;
    } catch {
      this.enabled = false;
    }
  }

  tone(freq, duration, type = 'square', volume = 0.05, slide = 0) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + duration);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  kick(power = 0.4) { this.tone(120 + power * 80, 0.08, 'triangle', 0.08, -60); }
  pass() { this.tone(220, 0.06, 'triangle', 0.05, -40); }
  whistle(times = 1) {
    for (let i = 0; i < times; i++) setTimeout(() => this.tone(2350, 0.18, 'square', 0.03, 120), i * 240);
  }
  goalCheer() {
    this.whistle(1);
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.7, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    src.connect(gain).connect(this.ctx.destination);
    src.start(t);
    this.tone(523, 0.16, 'square', 0.04);
    setTimeout(() => this.tone(659, 0.16, 'square', 0.04), 120);
    setTimeout(() => this.tone(784, 0.28, 'square', 0.05), 240);
  }
}

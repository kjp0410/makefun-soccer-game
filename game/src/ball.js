// Pocket Pitch Cup - ball physics: rolling, friction, lofted flight, shadow and spin.
import { PITCH, BALL_FRICTION } from './config.js';

export class Ball {
  constructor() { this.reset(PITCH.midX, PITCH.midY); }

  reset(x, y) {
    this.x = x; this.y = y;
    this.vx = 0; this.vy = 0;
    this.z = 0; this.vz = 0;
    this.spin = 0;
    this.owner = null;
    this.lastTouch = null;
    this.trail = [];
  }

  speed() { return Math.hypot(this.vx, this.vy); }

  kick(dx, dy, power, loft = 0, by = null) {
    const len = Math.hypot(dx, dy) || 1;
    this.vx = (dx / len) * power;
    this.vy = (dy / len) * power;
    this.vz = loft;
    this.owner = null;
    this.lastTouch = by;
    this.spin += power * 0.01;
  }

  update(dt) {
    if (this.owner) {
      const p = this.owner;
      this.x = p.x + p.faceX * 18;
      this.y = p.y + p.faceY * 18;
      this.vx = p.vx; this.vy = p.vy;
      this.z = 0; this.vz = 0;
      return;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    const f = Math.pow(BALL_FRICTION, dt * 60);
    this.vx *= f; this.vy *= f;
    if (this.speed() < 4) { this.vx = 0; this.vy = 0; }
    if (this.z > 0 || this.vz > 0) {
      this.z += this.vz * dt;
      this.vz -= 520 * dt;
      if (this.z <= 0) { this.z = 0; this.vz = this.vz < -60 ? -this.vz * 0.35 : 0; }
    }
    this.spin += this.speed() * dt * 0.04;
    this.trail.push({ x: this.x, y: this.y, z: this.z });
    if (this.trail.length > 9) this.trail.shift();
  }

  draw(ctx) {
    // motion trail helps the ball read at speed
    for (let i = 0; i < this.trail.length; i++) {
      const t = this.trail[i];
      ctx.fillStyle = `rgba(255,255,255,${0.09 + i * 0.02})`;
      ctx.beginPath(); ctx.arc(t.x, t.y - t.z, 8.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath(); ctx.ellipse(this.x, this.y + 7, 12 - Math.min(4, this.z * 0.05), 4, 0, 0, Math.PI * 2); ctx.fill();
    const r = 10.5 + this.z * 0.055;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(this.x, this.y - this.z, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = '#222';
    const a = this.spin;
    for (const off of [[0, 0], [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62], [-Math.cos(a) * r * 0.62, -Math.sin(a) * r * 0.62]]) {
      ctx.beginPath(); ctx.arc(this.x + off[0], this.y - this.z + off[1], r * 0.24, 0, Math.PI * 2); ctx.fill();
    }
  }
}

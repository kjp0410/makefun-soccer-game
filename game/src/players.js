// Pocket Pitch Cup - player entities: kits, movement, facing, stamina and dribbling.
import { PITCH, FORMATION, TEAMS } from './config.js';

export class Player {
  constructor(team, spot, index) {
    this.team = team;
    this.role = spot.role;
    this.index = index;
    this.home = formationPoint(team, spot);
    this.x = this.home.x;
    this.y = this.home.y;
    this.vx = 0; this.vy = 0;
    this.faceX = team.attackDir; this.faceY = 0;
    this.stamina = 1;
    this.runPhase = index * 1.7;
    this.dive = 0;
    this.celebrate = 0;
  }

  resetToHome(kickoffSide) {
    this.home = formationPoint(this.team, FORMATION[this.index], kickoffSide);
    this.x = this.home.x; this.y = this.home.y;
    this.vx = 0; this.vy = 0;
    this.faceX = this.team.attackDir; this.faceY = 0;
    this.dive = 0;
  }

  moveToward(tx, ty, speed, dt) {
    const dx = tx - this.x;
    const dy = ty - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 3) { this.vx = 0; this.vy = 0; return dist; }
    const step = Math.min(dist, speed * dt);
    this.x += (dx / dist) * step;
    this.y += (dy / dist) * step;
    this.vx = (dx / dist) * speed;
    this.vy = (dy / dist) * speed;
    this.faceX = dx / dist; this.faceY = dy / dist;
    this.runPhase += dt * (4 + speed * 0.05);
    return dist;
  }

  updateStamina(sprinting, dt) {
    if (sprinting) this.stamina = Math.max(0, this.stamina - dt * 0.34);
    else this.stamina = Math.min(1, this.stamina + dt * 0.16);
  }

  draw(ctx, isActive, time) {
    const kit = TEAMS[this.team];
    const bob = Math.sin(this.runPhase * 6) * (Math.hypot(this.vx, this.vy) > 10 ? 1.6 : 0.4);
    const jump = this.celebrate > 0 ? Math.abs(Math.sin(time * 10 + this.index)) * 7 : 0;
    const x = this.x;
    const y = this.y + bob - jump;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(x, this.y + 14, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
    if (this.dive !== 0) {
      // Diving keeper: the whole figure goes horizontal toward the ball,
      // head first, legs trailing — an upright body would hide the dive.
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(this.dive * 1.25);
      ctx.fillStyle = this.role === 'GK' ? '#ffd94d' : kit.shirt;
      ctx.fillRect(-16, -6, 32, 12);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(this.index + 1), 0, 3.5);
      ctx.fillStyle = kit.skinTones[this.index % kit.skinTones.length];
      ctx.beginPath(); ctx.arc(19, 0, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = kit.socks; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-16, -3); ctx.lineTo(-26, -5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-16, 3); ctx.lineTo(-26, 6); ctx.stroke();
      ctx.restore();
      return;
    }
    // legs
    ctx.strokeStyle = kit.socks; ctx.lineWidth = 5;
    const stride = Math.sin(this.runPhase * 6) * 6.5;
    ctx.beginPath(); ctx.moveTo(x - 4, y + 5); ctx.lineTo(x - 4 + stride, y + 15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 4, y + 5); ctx.lineTo(x + 4 - stride, y + 15); ctx.stroke();
    // body: shirt and shorts
    ctx.fillStyle = this.role === 'GK' ? '#ffd94d' : kit.shirt;
    ctx.beginPath(); ctx.arc(x, y - 1, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = kit.shorts;
    ctx.fillRect(x - 9, y + 4, 18, 6);
    // shirt number, so kits read at a glance
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(this.index + 1), x, y + 2.5);
    // head
    ctx.fillStyle = kit.skinTones[this.index % kit.skinTones.length];
    ctx.beginPath(); ctx.arc(x, y - 15, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#20242c';
    ctx.beginPath(); ctx.arc(x, y - 18, 6.3, Math.PI, Math.PI * 2); ctx.fill();
    if (isActive) {
      ctx.strokeStyle = '#ffe93d'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(x, this.y + 2, 20 + Math.sin(time * 6) * 1.5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffe93d';
      ctx.beginPath(); ctx.moveTo(x - 5, this.y - 29); ctx.lineTo(x + 5, this.y - 29); ctx.lineTo(x, this.y - 21); ctx.fill();
    }
  }
}

export function formationPoint(teamDef, spot, kickoffSide = 0) {
  const t = TEAMS[teamDef];
  // x in formation is measured from the team's own goal; mirror for the team attacking left.
  const fx = t.attackDir > 0 ? spot.x : 1 - spot.x;
  let x = PITCH.left + fx * PITCH.width;
  // keep the kickoff team just behind the centre line until play starts
  if (kickoffSide === teamDef && t.attackDir > 0) x = Math.min(x, PITCH.midX - 12);
  if (kickoffSide === teamDef && t.attackDir < 0) x = Math.max(x, PITCH.midX + 12);
  return { x, y: PITCH.top + spot.y * PITCH.height };
}

export function createTeams() {
  const players = [];
  for (let team = 0; team < 2; team++) {
    FORMATION.forEach((spot, i) => players.push(new Player(team, spot, i)));
  }
  return players;
}

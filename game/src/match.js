// Pocket Pitch Cup - match state: clock, score, kickoff, goals, restarts and full time.
import { PITCH, GOAL, MATCH_SECONDS, GOAL_CELEBRATION_SECONDS, TEAMS } from './config.js';
import { Ball } from './ball.js';
import { createTeams } from './players.js';
import { runAI, dist, clamp } from './ai.js';

export class Match {
  constructor(sound, options = {}) {
    this.sound = sound;
    this.duration = options.duration || MATCH_SECONDS;
    this.demo = Boolean(options.demo);
    this.frozen = Boolean(options.frozen);
    this.tackleCooldown = 0;
    this.ball = new Ball();
    this.players = createTeams();
    this.score = [0, 0];
    this.shots = [0, 0];
    this.passes = [0, 0];
    this.clock = 0;
    this.state = 'title'; // title | playing | goal | paused | fulltime
    this.stateTimer = 0;
    this.kickoffTeam = 0;
    this.active = null;
    this.charge = 0;
    this.charging = false;
    this.confetti = [];
    this.goalFlash = 0;
    this.restartTimer = 0;
    this.setupScene(options.scene || '');
  }

  teamPlayers(team) { return this.players.filter((p) => p.team === team); }

  nearestPlayer(from, team, includeGk = true) {
    let best = null;
    let bestD = Infinity;
    for (const p of this.teamPlayers(team)) {
      if (!includeGk && p.role === 'GK') continue;
      const d = dist(p, from);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  kickoff(team) {
    this.kickoffTeam = team;
    for (const p of this.players) p.resetToHome(team);
    this.ball.reset(PITCH.midX, PITCH.midY);
    const taker = this.teamPlayers(team).find((p) => p.role === 'FW');
    if (taker) { taker.x = PITCH.midX - TEAMS[team].attackDir * 16; taker.y = PITCH.midY; }
    this.active = this.teamPlayers(0).find((p) => p.role === 'FW') || this.players[5];
  }

  start() {
    this.score = [0, 0];
    this.shots = [0, 0];
    this.passes = [0, 0];
    this.clock = 0;
    this.kickoff(0);
    this.state = 'playing';
    this.sound.whistle(1);
  }

  setupScene(scene) {
    if (!scene) { this.kickoff(0); return; }
    this.kickoff(0);
    this.state = 'playing';
    if (scene === 'kickoff') {
      this.clock = 4;
    } else if (scene === 'attack') {
      this.clock = 67; this.score = [1, 0];
      this.shots = [3, 1]; this.passes = [12, 9];
      this.stageAttack();
    } else if (scene === 'shot') {
      // A charged shot already in flight: ball airborne mid-way to goal with a
      // trail behind it, keeper diving, power bar up, shooter drained.
      this.clock = 88; this.score = [1, 0];
      this.shots = [3, 1]; this.passes = [12, 9];
      this.stageShot();
    } else if (scene === 'goal') {
      this.clock = 104; this.score = [2, 1];
      this.shots = [5, 2]; this.passes = [16, 11];
      this.lastScorer = 0;
      this.stageAttack();
      this.onGoal(0, true);
    } else if (scene === 'fulltime') {
      this.clock = this.duration; this.score = [3, 2];
      this.shots = [8, 5]; this.passes = [24, 19];
      this.state = 'fulltime';
      this.stageAttack();
    }
  }

  stageAttack() {
    // Home team pouring forward: ball carrier at the edge of the away box, runners either side.
    const home = this.teamPlayers(0);
    const away = this.teamPlayers(1);
    const spots = [
      [180, 360], [300, 210], [300, 510], [520, 300], [540, 430], [880, 330], [905, 405],
    ];
    home.forEach((p, i) => { p.x = spots[i][0]; p.y = spots[i][1]; });
    const awaySpots = [
      [1040, 360], [900, 220], [890, 500], [700, 280], [680, 460], [430, 250], [420, 480],
    ];
    away.forEach((p, i) => { p.x = awaySpots[i][0]; p.y = awaySpots[i][1]; });
    const carrier = home[5];
    this.ball.reset(carrier.x + 16, carrier.y);
    this.ball.owner = carrier;
    this.active = carrier;
  }

  stageShot() {
    // Same attacking shape as stageAttack, then freeze a charged shot in flight.
    this.stageAttack();
    const shooter = this.active;
    shooter.stamina = 0.55;
    const gk = this.teamPlayers(1).find((p) => p.role === 'GK');
    if (gk) { gk.x = PITCH.right - 26; gk.y = PITCH.midY + 6; gk.dive = this.ball.y > gk.y ? 1 : -1; }
    // Ball airborne (z high) between shooter and the away goal, with a trail
    // already drawn behind it so the flight reads in a still frame.
    this.ball.owner = null;
    this.ball.reset(990, 352);
    this.ball.z = 55; this.ball.vz = 0;
    this.ball.vx = 560; this.ball.vy = -30;
    this.ball.lastTouch = shooter;
    this.ball.trail = [];
    for (let i = 0; i < 9; i++) {
      const f = i / 9;
      this.ball.trail.push({
        x: shooter.x + 18 + (990 - shooter.x - 18) * f,
        y: shooter.y + (352 - shooter.y) * f,
        z: 55 * Math.sin(f * Math.PI * 0.5),
      });
    }
    this.charging = true;
    this.charge = 0.85;
  }

  onGoal(scoringTeam, staged = false) {
    if (!staged) this.score[scoringTeam]++;
    this.state = 'goal';
    this.stateTimer = GOAL_CELEBRATION_SECONDS;
    this.goalFlash = 1;
    this.ball.owner = null;
    for (const p of this.teamPlayers(scoringTeam)) p.celebrate = GOAL_CELEBRATION_SECONDS;
    this.confetti = [];
    for (let i = 0; i < 130; i++) {
      this.confetti.push({
        x: PITCH.left + Math.random() * PITCH.width,
        y: PITCH.top - Math.random() * 120,
        vx: (Math.random() - 0.5) * 60,
        vy: 60 + Math.random() * 130,
        color: ['#ffd94d', '#e5323e', '#2277dd', '#ffffff', '#7fb069'][i % 5],
        rot: Math.random() * 6,
      });
    }
    if (!staged) this.sound.goalCheer();
  }

  passBall(player) {
    // Lead the best-placed teammate: aim where they will be, not where they stand.
    const mates = this.teamPlayers(player.team).filter((p) => p !== player && p.role !== 'GK');
    const dir = TEAMS[player.team].attackDir;
    mates.sort((a, b) => ((b.x * dir + (140 - Math.abs(b.y - PITCH.midY)) * 0.4) - (a.x * dir + (140 - Math.abs(a.y - PITCH.midY)) * 0.4)));
    const target = mates[0];
    if (!target) return;
    const lead = 0.28;
    const tx = target.x + target.vx * lead;
    const ty = target.y + target.vy * lead;
    const d = Math.hypot(tx - player.x, ty - player.y);
    this.ball.kick(tx - player.x, ty - player.y, clamp(d * 2.6, 190, 520), 0, player);
    this.sound.pass();
    this.passTarget = target;
  }

  shootBall(player, dirX, dirY, power) {
    this.shots[player.team]++;
    const goalY = PITCH.midY + (Math.random() - 0.5) * (GOAL.mouth - 30);
    const gx = dirX > 0 ? PITCH.right + 12 : PITCH.left - 12;
    this.ball.kick(gx - player.x, goalY - player.y + dirY * 60, power, power * 0.22, player);
    this.sound.kick(1);
  }

  clearBall(gk) {
    const dir = TEAMS[gk.team].attackDir;
    this.ball.kick(dir, (Math.random() - 0.5) * 0.7, 560, 190, gk);
    this.sound.kick(0.8);
  }

  update(dt, input) {
    if (this.goalFlash > 0) this.goalFlash = Math.max(0, this.goalFlash - dt * 1.4);
    for (const c of this.confetti) { c.x += c.vx * dt; c.y += c.vy * dt; c.rot += dt * 5; }
    this.confetti = this.confetti.filter((c) => c.y < PITCH.bottom + 20);
    for (const p of this.players) if (p.celebrate > 0) p.celebrate -= dt;
    if (this.tackleCooldown > 0) this.tackleCooldown -= dt;

    // Screenshot staging (?scene=...) holds the posed scene: confetti and the
    // celebration still animate, but players and the clock stay where staged.
    if (this.frozen) return;

    if (this.state === 'goal') {
      this.stateTimer -= dt;
      if (this.stateTimer <= 0) {
        if (this.clock >= this.duration) this.finish();
        else { this.kickoff(1 - this.lastScorer); this.state = 'playing'; }
      }
      return;
    }
    if (this.state !== 'playing') return;

    this.clock += dt;
    if (this.clock >= this.duration) { this.finish(); return; }
    if (this.restartTimer > 0) { this.restartTimer -= dt; this.ball.update(dt); return; }

    this.updateHuman(dt, input);
    for (const p of this.players) {
      const isHuman = !this.demo && p === this.active;
      if (!isHuman) runAI(p, this, dt);
    }
    this.ball.update(dt);
    this.resolveTouches();
    this.resolveBounds();
    this.switchActive();
  }

  finish() {
    this.state = 'fulltime';
    this.sound.whistle(3);
  }

  updateHuman(dt, input) {
    if (this.demo || !this.active) return;
    const p = this.active;
    const move = input.moveVector();
    const wantSprint = input.sprinting() && p.stamina > 0.05 && move.active;
    p.updateStamina(wantSprint, dt);
    const speed = wantSprint ? 218 : 148;
    if (move.active) {
      p.x += move.x * speed * dt;
      p.y += move.y * speed * dt;
      p.faceX = move.x || p.faceX; p.faceY = move.y;
      p.vx = move.x * speed; p.vy = move.y * speed;
      p.runPhase += dt * 9;
      p.x = clamp(p.x, PITCH.left + 10, PITCH.right - 10);
      p.y = clamp(p.y, PITCH.top + 10, PITCH.bottom - 10);
    } else { p.vx = 0; p.vy = 0; }

    if (this.ball.owner === p) {
      if (input.passDown() && !this.passHeld) { this.passBall(p); this.passHeld = true; }
      if (!input.passDown()) this.passHeld = false;
      if (input.shootHeld()) { this.charging = true; this.charge = Math.min(1, this.charge + dt * 1.5); }
      else if (this.charging) {
        this.shootBall(p, p.team === 0 ? 1 : -1, p.faceY, 300 + this.charge * 430);
        this.charging = false; this.charge = 0;
      }
    } else { this.charging = false; this.charge = 0; }
  }

  resolveTouches() {
    const ball = this.ball;
    if (ball.owner) {
      // Tackles: a pressing opponent shoulder-to-shoulder with the carrier can
      // steal the ball, which is what makes pressing worth doing. A short
      // cooldown stops the ball ping-ponging straight back.
      if (this.tackleCooldown <= 0) {
        const carrier = ball.owner;
        const tackler = this.players.find((p) => p.team !== carrier.team && p.role !== 'GK' && dist(p, carrier) < 16);
        if (tackler && Math.random() < 0.4) {
          ball.owner = tackler;
          this.tackleCooldown = 1.4;
          this.sound.pass();
        }
      }
      return;
    }
    // A pass finds its intended receiver a little more easily.
    for (const p of this.players) {
      const reach = p === this.passTarget ? 28 : 20;
      if (dist(p, ball) < reach && ball.z < 26) {
        if (p.role === 'GK' && ball.speed() > 340 && Math.random() < 0.72) {
          // parry: keeper beats the shot away
          ball.kick(p.team === 0 ? 1 : -1, (Math.random() - 0.5) * 1.4, 300, 60, p);
          this.sound.kick(0.7);
          return;
        }
        if (ball.speed() < 430 || p.role !== 'GK') {
          if (p === this.passTarget) this.passes[p.team]++;
          ball.owner = p;
          ball.vx = 0; ball.vy = 0;
          this.passTarget = null;
          if (p.team !== 0 && !this.demo) { /* away possession */ }
          return;
        }
      }
    }
    // tackles: a pressing opponent right on the carrier steals in
    if (ball.owner) return;
  }

  resolveBounds() {
    const ball = this.ball;
    const inMouth = Math.abs(ball.y - PITCH.midY) < GOAL.mouth / 2;
    if (ball.x < PITCH.left - 8) {
      if (inMouth && ball.z < 60) return this.goalScored(1);
      return this.restart(ball.lastTouch && ball.lastTouch.team === 1 ? 'goalkick' : 'corner', 0);
    }
    if (ball.x > PITCH.right + 8) {
      if (inMouth && ball.z < 60) return this.goalScored(0);
      return this.restart(ball.lastTouch && ball.lastTouch.team === 0 ? 'goalkick' : 'corner', 1);
    }
    if (ball.y < PITCH.top || ball.y > PITCH.bottom) {
      // kick-in from the touchline by the team that did not touch it last
      const team = ball.lastTouch ? 1 - ball.lastTouch.team : 0;
      ball.reset(clamp(ball.x, PITCH.left + 12, PITCH.right - 12), ball.y < PITCH.top ? PITCH.top + 8 : PITCH.bottom - 8);
      const taker = this.nearestPlayer(ball, team, false);
      if (taker) { taker.x = ball.x; taker.y = ball.y; ball.owner = taker; }
      this.restartTimer = 0.35;
    }
    ball.x = clamp(ball.x, PITCH.left - 30, PITCH.right + 30);
    ball.y = clamp(ball.y, PITCH.top - 4, PITCH.bottom + 4);
  }

  restart(kind, defendingTeam) {
    const ball = this.ball;
    if (kind === 'goalkick') {
      const gk = this.teamPlayers(defendingTeam).find((p) => p.role === 'GK');
      ball.reset(gk.x, gk.y);
      ball.owner = gk;
    } else {
      const x = defendingTeam === 0 ? PITCH.right - 14 : PITCH.left + 14;
      const y = ball.y < PITCH.midY ? PITCH.top + 14 : PITCH.bottom - 14;
      const attacking = 1 - defendingTeam;
      ball.reset(x, y);
      const taker = this.nearestPlayer(ball, attacking, false);
      if (taker) { taker.x = x; taker.y = y; ball.owner = taker; }
    }
    this.restartTimer = 0.5;
  }

  goalScored(team) {
    this.lastScorer = team;
    this.onGoal(team);
  }

  switchActive() {
    if (this.demo) return;
    if (this.ball.owner && this.ball.owner.team === 0) { this.active = this.ball.owner; return; }
    const nearest = this.nearestPlayer(this.ball, 0, false);
    if (nearest) this.active = nearest;
  }

  clockText() {
    const s = Math.min(this.duration, Math.floor(this.clock));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  stamina() { return this.active ? this.active.stamina : 1; }
}

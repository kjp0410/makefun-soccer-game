// Pocket Pitch Cup - AI: off-ball runs into space, pressing, support shape and the goalkeeper.
import { PITCH, AI_SPEED, TEAMS } from './config.js';

export function runAI(player, match, dt) {
  const ball = match.ball;
  const myTeam = player.team;
  const weHaveBall = ball.owner && ball.owner.team === myTeam;
  const theyHaveBall = ball.owner && ball.owner.team !== myTeam;

  if (player.role === 'GK') return runGoalkeeper(player, match, dt);
  if (ball.owner === player) return runCarrier(player, match, dt);

  // The nearest outfield player on each side chases a loose ball.
  const nearest = match.nearestPlayer(ball, myTeam, false);
  if (!ball.owner && nearest === player) {
    player.moveToward(ball.x, ball.y, AI_SPEED * 1.08, dt);
    return;
  }

  // Pressing: when the other team has the ball, the nearest two close the carrier down.
  if (theyHaveBall) {
    const pressers = match.teamPlayers(myTeam).filter((p) => p.role !== 'GK')
      .sort((a, b) => dist(a, ball.owner) - dist(b, ball.owner)).slice(0, 2);
    if (pressers.includes(player)) {
      player.moveToward(ball.owner.x, ball.owner.y, AI_SPEED * 1.12, dt);
      return;
    }
  }

  // Shape: hold formation shifted toward the ball; forwards make runs into space when we attack.
  let tx = player.home.x + (ball.x - PITCH.midX) * 0.28;
  let ty = player.home.y + (ball.y - PITCH.midY) * 0.34;
  if (weHaveBall && player.role === 'FW') {
    const dir = TEAMS[myTeam].attackDir;
    tx = player.home.x + dir * 120 + (ball.x - PITCH.midX) * 0.35;
    ty = player.home.y + (player.index % 2 ? 60 : -60);
  }
  if (weHaveBall && player.role === 'MF') tx += TEAMS[myTeam].attackDir * 55;
  tx = clamp(tx, PITCH.left + 18, PITCH.right - 18);
  ty = clamp(ty, PITCH.top + 18, PITCH.bottom - 18);
  const speed = Math.hypot(tx - player.x, ty - player.y) > 70 ? AI_SPEED : AI_SPEED * 0.55;
  player.moveToward(tx, ty, speed, dt);
}

function runCarrier(player, match, dt) {
  const ball = match.ball;
  const dir = TEAMS[player.team].attackDir;
  const goalX = dir > 0 ? PITCH.right : PITCH.left;
  const distGoal = Math.abs(goalX - player.x);
  // Shoot when close and roughly central; otherwise dribble toward goal, veering from pressure.
  const central = Math.abs(player.y - PITCH.midY) < 150;
  if (distGoal < 185 && central && Math.random() < 0.03) {
    match.shootBall(player, dir, 0.15 + Math.random() * 0.25, 520 + Math.random() * 180);
    return;
  }
  let ty = PITCH.midY + (player.home.y - PITCH.midY) * 0.5;
  const foe = match.nearestPlayer(player, 1 - player.team, false);
  if (foe && dist(foe, player) < 60) {
    // pass under pressure half the time, otherwise swerve away
    if (Math.random() < 0.55) { match.passBall(player); return; }
    ty = player.y + (player.y < foe.y ? -70 : 70);
  }
  player.moveToward(goalX, clamp(ty, PITCH.top + 30, PITCH.bottom - 30), AI_SPEED * 1.02, dt);
  ball.owner = player;
}

export function runGoalkeeper(gk, match, dt) {
  const ball = match.ball;
  const ownGoalX = TEAMS[gk.team].attackDir > 0 ? PITCH.left : PITCH.right;
  const standX = ownGoalX + (gk.team === 0 ? 18 : -18);
  const targetY = clamp(PITCH.midY + (ball.y - PITCH.midY) * 0.62, PITCH.midY - 52, PITCH.midY + 52);
  gk.dive = 0;
  // Dive: a fast ball arriving close to goal throws the keeper sideways.
  const incoming = ball.speed() > 300 && Math.sign(ball.vx) === (gk.team === 0 ? -1 : 1);
  if (incoming && Math.abs(ball.x - ownGoalX) < 120 && Math.abs(ball.y - gk.y) > 18) {
    gk.dive = ball.y > gk.y ? 1 : -1;
    gk.moveToward(standX, ball.y, 330, dt);
    return;
  }
  if (ball.owner === gk) {
    // keeper launches a long clearance upfield
    if (Math.random() < 0.02) match.clearBall(gk);
    return;
  }
  gk.moveToward(standX, targetY, 168, dt);
}

export function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
export function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

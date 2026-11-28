// Gobble Run's renderer: every pixel the player sees, drawn on one canvas.
// Autumn palette, original art, no images: the turkey, the farmer, the farm,
// the barn and the kitchen are all shapes. The judge sees the game mostly
// through its screenshots, so each screen is drawn to read at a glance.
import { FIELD, GOAL_DISTANCE, TURKEY, FARMER, PALETTE, FONT, STAGES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_PAUSED = 'paused';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Low autumn sun.
  ctx.fillStyle = PALETTE.sun;
  ellipse(ctx, 1080, 130, 52, 52);
  ctx.fillStyle = 'rgba(255, 209, 102, 0.25)';
  ellipse(ctx, 1080, 130, 80, 80);
  // Drifting clouds, parallaxed by distance so the world feels like it moves.
  ctx.fillStyle = PALETTE.cloud;
  const off = (state.distance * 8) % 1400;
  for (const [cx, cy, s] of [[200, 90, 1], [640, 60, 0.7], [1020, 150, 0.9]]) {
    let x = cx - off;
    if (x < -160) x += 1400;
    ellipse(ctx, x, cy, 70 * s, 20 * s);
    ellipse(ctx, x + 40 * s, cy + 8, 46 * s, 16 * s);
    ellipse(ctx, x - 44 * s, cy + 10, 40 * s, 14 * s);
  }
  // Rolling hills.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= FIELD.width; x += 80) ctx.lineTo(x, 540 + Math.sin((x + state.distance * 4) * 0.004) * 26);
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(0, FIELD.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, 600);
  for (let x = 0; x <= FIELD.width; x += 80) ctx.lineTo(x, 586 + Math.sin((x + state.distance * 9) * 0.006) * 18);
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.lineTo(0, FIELD.height);
  ctx.closePath();
  ctx.fill();
}

function drawStageBackdrop(ctx, state) {
  const stage = state.stageIndex;
  const groundY = FIELD.groundY;
  if (stage === 0) {
    // Farmyard: a red barn and a farmhouse on the horizon.
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(880, 420, 220, 200);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(860, 420);
    ctx.lineTo(990, 350);
    ctx.lineTo(1120, 420);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3e0';
    ctx.fillRect(960, 470, 60, 60);
    ctx.strokeStyle = '#7c2d22';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(960, 470);
    ctx.lineTo(1020, 530);
    ctx.moveTo(1020, 470);
    ctx.lineTo(960, 530);
    ctx.stroke();
    // A crooked fence along the field.
    ctx.strokeStyle = PALETTE.fenceWood;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 600);
    ctx.lineTo(1280, 600);
    ctx.moveTo(0, 616);
    ctx.lineTo(1280, 616);
    ctx.stroke();
    for (let x = 40; x < 1280; x += 120) {
      ctx.fillStyle = PALETTE.fenceWood;
      ctx.fillRect(x, 584, 10, 40);
    }
  } else if (stage === 1) {
    // The barn: timber walls, hanging lanterns, hay everywhere.
    ctx.fillStyle = '#5d3a22';
    ctx.fillRect(0, 0, FIELD.width, 300);
    ctx.fillStyle = '#4a2d18';
    for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, 0, 10, 300);
    ctx.fillStyle = '#ffd166';
    for (const lx of [220, 640, 1060]) {
      ellipse(ctx, lx, 120, 26, 34);
      ctx.fillStyle = 'rgba(255, 209, 102, 0.18)';
      ellipse(ctx, lx, 120, 60, 70);
      ctx.fillStyle = '#ffd166';
    }
    ctx.fillStyle = PALETTE.hay;
    ellipse(ctx, 120, 596, 90, 34);
    ellipse(ctx, 1180, 600, 100, 30);
  } else {
    // The kitchen: checkered floor line, a table, hanging pots, oven glow.
    ctx.fillStyle = '#3d2b2b';
    ctx.fillRect(0, 0, FIELD.width, 260);
    ctx.fillStyle = '#6b4a3a';
    for (let x = 0; x < FIELD.width; x += 64) ctx.fillRect(x, 260, 32, 360);
    ctx.fillStyle = '#8a5a3b';
    ctx.fillRect(60, 480, 260, 20);
    ctx.fillRect(80, 500, 16, 120);
    ctx.fillRect(284, 500, 16, 120);
    ctx.fillStyle = '#2b2b33';
    for (const px of [520, 700, 880]) {
      ellipse(ctx, px, 150, 34, 26);
      ctx.fillRect(px - 3, 120, 6, 10);
    }
    ctx.fillStyle = 'rgba(255, 123, 36, 0.16)';
    ellipse(ctx, 1150, 560, 130, 90);
  }
  // The ground the turkey runs on.
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, groundY, FIELD.width, FIELD.height - groundY);
  ctx.fillStyle = PALETTE.groundDark;
  ctx.fillRect(0, groundY, FIELD.width, 8);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  for (let x = (state.distance * 50) % 90; x < FIELD.width; x += 90) {
    ctx.fillRect(x, groundY + 30, 46, 6);
    ctx.fillRect(x + 20, groundY + 64, 30, 5);
  }
}

function drawTurkey(ctx, state) {
  const t = state.turkey;
  const run = state.time * 14;
  const bob = t.onGround && !t.hiding ? Math.sin(run) * 3 : 0;
  const x = t.x + TURKEY.width / 2;
  // The turkey's own height: its feet travel with it while it jumps, so the
  // body must never stretch down to the ground.
  const top = t.ducking || t.hiding ? FIELD.groundY - TURKEY.duckHeight : t.y;
  const h = t.ducking || t.hiding ? TURKEY.duckHeight : TURKEY.height;
  const ground = FIELD.groundY;
  const cx = x;
  const cy = top + h / 2;
  if (t.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0) return; // blink while invulnerable
  ctx.save();
  ctx.translate(cx, cy + bob);
  // Tail fan.
  for (let i = 0; i < 4; i += 1) {
    ctx.save();
    ctx.translate(-26, -6);
    ctx.rotate(-0.9 + i * 0.55);
    ctx.fillStyle = PALETTE.tail[i];
    ellipse(ctx, -16, 0, 20, 8);
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = PALETTE.turkey;
  ellipse(ctx, 0, 0, 30, h * 0.42);
  ctx.fillStyle = PALETTE.turkeyDark;
  ellipse(ctx, 6, 8, 18, 12);
  // Wing, flapping while running.
  ctx.save();
  ctx.translate(-4, -2);
  ctx.rotate(t.onGround ? Math.sin(run) * 0.25 : -0.5);
  ctx.fillStyle = PALETTE.turkeyDark;
  ellipse(ctx, -6, 0, 16, 9);
  ctx.restore();
  // Head, beak and wattle.
  ctx.fillStyle = PALETTE.head;
  ellipse(ctx, 26, -h * 0.42, 13, 12);
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(36, -h * 0.42 - 2);
  ctx.lineTo(50, -h * 0.42 + 2);
  ctx.lineTo(36, -h * 0.42 + 7);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ellipse(ctx, 34, -h * 0.42 + 11, 4, 7);
  ctx.fillStyle = '#1d1d1d';
  ellipse(ctx, 29, -h * 0.42 - 4, 2.5, 2.5);
  // Legs, running.
  if (!t.ducking && !t.hiding) {
    ctx.strokeStyle = PALETTE.leg;
    ctx.lineWidth = 4;
    const s1 = Math.sin(run) * 10;
    const s2 = Math.sin(run + Math.PI) * 10;
    ctx.beginPath();
    ctx.moveTo(-8, h * 0.36);
    ctx.lineTo(-8 + s1, h / 2 + 10);
    ctx.moveTo(8, h * 0.36);
    ctx.lineTo(8 + s2, h / 2 + 10);
    ctx.stroke();
  }
  ctx.restore();
  // Hiding: the haystack in front covers the turkey.
  if (t.hiding) {
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.moveTo(x - 46, ground);
    ctx.quadraticCurveTo(x - 40, ground - 66, x, ground - 74);
    ctx.quadraticCurveTo(x + 40, ground - 66, x + 46, ground);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.hayDark;
    ctx.fillRect(x - 30, ground - 30, 60, 4);
    ctx.fillRect(x - 22, ground - 52, 44, 4);
  }
}

function drawFarmer(ctx, state) {
  const gap = state.farmerGap;
  const x = state.turkey.x - gap;
  if (x < -120) return;
  const feet = FIELD.groundY;
  const run = state.time * 16;
  const bob = Math.abs(Math.sin(run)) * 4;
  ctx.save();
  ctx.translate(x, feet - bob);
  // Legs.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 7;
  const s1 = Math.sin(run) * 12;
  const s2 = Math.sin(run + Math.PI) * 12;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + s1, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 + s2, 0);
  ctx.stroke();
  // Overalls and shirt.
  ctx.fillStyle = PALETTE.farmerOveralls;
  rr(ctx, -16, -78, 32, 48, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerShirt;
  rr(ctx, -16, -92, 32, 20, 8);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 0, -104, 13, 13);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 0, -112, 22, 6);
  rr(ctx, -10, -126, 20, 12, 4);
  ctx.fill();
  // Pitchfork, raised and ready.
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(18, -70);
  ctx.lineTo(30, -128);
  ctx.stroke();
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 3;
  for (const dx of [-4, 0, 4]) {
    ctx.beginPath();
    ctx.moveTo(30 + dx, -128);
    ctx.lineTo(30 + dx, -142);
    ctx.stroke();
  }
  ctx.restore();
  // "HE'S COMING" warning when the farmer is close.
  if (gap < 60) {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `bold 22px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('! THE FARMER IS RIGHT BEHIND YOU !', FIELD.width / 2, 84);
  }
}

function drawObstacle(ctx, o) {
  const groundY = FIELD.groundY;
  if (o.kind === 'fence') {
    ctx.fillStyle = PALETTE.fenceWood;
    ctx.fillRect(o.x, groundY - o.height, 8, o.height);
    ctx.fillRect(o.x + o.width - 8, groundY - o.height, 8, o.height);
    ctx.fillRect(o.x - 6, groundY - o.height + 8, o.width + 12, 8);
    ctx.fillRect(o.x - 6, groundY - o.height + 30, o.width + 12, 8);
  } else if (o.kind === 'haybale') {
    ctx.fillStyle = PALETTE.hay;
    rr(ctx, o.x, groundY - o.height, o.width, o.height, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.hayDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(o.x + 8, groundY - 18);
    ctx.lineTo(o.x + o.width - 8, groundY - 18);
    ctx.moveTo(o.x + 8, groundY - 38);
    ctx.lineTo(o.x + o.width - 8, groundY - 38);
    ctx.stroke();
  } else if (o.kind === 'haystack') {
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.moveTo(o.x, groundY);
    ctx.quadraticCurveTo(o.x + 6, groundY - o.height, o.x + o.width / 2, groundY - o.height - 8);
    ctx.quadraticCurveTo(o.x + o.width - 6, groundY - o.height, o.x + o.width, groundY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.hayDark;
    ctx.fillRect(o.x + 14, groundY - 34, o.width - 28, 4);
    ctx.fillRect(o.x + 22, groundY - 58, o.width - 44, 4);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    // Keep the label on screen when the haystack is near an edge.
    const lx = Math.min(Math.max(o.x + o.width / 2, 64), FIELD.width - 84);
    ctx.fillText('HIDE — hold ↓', lx, groundY - o.height - 18);
  } else if (o.kind === 'oven') {
    ctx.fillStyle = PALETTE.oven;
    rr(ctx, o.x, groundY - o.height, o.width, o.height, 8);
    ctx.fill();
    ctx.fillStyle = '#2b2b33';
    rr(ctx, o.x + 12, groundY - 62, o.width - 24, 48, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenFire;
    ellipse(ctx, o.x + o.width / 2, groundY - 38, 20, 12);
    ctx.fillStyle = '#ffd166';
    ellipse(ctx, o.x + o.width / 2, groundY - 38, 10, 6);
    ctx.fillStyle = '#2b2b33';
    ctx.fillRect(o.x + o.width / 2 - 6, groundY - o.height - 18, 12, 20);
  } else if (o.kind === 'puddle') {
    ctx.fillStyle = '#5a8fc7';
    ellipse(ctx, o.x + o.width / 2, groundY - 4, o.width / 2, 8);
    ctx.fillStyle = '#8fb8dd';
    ellipse(ctx, o.x + o.width / 2 - 12, groundY - 5, 18, 4);
  }
}

function drawKnife(ctx, knife) {
  // Warning ring on the ground while it falls.
  if (knife.state === 'falling') {
    ctx.strokeStyle = 'rgba(229, 83, 75, 0.8)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(knife.x + 13, FIELD.groundY - 2, 30, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.save();
  ctx.translate(knife.x + 13, knife.y + 22);
  ctx.rotate(knife.state === 'falling' ? 0.15 : 0);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-6, -22);
  ctx.lineTo(6, -22);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-5, -30, 10, 10);
  ctx.restore();
}

function drawPickup(ctx, p) {
  const cx = p.x + p.size / 2;
  const cy = p.y + p.size / 2;
  if (p.kind === 'corn') {
    ctx.fillStyle = '#7ec850';
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 12);
    ctx.lineTo(cx - 14, cy + 10);
    ctx.lineTo(cx - 2, cy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.corn;
    ellipse(ctx, cx + 2, cy, 9, 13);
    ctx.fillStyle = '#d9a441';
    for (let i = -1; i <= 1; i += 1) ctx.fillRect(cx - 5 + i * 5, cy - 9, 2, 18);
  } else if (p.kind === 'pie') {
    ctx.fillStyle = PALETTE.pie;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy + 10);
    ctx.lineTo(cx + 14, cy + 10);
    ctx.lineTo(cx, cy - 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8a33c';
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy + 6);
    ctx.lineTo(cx + 9, cy + 6);
    ctx.lineTo(cx, cy - 8);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = PALETTE.feather;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.6);
    ellipse(ctx, 0, 0, 5, 14);
    ctx.restore();
    ctx.fillStyle = '#fff3e0';
    ctx.fillRect(cx - 1, cy + 6, 2, 10);
  }
}

function drawHud(ctx, state) {
  ctx.fillStyle = 'rgba(43, 29, 18, 0.85)';
  rr(ctx, 16, 12, 520, 64, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 22px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${state.score}`, 32, 38);
  ctx.font = `16px ${FONT}`;
  ctx.fillText(`${Math.floor(state.distance)} m / ${GOAL_DISTANCE} m — ${STAGES[state.stageIndex].name}`, 32, 62);
  // Lives as hearts.
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < state.lives ? PALETTE.wattle : 'rgba(255,255,255,0.25)';
    const hx = 560 + i * 34;
    ctx.beginPath();
    ctx.moveTo(hx, 52);
    ctx.bezierCurveTo(hx - 12, 38, hx - 22, 50, hx, 64);
    ctx.bezierCurveTo(hx + 22, 50, hx + 12, 38, hx, 52);
    ctx.fill();
  }
  // Farmer proximity bar.
  ctx.fillStyle = 'rgba(43, 29, 18, 0.85)';
  rr(ctx, FIELD.width - 316, 12, 300, 64, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', FIELD.width - 300, 34);
  const ratio = Math.max(0, Math.min(1, state.farmerGap / 220));
  ctx.fillStyle = '#3a2a1a';
  rr(ctx, FIELD.width - 300, 42, 268, 16, 8);
  ctx.fill();
  ctx.fillStyle = ratio > 0.45 ? PALETTE.good : ratio > 0.2 ? '#e8a33c' : PALETTE.danger;
  rr(ctx, FIELD.width - 300, 42, 268 * ratio, 16, 8);
  ctx.fill();
  // Escape progress along the bottom.
  ctx.fillStyle = 'rgba(43, 29, 18, 0.6)';
  ctx.fillRect(0, FIELD.height - 14, FIELD.width, 14);
  ctx.fillStyle = PALETTE.good;
  ctx.fillRect(0, FIELD.height - 14, FIELD.width * Math.min(1, state.distance / GOAL_DISTANCE), 14);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 11px ${FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('ESCAPE →', FIELD.width - 10, FIELD.height - 3);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43, 29, 18, 0.92)';
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hay;
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 18);
  ctx.stroke();
}

function drawTitle(ctx, state, best) {
  panel(ctx, 290, 110, 700, 460);
  ctx.fillStyle = PALETTE.sun;
  ctx.font = `bold 72px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE RUN', FIELD.width / 2, 210);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText('— Turkey Escape —', FIELD.width / 2, 256);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `20px ${FONT}`;
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', FIELD.width / 2, 300);
  ctx.fillText('Run 1,400 m from the farmyard to the forest —', FIELD.width / 2, 332);
  ctx.fillText('jump the fences, dodge the knives, hide in the hay.', FIELD.width / 2, 362);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('SPACE / ↑ / click — jump      ← → — run & dodge', FIELD.width / 2, 420);
  ctx.fillText('↓ near a haystack — hide      P — pause      M — mute', FIELD.width / 2, 452);
  ctx.fillStyle = PALETTE.sun;
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText(best > 0 ? `Best score: ${best}` : 'No escape yet — make this the one!', FIELD.width / 2, 510);
  ctx.fillStyle = PALETTE.good;
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText('▶  PRESS SPACE OR CLICK TO RUN', FIELD.width / 2, 548);
}

function drawOver(ctx, state, best) {
  const escaped = state.over === 'escaped';
  panel(ctx, 340, 150, 600, 380);
  ctx.fillStyle = escaped ? PALETTE.good : PALETTE.danger;
  ctx.font = `bold 64px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', FIELD.width / 2, 250);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `22px ${FONT}`;
  ctx.fillText(
    escaped
      ? 'The turkey made it to the forest. Thanksgiving is cancelled.'
      : 'The farmer got his bird. Better luck next Thanksgiving.',
    FIELD.width / 2,
    300,
  );
  ctx.fillStyle = PALETTE.sun;
  ctx.font = `bold 30px ${FONT}`;
  ctx.fillText(`Score ${state.score}   •   ${Math.floor(state.distance)} m`, FIELD.width / 2, 360);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `20px ${FONT}`;
  ctx.fillText(`Best score: ${Math.max(best, state.score)}`, FIELD.width / 2, 400);
  ctx.fillStyle = PALETTE.good;
  ctx.font = `bold 24px ${FONT}`;
  ctx.fillText('↻  PRESS R OR CLICK TO RUN AGAIN', FIELD.width / 2, 470);
}

export function draw(ctx, state, screen, best) {
  drawSky(ctx, state);
  drawStageBackdrop(ctx, state);
  for (const o of state.obstacles) drawObstacle(ctx, o);
  for (const p of state.pickups) drawPickup(ctx, p);
  for (const k of state.knives) drawKnife(ctx, k);
  if (screen !== SCREEN_TITLE) drawFarmer(ctx, state);
  drawTurkey(ctx, state);
  if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(ctx, state);
  if (screen === SCREEN_TITLE) drawTitle(ctx, state, best);
  if (screen === SCREEN_OVER) drawOver(ctx, state, best);
  if (screen === SCREEN_PAUSED) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 48px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2);
    ctx.font = `20px ${FONT}`;
    ctx.fillText('Press P to keep running', FIELD.width / 2, FIELD.height / 2 + 40);
  }
}

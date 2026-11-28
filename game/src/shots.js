// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays
// the real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot (jump the obstacle ahead, step aside from a
// falling knife, hide in a haystack when the farmer is close), so the frame
// is what a short game really looks like and the same seed always gives the
// same frame.
import { FIELD, STEP, TURKEY, STAGES } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 22;
const KITCHEN_SECONDS = 155;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;
/**
 * How long before an obstacle reaches the turkey the autopilot jumps, in
 * seconds: the jump stays above the tallest obstacle for about 0.8 s, so
 * 0.36 s centres the overlap inside the airborne window. The end scene's
 * pilot jumps far too early, lands on the obstacle and is caught out, as a
 * hurried player is.
 */
const JUMP_AHEAD_PLAY = 0.36;
const JUMP_AHEAD_END = 0.85;

function autopilot(state, jumpAhead) {
  const t = state.turkey;
  const input = { move: 0, jump: false, duck: false, burst: false };
  if (t.hiding) return input;
  // Step aside from a falling knife aimed at the turkey. Knives drift left
  // with the world while they fall, so stepping right is what opens the gap.
  for (const knife of state.knives) {
    if (knife.state !== 'falling') continue;
    const dx = knife.x + 13 - (t.x + TURKEY.width / 2);
    if (Math.abs(dx) < 56 && knife.y < FIELD.groundY - 200) {
      input.move = t.x < TURKEY.maxX - 10 ? 1 : -1;
      break;
    }
  }
  // Jump the nearest solid obstacle ahead — a fence, a hay bale, an oven, or
  // a knife stuck in the ground — timed so the turkey is still above it
  // while it passes underneath.
  let nearest = null;
  const consider = (x, width) => {
    if (x + width < t.x) return;
    if (nearest === null || x < nearest.x) nearest = { x, width };
  };
  for (const o of state.obstacles) {
    if (o.kind === 'puddle' || o.kind === 'haystack') continue;
    consider(o.x, o.width);
  }
  for (const k of state.knives) {
    if (k.state === 'stuck') consider(k.x, 26);
  }
  if (nearest && t.onGround) {
    const gap = nearest.x - (t.x + TURKEY.width);
    const speed = STAGES[state.stageIndex].speed;
    if (gap / speed < jumpAhead && gap > -20) input.jump = true;
  }
  // Hide in a haystack when the farmer is breathing down the turkey's neck.
  if (state.farmerGap < 55) {
    for (const o of state.obstacles) {
      if (o.kind === 'haystack' && Math.abs(o.x + o.width / 2 - (t.x + TURKEY.width / 2)) < 90) {
        input.duck = true;
        return input;
      }
    }
  }
  return input;
}

/**
 * Set `world` to the named scene (start, play, kitchen or end; any other name
 * is start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, { move: 0, jump: false, duck: false, burst: false }, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const seconds = name === 'kitchen' ? KITCHEN_SECONDS : name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  const jumpAhead = name === 'end' ? JUMP_AHEAD_END : JUMP_AHEAD_PLAY;
  for (let index = 0; index < seconds / STEP; index += 1) {
    if (world.step(STEP, autopilot(world.state, jumpAhead), true) & EVENT_OVER) break;
  }
  const over = world.state.over !== null;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}

// Gobble Run's simulation: one fixed-step world, no rendering here.
// The turkey runs right while the world scrolls left; the farmer chases from
// behind, obstacles must be jumped or dodged, corn is worth points, and a
// haystack is a place to hide. The run ends caught (farmer closes in or
// lives run out) or escaped (the goal distance is reached).
import {
  FIELD, STEP, GOAL_DISTANCE, PIXELS_PER_METRE, TURKEY, FARMER, LIVES,
  STAGES, OBSTACLES, PICKUPS, INVULNERABLE_SECONDS, KNIFE_STUCK_SECONDS,
  HIDE_SECONDS,
} from './config.js';
import { createRandom } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_JUMP = 1;
export const EVENT_HIT = 2;
export const EVENT_PICKUP = 4;
export const EVENT_OVER = 8;
export const EVENT_HIDE = 16;
export const EVENT_FARMER = 32;

export function createWorld(seed) {
  const random = createRandom(seed);
  const state = freshState();
  return {
    state,
    random,
    reset() {
      Object.assign(state, freshState());
    },
    /** Advance one fixed step. `input` is { move, jump, duck, burst }. */
    step(dt, input, quiet) {
      return stepWorld(state, random, dt, input, quiet);
    },
  };
}

function freshState() {
  return {
    time: 0,
    distance: 0,
    bonus: 0,
    score: 0,
    lives: LIVES,
    stageIndex: 0,
    turkey: {
      x: TURKEY.baseX,
      y: FIELD.groundY - TURKEY.height,
      vy: 0,
      onGround: true,
      ducking: false,
      hiding: false,
      hideTimer: 0,
      invulnerable: 0,
    },
    farmerGap: FARMER.startGap,
    obstacles: [],
    pickups: [],
    knives: [],
    spawnTimer: 1.0,
    pickupTimer: 1.6,
    hayTimer: 5.0,
    knifeTimer: 6.0,
    over: null,
    farmerWarned: false,
  };
}

function stageFor(distance) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distance >= STAGES[i].from) index = i;
  }
  return index;
}

function turkeyBox(state) {
  const t = state.turkey;
  if (t.ducking || t.hiding) {
    return { x: t.x, y: FIELD.groundY - TURKEY.duckHeight, width: TURKEY.width, height: TURKEY.duckHeight };
  }
  return { x: t.x, y: t.y, width: TURKEY.width, height: TURKEY.height };
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function stepWorld(state, random, dt, input, quiet) {
  let events = EVENT_NONE;
  const t = state.turkey;
  if (state.over) return events;
  state.time += dt;
  state.stageIndex = stageFor(state.distance);
  const stage = STAGES[state.stageIndex];

  // --- hiding: the turkey is tucked in a haystack, the trail goes cold.
  if (t.hiding) {
    t.hideTimer -= dt;
    if (t.hideTimer <= 0) t.hiding = false;
  }

  // --- the world scrolls; hiding freezes the escape, a puddle slows it.
  const inPuddle = state.obstacles.some(
    (o) => o.kind === 'puddle' && overlaps(turkeyBox(state), { x: o.x, y: FIELD.groundY - 14, width: o.width, height: 14 }),
  );
  let speed = stage.speed + (input.burst && !t.hiding ? TURKEY.burstBonus : 0);
  if (inPuddle) speed *= 0.55;
  if (!t.hiding) {
    state.distance += (speed * dt) / PIXELS_PER_METRE;
    state.score = Math.floor(state.distance) + state.bonus;
  }

  // --- the farmer: clean running pushes him back, trouble pulls him in.
  if (inPuddle) state.farmerGap -= FARMER.puddleGain * dt;
  else if (!t.hiding) state.farmerGap = Math.min(220, state.farmerGap + FARMER.cleanFallBack * dt);
  if (state.farmerGap < 40 && !state.farmerWarned) {
    state.farmerWarned = true;
    if (!quiet) events |= EVENT_FARMER;
  } else if (state.farmerGap > 70) {
    state.farmerWarned = false;
  }
  if (state.farmerGap <= FARMER.catchGap) {
    state.over = 'caught';
    if (!quiet) events |= EVENT_OVER;
    return events;
  }

  // --- the turkey: run, jump, duck, hide.
  const nearHay = state.obstacles.some(
    (o) => o.kind === 'haystack' && Math.abs(o.x + o.width / 2 - (t.x + TURKEY.width / 2)) < 90,
  );
  if (input.duck && nearHay && t.onGround && !t.hiding) {
    t.hiding = true;
    t.hideTimer = HIDE_SECONDS;
    state.farmerGap = Math.min(220, state.farmerGap + FARMER.hideLoss);
    if (!quiet) events |= EVENT_HIDE;
  }
  t.ducking = input.duck && t.onGround && !t.hiding;
  if (!t.hiding) t.x = Math.min(TURKEY.maxX, Math.max(TURKEY.minX, t.x + input.move * TURKEY.moveSpeed * dt));
  if (input.jump && t.onGround && !t.hiding) {
    t.vy = TURKEY.jumpVelocity;
    t.onGround = false;
    if (!quiet) events |= EVENT_JUMP;
  }
  t.vy += TURKEY.gravity * dt;
  t.y += t.vy * dt;
  if (t.y >= FIELD.groundY - TURKEY.height) {
    t.y = FIELD.groundY - TURKEY.height;
    t.vy = 0;
    t.onGround = true;
  }
  if (t.invulnerable > 0) t.invulnerable -= dt;

  // --- spawn obstacles ahead.
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    state.spawnTimer = stage.interval * (0.95 + random() * 0.35);
    spawnObstacle(state, random, stage);
  }
  state.pickupTimer -= dt;
  if (state.pickupTimer <= 0) {
    state.pickupTimer = 1.5 + random() * 1.2;
    spawnPickup(state, random);
  }
  state.hayTimer -= dt;
  if (state.hayTimer <= 0) {
    state.hayTimer = 6.5 + random() * 3;
    state.obstacles.push({ ...OBSTACLES.haystack, x: FIELD.width + 60, y: FIELD.groundY - OBSTACLES.haystack.height });
  }
  if (stage.knife) {
    state.knifeTimer -= dt;
    if (state.knifeTimer <= 0) {
      state.knifeTimer = 5 + random() * 4;
      const targetX = Math.min(FIELD.width - 60, Math.max(80, t.x + (random() - 0.5) * 220));
      state.knives.push({ x: targetX, y: -60, vy: 900, state: 'falling', timer: 0, warned: false });
    }
  }

  // --- scroll everything left and cull what passed.
  for (const list of [state.obstacles, state.pickups]) {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      list[i].x -= speed * dt;
      if (list[i].x < -140) list.splice(i, 1);
    }
  }
  for (let i = state.knives.length - 1; i >= 0; i -= 1) {
    const knife = state.knives[i];
    knife.x -= speed * dt;
    if (knife.state === 'falling') {
      knife.y += knife.vy * dt;
      if (knife.y >= FIELD.groundY - OBSTACLES.knife.height) {
        knife.y = FIELD.groundY - OBSTACLES.knife.height;
        knife.state = 'stuck';
        knife.timer = KNIFE_STUCK_SECONDS;
      }
    } else {
      knife.timer -= dt;
      if (knife.timer <= 0) state.knives.splice(i, 1);
    }
  }

  // --- pickups: corn, pie and the rare golden feather.
  const box = turkeyBox(state);
  for (let i = state.pickups.length - 1; i >= 0; i -= 1) {
    const p = state.pickups[i];
    if (overlaps(box, { x: p.x, y: p.y, width: p.size, height: p.size })) {
      state.bonus += p.points;
      state.score = Math.floor(state.distance) + state.bonus;
      state.pickups.splice(i, 1);
      if (!quiet) events |= EVENT_PICKUP;
    }
  }

  // --- collisions with solid obstacles and falling knives.
  if (t.invulnerable <= 0) {
    const solids = [
      ...state.obstacles,
      ...state.knives.map((k) => ({ ...OBSTACLES.knife, x: k.x, y: k.y, stuck: k.state === 'stuck' })),
    ];
    for (const o of solids) {
      if (o.kind === 'puddle' || o.kind === 'haystack' || o.hit) continue;
      const top = o.kind === 'knife' ? o.y : FIELD.groundY - o.height;
      const oBox = { x: o.x, y: top, width: o.width, height: o.height };
      if (!overlaps(box, oBox)) continue;
      // Cleared it if the turkey's feet are above the top (with a little grace).
      const feet = box.y + box.height;
      if (feet <= oBox.y + 14) continue;
      o.hit = true;
      state.lives -= 1;
      t.invulnerable = INVULNERABLE_SECONDS;
      state.farmerGap -= FARMER.stumbleGain;
      if (!quiet) events |= EVENT_HIT;
      if (state.lives <= 0) {
        state.over = 'caught';
        if (!quiet) events |= EVENT_OVER;
        return events;
      }
      break;
    }
  }

  // --- escaped at last: the forest, and no more farmer.
  if (state.distance >= GOAL_DISTANCE) {
    state.over = 'escaped';
    if (!quiet) events |= EVENT_OVER;
    return events;
  }
  return events;
}

function spawnObstacle(state, random, stage) {
  const roll = random();
  let kind = 'fence';
  if (stage.oven && roll < 0.22) kind = 'oven';
  else if (roll < 0.45) kind = 'haybale';
  else if (roll < 0.58) kind = 'puddle';
  else kind = 'fence';
  const shape = OBSTACLES[kind];
  state.obstacles.push({ ...shape, x: FIELD.width + 60, y: FIELD.groundY - shape.height });
}

function spawnPickup(state, random) {
  const roll = random();
  const kind = roll < 0.62 ? 'corn' : roll < 0.9 ? 'pie' : 'feather';
  const shape = PICKUPS[kind];
  const high = random() < 0.45;
  state.pickups.push({
    ...shape,
    x: FIELD.width + 60,
    y: high ? FIELD.groundY - 150 : FIELD.groundY - 44,
  });
}

export { STEP };

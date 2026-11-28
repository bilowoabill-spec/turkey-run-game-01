// Gobble Run's entry point: the loop, the screens, and the ?shot= scenes.
// ?shot=start|play|kitchen|end&seed=N stages a deterministic scene (the
// screenshot contract in shots.json); without it the game waits on the title
// screen for a key press or a click.
import { FIELD, STEP, BEST_KEY } from './config.js';
import { createWorld, EVENT_HIT, EVENT_JUMP, EVENT_OVER, EVENT_PICKUP, EVENT_HIDE, EVENT_FARMER } from './world.js';
import { draw, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, SCREEN_PAUSED } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;

const world = createWorld(seed);
const input = createInput(canvas);
let screen = SCREEN_TITLE;
let best = 0;
try {
  best = Number(window.localStorage.getItem(BEST_KEY) ?? '0') || 0;
} catch {
  best = 0;
}

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(FIELD.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
}
window.addEventListener('resize', resize);
resize();

function saveBest() {
  if (world.state.score > best) {
    best = world.state.score;
    try {
      window.localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // Best score is a nicety, never a failure.
    }
  }
}

function playEvents(events) {
  if (events & EVENT_JUMP) sfx.gobble();
  if (events & EVENT_HIT) sfx.thud();
  if (events & EVENT_PICKUP) sfx.ding();
  if (events & EVENT_HIDE) sfx.rustle();
  if (events & EVENT_FARMER) sfx.farmerShout();
  if (events & EVENT_OVER) {
    if (world.state.over === 'escaped') sfx.fanfare();
    else sfx.thud();
  }
}

function announce() {
  const s = world.state;
  status.textContent =
    screen === SCREEN_TITLE
      ? 'Gobble Run: press Space to run from the farmer.'
      : screen === SCREEN_OVER
        ? `${s.over === 'escaped' ? 'Escaped' : 'Caught'} with ${s.score} points. Press R to run again.`
        : `Score ${s.score}, ${Math.floor(s.distance)} metres, ${s.lives} lives.`;
}

if (shotName) {
  // A staged screenshot: play the real rules forward, then draw the frame.
  // The scene is painted on every animation frame, not just once: a single
  // synchronous draw is not always presented before a headless screenshot.
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = Math.max(best, staged.best);
  announce();
  const paint = () => {
    draw(ctx, world.state, screen, best);
    requestAnimationFrame(paint);
  };
  requestAnimationFrame(paint);
} else {
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (input.mutePressed) toggleMute();
    if (screen === SCREEN_TITLE) {
      if (input.startPressed) {
        world.reset();
        screen = SCREEN_PLAY;
      }
      draw(ctx, world.state, screen, best);
    } else if (screen === SCREEN_PLAY) {
      if (input.pausePressed) {
        screen = SCREEN_PAUSED;
      } else {
        accumulator += elapsed;
        while (accumulator >= STEP) {
          accumulator -= STEP;
          const events = world.step(STEP, {
            move: input.move,
            jump: input.jumpPressed,
            duck: input.duck,
            burst: input.burst,
          }, false);
          playEvents(events);
          if (world.state.over) {
            screen = SCREEN_OVER;
            saveBest();
            break;
          }
        }
      }
      draw(ctx, world.state, screen, best);
    } else if (screen === SCREEN_PAUSED) {
      if (input.pausePressed) screen = SCREEN_PLAY;
      draw(ctx, world.state, screen, best);
    } else if (screen === SCREEN_OVER) {
      if (input.restartPressed) {
        world.reset();
        screen = SCREEN_PLAY;
      }
      draw(ctx, world.state, screen, best);
    }
    input.consume();
    announce();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

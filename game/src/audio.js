// All sound is synthesized with WebAudio: no audio files, no network.
// The context is created on the first user gesture; every call is guarded,
// so a headless screenshot run (no gesture, no audio) simply stays silent.
let context = null;
let muted = false;

function audio() {
  if (muted) return null;
  try {
    if (!context) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    }
    if (context.state === 'suspended') void context.resume();
    return context;
  } catch {
    return null;
  }
}

/** A short tone: frequency slides from `from` to `to` over `seconds`. */
function tone(from, to, seconds, type, volume, when = 0) {
  const ctx = audio();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  } catch {
    // Sound is garnish: never let it break the game.
  }
}

export const sfx = {
  /** Two quick descending blips: the turkey's gobble when it jumps. */
  gobble() {
    tone(520, 300, 0.09, 'square', 0.05);
    tone(420, 240, 0.09, 'square', 0.05, 0.1);
  },
  /** A soft thud when the turkey stumbles. */
  thud() {
    tone(160, 60, 0.18, 'sine', 0.16);
  },
  /** A bright ding for a pickup. */
  ding() {
    tone(880, 1320, 0.12, 'sine', 0.08);
  },
  /** A rising arpeggio for escaping. */
  fanfare() {
    [523, 659, 784, 1047].forEach((note, index) => tone(note, note, 0.16, 'triangle', 0.09, index * 0.12));
  },
  /** A low grumble when the farmer gains ground. */
  farmerShout() {
    tone(220, 140, 0.25, 'sawtooth', 0.06);
  },
  /** A rustle when the turkey ducks into a haystack. */
  rustle() {
    tone(900, 300, 0.15, 'triangle', 0.04);
  },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

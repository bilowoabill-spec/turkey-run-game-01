// Keyboard and mouse input for Gobble Run. Keys are read as a held state
// (move / duck / burst) plus edge-triggered actions (jump, start, restart,
// pause, mute) that main.js consumes once per press.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let clicked = false;
  let clickX = 0;
  let clickY = 0;

  function isDown(...codes) {
    return codes.some((code) => keys.has(code));
  }

  function onKeyDown(event) {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(event.code);
    keys.add(event.code);
  }
  function onKeyUp(event) {
    keys.delete(event.code);
  }
  function onMouseDown(event) {
    clicked = true;
    const rect = canvas.getBoundingClientRect();
    clickX = ((event.clientX - rect.left) / rect.width) * 1280;
    clickY = ((event.clientY - rect.top) / rect.height) * 720;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('mousedown', onMouseDown);

  return {
    /** Held movement: -1 left, 0 still, 1 right. */
    get move() {
      return (isDown('ArrowRight', 'KeyD') ? 1 : 0) - (isDown('ArrowLeft', 'KeyA') ? 1 : 0);
    },
    get duck() {
      return isDown('ArrowDown', 'KeyS');
    },
    get burst() {
      return isDown('ArrowRight', 'KeyD');
    },
    /** True once per key press; main.js clears it after reading. */
    get jumpPressed() {
      return pressed.has('Space') || pressed.has('ArrowUp') || pressed.has('KeyW');
    },
    get startPressed() {
      return pressed.has('Space') || pressed.has('Enter') || clicked;
    },
    get restartPressed() {
      return pressed.has('KeyR') || pressed.has('Enter') || clicked;
    },
    get pausePressed() {
      return pressed.has('KeyP');
    },
    get mutePressed() {
      return pressed.has('KeyM');
    },
    consume() {
      pressed.clear();
      clicked = false;
    },
    clickPoint() {
      return { x: clickX, y: clickY };
    },
  };
}

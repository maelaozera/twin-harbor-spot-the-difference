// input.js - mouse and keyboard wiring for the hunt.
// The game supplies handlers; this file only translates raw events.

export function attachInput(canvas, handlers) {
  function toGamePoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    handlers.onMove(toGamePoint(event));
  });

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    handlers.onPress(toGamePoint(event));
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const step = event.shiftKey ? 26 : 13;
    if (key === 'arrowleft' || key === 'a') handlers.onNudge(-step, 0);
    else if (key === 'arrowright' || key === 'd') handlers.onNudge(step, 0);
    else if (key === 'arrowup' || key === 'w') handlers.onNudge(0, -step);
    else if (key === 'arrowdown' || key === 's') handlers.onNudge(0, step);
    else if (key === 'q' || key === 'tab') handlers.onSwitchSide(-1);
    else if (key === 'e') handlers.onSwitchSide(1);
    else if (key === 'enter' || key === ' ') handlers.onMark();
    else if (key === 'h') handlers.onHint();
    else if (key === 'p') handlers.onPause();
    else if (key === 'r') handlers.onRestart();
    else return;
    event.preventDefault();
  });
}

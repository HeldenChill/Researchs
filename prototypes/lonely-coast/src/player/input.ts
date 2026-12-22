const PITCH_LIMIT = (85 * Math.PI) / 180;
const LOOK = 0.0022;

export function createInput(canvas: HTMLCanvasElement) {
  const held = new Set<string>();
  const down = (...codes: string[]) => (codes.some((c) => held.has(c)) ? 1 : 0);
  const input = {
    yaw: 0,
    pitch: 0,
    get forward() { return down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown'); },
    get right() { return down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft'); },
    get run() { return down('ShiftLeft', 'ShiftRight') === 1; },
  };
  const release = () => held.clear();

  canvas.addEventListener('click', () => {
    // Chrome refuses a lock right after Escape; the next click works.
    Promise.resolve(canvas.requestPointerLock()).catch(() => {});
  });
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement !== canvas) release();
  });
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement !== canvas) return;
    input.yaw -= e.movementX * LOOK;
    input.pitch = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, input.pitch - e.movementY * LOOK));
  });
  window.addEventListener('keydown', (e) => {
    if (!(e.target instanceof HTMLInputElement)) held.add(e.code);
  });
  window.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', release);
  document.addEventListener('visibilitychange', release);
  return input;
}

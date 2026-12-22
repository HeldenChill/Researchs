import type { Walker } from './player/walker.ts';

/** Test panel, hidden until the backquote key. */
export function createDebug(seed: number, nextGiant: () => void) {
  const panel = document.createElement('form');
  panel.hidden = true;
  panel.style.cssText =
    'position:fixed;top:12px;left:12px;padding:12px;background:rgb(15 30 45/.8);color:#fff;font:14px system-ui;border-radius:6px';
  panel.innerHTML = `
    <label>Seed <input name="seed" type="number" step="1" style="width:7em" /></label> <button>Load</button>
    <p><label><input name="fast" type="checkbox" /> Fast movement</label></p>
    <button type="button" name="next">Next giant</button>
    <p style="margin-bottom:0"></p>`;
  const field = (name: string) => panel.elements.namedItem(name) as HTMLInputElement;
  const text = panel.querySelector('p:last-child')!;
  field('seed').value = String(seed);
  field('next').addEventListener('click', nextGiant);
  panel.addEventListener('submit', (e) => {
    e.preventDefault();
    location.search = `?seed=${encodeURIComponent(field('seed').value)}`;
  });
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Backquote') return;
    e.preventDefault();
    panel.hidden = !panel.hidden;
    if (!panel.hidden) document.exitPointerLock();
  });
  document.body.append(panel);

  let frames = 0;
  let seconds = 0;
  return {
    get fast() { return field('fast').checked; },
    show(w: Walker, dt: number): void {
      frames++;
      seconds += dt;
      if (seconds < 0.5) return;
      if (!panel.hidden) {
        text.textContent = `x ${w.x.toFixed(0)}  z ${w.z.toFixed(0)}  height ${w.y.toFixed(0)} m, ${(frames / seconds).toFixed(0)} fps`;
      }
      frames = seconds = 0;
    },
  };
}

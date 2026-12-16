// Embeds one Motion Canvas scene in a page element: canvas, play/pause, scrubber.
// Plays only while on screen; respects prefers-reduced-motion (starts paused).
import { bootstrap, makeProject, MetaFile, Player, Stage, Vector2 } from '@motion-canvas/core';
import { C } from './theme';

const FPS = 30;
const VERSIONS = { core: '3.17.2', two: '3.17.2', ui: '3.17.2', vitePlugin: '3.17.2' };
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface Mounted { destroy(): void; seek(seconds: number): void }

export function mountScene(host: HTMLElement, scene: any, name: string, autoplay = true): Mounted {
  scene.name = name;
  const project = bootstrap(name, VERSIONS as any, [], makeProject({ scenes: [scene] }) as any,
    new MetaFile(name + '.meta', false), new MetaFile(name + '.settings', false));
  const size = new Vector2(1280, 720);
  const scale = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  const player = new Player(project, { size, fps: FPS, resolutionScale: scale, range: [0, Infinity], audioOffset: 0 }, { loop: true });
  const stage = new Stage();
  stage.configure({ size, resolutionScale: scale, background: C.paper });

  const canvasBox = host.querySelector('.mc-canvas') as HTMLElement;
  canvasBox.replaceChildren(stage.finalBuffer);
  stage.finalBuffer.setAttribute('role', 'img');
  stage.finalBuffer.setAttribute('aria-label', host.dataset.label ?? 'Animation');
  const unRender = player.onRender.subscribe(async () => {
    await stage.render(player.playback.currentScene, player.playback.previousScene);
  });
  project.logger.onLogged.subscribe((e: any) => { if (e.level === 'error') console.error('motion-canvas:', e.message); });

  const btn = host.querySelector('[data-play]') as HTMLButtonElement;
  const scrub = host.querySelector('[data-scrub]') as HTMLInputElement;
  let wanted = autoplay && !reduced;
  let visible = false;
  const apply = () => player.togglePlayback(wanted && visible);
  const setWanted = (v: boolean) => { wanted = v; btn.textContent = v ? 'Pause' : 'Play'; btn.setAttribute('aria-pressed', String(v)); apply(); };
  const onBtn = () => setWanted(!wanted);
  const onScrub = () => { setWanted(false); player.requestSeek(Number(scrub.value)); };
  btn.addEventListener('click', onBtn);
  scrub.addEventListener('input', onScrub);
  player.onDurationChanged.subscribe((d: number) => (scrub.max = String(Math.max(1, d - 1))));
  player.onFrameChanged.subscribe((f: number) => (scrub.value = String(f)));
  const io = new IntersectionObserver((en) => { visible = en[0].isIntersecting; apply(); }, { threshold: 0.2 });
  io.observe(host);
  setWanted(wanted);
  player.requestRender();

  return {
    seek(s: number) { setWanted(false); player.requestSeek(Math.round(s * FPS)); player.requestRender(); },
    destroy() {
      io.disconnect(); btn.removeEventListener('click', onBtn); scrub.removeEventListener('input', onScrub);
      player.togglePlayback(false); unRender(); player.deactivate?.();
    },
  };
}

import * as THREE from 'three';
import { CONFIG } from '../config.ts';

/** Display-space colours: fog is blended after tone mapping, so sky and sea match it directly. */
export const HAZE = '#c3dcec';
const ZENITH = '#3f83cf';
export const SUN = new THREE.Vector3(0.62, 0.52, 0.72).normalize();

const ORIGIN_STEP = 1000;
const SHADOW_REACH = 100;
const SHADOW_MAP = 2048;

/** Raw sRGB triple, bypassing colour management. */
export const raw = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);

const skyMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    uniforms: { haze: { value: raw(HAZE) }, zenith: { value: raw(ZENITH) }, sun: { value: SUN } },
    vertexShader: `
      varying vec3 dir;
      void main() {
        dir = position;
        gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 dir;
      uniform vec3 haze, zenith, sun;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
      }
      float cloud(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++) { v += a * n(p); p = p * 2.07 + 3.1; a *= 0.5; }
        return v;
      }
      void main() {
        vec3 d = normalize(dir);
        float up = max(d.y, 0.0);
        vec3 c = mix(haze, zenith, pow(smoothstep(0.0, 0.75, up), 0.65));
        float s = max(dot(d, sun), 0.0);
        c = mix(c, vec3(1.0, 0.94, 0.82), 0.5 * pow(s, 10.0) + 0.42 * pow(s, 120.0));
        vec2 p = d.xz / (up + 0.12) * 1.3;
        float k = smoothstep(0.5, 0.8, cloud(p + 7.0)) * smoothstep(0.02, 0.22, up);
        c = mix(c, vec3(1.0, 0.985, 0.95) - 0.12 * smoothstep(0.7, 0.95, cloud(p * 1.7)), k * 0.8);
        c = mix(c, vec3(1.0, 0.98, 0.9), smoothstep(0.9993, 0.9997, s));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });

export function createStage(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(HAZE, CONFIG.view.fogDensity);
  const camera = new THREE.PerspectiveCamera(65, 1, 0.3, 9000);
  camera.rotation.order = 'YXZ';

  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), skyMaterial());
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  scene.add(sky);

  scene.add(new THREE.HemisphereLight('#bfdcff', '#8a8a5c', 1.7));
  const sun = new THREE.DirectionalLight('#ffe2b0', 3.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(SHADOW_MAP, SHADOW_MAP);
  sun.shadow.normalBias = 0.12;
  Object.assign(sun.shadow.camera, {
    left: -SHADOW_REACH, right: SHADOW_REACH, top: SHADOW_REACH, bottom: -SHADOW_REACH, near: 1, far: 900,
  });
  scene.add(sun, sun.target);

  // World content hangs under root. Root shifts, so the camera stays near zero on an endless walk.
  const root = new THREE.Group();
  scene.add(root);
  const origin = { x: 0 };

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', resize);
  resize();

  return {
    renderer, scene, camera, root, origin,
    follow(eye: { x: number; y: number; z: number }): void {
      origin.x = Math.round(eye.x / ORIGIN_STEP) * ORIGIN_STEP;
      root.position.x = -origin.x;
      camera.position.set(eye.x - origin.x, eye.y, eye.z);
      // Move the shadow in whole texels of world space, otherwise its edges crawl.
      const grid = ((SHADOW_REACH * 2) / SHADOW_MAP) * 64;
      const snap = (v: number) => Math.round(v / grid) * grid;
      sun.target.position.set(snap(eye.x - origin.x), snap(eye.y), snap(eye.z));
      sun.position.copy(sun.target.position).addScaledVector(SUN, 450);
    },
  };
}
export type Stage = ReturnType<typeof createStage>;

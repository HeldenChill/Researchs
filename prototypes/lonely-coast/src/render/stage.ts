import * as THREE from 'three';
import { SunLight } from 'three/addons/lights/SunLight.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CONFIG } from '../config.ts';
import { AIR_GLSL, SUN, SUN_COLOR, swap } from './air.ts';

const ORIGIN_STEP = 1000;
const { light } = CONFIG;

const skyMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    vertexShader: `
      varying vec3 dir;
      void main() {
        dir = position;
        gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.0);
      }`,
    fragmentShader: `
      varying vec3 dir;
      ${AIR_GLSL}
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p) {
        vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y);
      }
      float cloud(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 6; i++) { v += a * n(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; }
        return smoothstep(0.50, 0.82, v);
      }
      void main() {
        vec3 d = normalize(dir);
        float up = max(d.y, 0.0);
        float mu = max(dot(d, SUN_DIR), 0.0);
        vec3 c = skyLight(d);
        vec2 p = d.xz / (up + 0.1) * 1.1 + 7.0;
        float thick = cloud(p);
        // Thinner toward the sun means this side is lit.
        float lit = exp(-1.6 * cloud(p + SUN_DIR.xz * 0.16));
        vec3 body = mix(vec3(0.62, 0.74, 0.92), vec3(3.4, 3.15, 2.8), lit);
        body += SUN_TINT * 2.0 * pow(mu, 12.0) * (1.0 - thick);
        float cover = thick * smoothstep(0.03, 0.2, up);
        vec3 far = mix(skyLight(d), body, smoothstep(0.02, 0.45, up));
        c = mix(c, far, cover * 0.92);
        // The disc is close to its true size of half a degree; the glow around it carries the brightness.
        c += SUN_TINT * (45.0 * smoothstep(0.999978, 0.999986, mu) + 4.0 * pow(mu, 1200.0)) * (1.0 - cover * 0.9);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });

export function createStage(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = light.exposure;
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  // Only switches fog on; its colour and density come from air.ts.
  scene.fog = new THREE.Fog(0xffffff);
  const camera = new THREE.PerspectiveCamera(65, 1, 0.3, 9000);
  camera.rotation.order = 'YXZ';

  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), skyMaterial());
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  scene.add(sky);

  const sun = new SunLight(SUN_COLOR, light.sun);
  sun.position.copy(SUN);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.camera.far = light.shadowRange;
  sun.shadow.normalBias = 0.35;
  // Blue from above, and a little sunlit-meadow colour from below.
  const skyFill = new THREE.HemisphereLight(new THREE.Color(0.62, 0.8, 1), new THREE.Color(0.42, 0.42, 0.26), light.sky);
  // Sunlight thrown back by the ground, onto walls that face away from the sun.
  const bounce = new THREE.DirectionalLight(new THREE.Color(1, 0.86, 0.62), light.bounce);
  bounce.position.set(-SUN.x, 0, -SUN.z);
  scene.add(sun, skyFill, bounce);

  // World content hangs under root. Root shifts, so the camera stays near zero on an endless walk.
  const root = new THREE.Group();
  scene.add(root);
  const origin = { x: 0 };

  // One linear HDR picture, then contact shading, then tone mapping once.
  const hdr = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1, 1, THREE.FloatType),
  });
  const shaded = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
  const contact = new GTAOPass(scene, camera, 1, 1);
  // Reuse our depth; passing it to the constructor crashes in r186.
  contact.setGBuffer(hdr.depthTexture!);
  contact.updateGtaoMaterial({ radius: 2.5, distanceExponent: 1, thickness: 10, scale: 1.5, samples: 12 });
  // Far depth is too coarse for this and would grey the ridge and horizon.
  contact.gtaoMaterial.fragmentShader = swap(
    contact.gtaoMaterial.fragmentShader, 'gl_FragColor = FRAGMENT_OUTPUT;',
    'ao = mix(ao, 1.0, smoothstep(60.0, 200.0, -viewPos.z));\ngl_FragColor = FRAGMENT_OUTPUT;',
  );
  contact.blendIntensity = 0.5;
  const output = new OutputPass();
  output.renderToScreen = true;

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    for (const target of [hdr, shaded, contact]) target.setSize(size.x, size.y);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };
  window.addEventListener('resize', resize);
  resize();

  return {
    renderer, scene, camera, root, origin, sun, skyFill, bounce, contact,
    follow(eye: { x: number; y: number; z: number }): void {
      origin.x = Math.round(eye.x / ORIGIN_STEP) * ORIGIN_STEP;
      root.position.x = -origin.x;
      camera.position.set(eye.x - origin.x, eye.y, eye.z);
    },
    draw(): void {
      renderer.setRenderTarget(hdr);
      renderer.render(scene, camera);
      contact.render(renderer, shaded, hdr, 0, false);
      output.render(renderer, shaded, shaded, 0, false);
    },
  };
}
export type Stage = ReturnType<typeof createStage>;

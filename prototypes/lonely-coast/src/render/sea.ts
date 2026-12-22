import * as THREE from 'three';
import { CONFIG } from '../config.ts';
import type { World } from '../world/world.ts';
import { HAZE, SUN, raw } from './stage.ts';

const SAMPLES = 2048;
const SPACING = 5.5;

/**
 * Wave directions. x frequencies are whole cycles per 1000 m, so shifting the
 * origin by 1000 m leaves every ripple exactly where it was.
 */
const WAVES = Array.from({ length: 12 }, (_, i) => {
  const cycles = [17, -23, 41, -37, 73, 59, -97, 131, -149, 211, 307, -271][i]!;
  const across = [31, 47, 29, 71, 53, 97, 83, 113, 151, 127, 193, 337][i]!;
  const turn = (2 * Math.PI) / 1000;
  const k = Math.hypot(cycles, across) * turn;
  return { x: cycles * turn, z: across * turn, speed: Math.sqrt(9.8 * k), size: 0.055 };
});

const glsl = (n: number) => n.toFixed(7);

export function createSea(world: World, scene: THREE.Scene) {
  // Shore position along x, read by the shader to colour shallows and foam.
  const shoreData = new Float32Array(SAMPLES);
  const shore = new THREE.DataTexture(shoreData, SAMPLES, 1, THREE.RedFormat, THREE.FloatType);
  const uniforms = {
    shore: { value: shore },
    from: { value: 0 },
    eye: { value: new THREE.Vector3() },
    time: { value: 0 },
    haze: { value: raw(HAZE) },
    sun: { value: SUN },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 at;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.0);
        at = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `
      precision highp sampler2D;
      varying vec3 at;
      uniform sampler2D shore;
      uniform float from, time;
      uniform vec3 eye, haze, sun;
      float shoreAt(float x) {
        float p = clamp((x - from) / ${glsl(SPACING)}, 0.0, ${glsl(SAMPLES - 1.001)});
        int i = int(p);
        return mix(texelFetch(shore, ivec2(i, 0), 0).r, texelFetch(shore, ivec2(i + 1, 0), 0).r, fract(p));
      }
      void main() {
        vec3 toEye = eye - at;
        float dist = length(toEye);
        vec3 v = toEye / dist;
        float slopeX = 0.0, slopeZ = 0.0, w;
        ${WAVES.map(
          (q) => `w = cos(at.x * ${glsl(q.x)} + at.z * ${glsl(q.z)} + time * ${glsl(q.speed)})
            * ${glsl(q.size)} / (1.0 + dist * ${glsl(Math.hypot(q.x, q.z) * 0.006)});
          slopeX += w * ${glsl(q.x / Math.hypot(q.x, q.z))}; slopeZ += w * ${glsl(q.z / Math.hypot(q.x, q.z))};`,
        ).join('\n')}
        vec3 n = normalize(vec3(-slopeX, 1.0, -slopeZ));
        float out_ = at.z - shoreAt(at.x);
        float wobble = 6.0 * slopeX * 20.0;
        vec3 c = mix(vec3(0.27, 0.80, 0.78), vec3(0.05, 0.47, 0.66), smoothstep(2.0, 90.0, out_ + wobble));
        c = mix(c, vec3(0.04, 0.24, 0.50), smoothstep(70.0, 330.0, out_ + wobble));
        float fresnel = 0.03 + 0.75 * pow(1.0 - max(dot(v, n), 0.0), 5.0);
        c = mix(c, vec3(0.55, 0.75, 0.93), fresnel);
        c += 0.10 * (slopeX + slopeZ);
        float glint = pow(max(dot(reflect(-v, n), sun), 0.0), 220.0);
        float path = pow(max(dot(reflect(-v, vec3(0, 1, 0)), sun), 0.0), 14.0);
        c += vec3(1.0, 0.93, 0.76) * (glint * 0.9 + path * 0.22);
        float lap = 3.5 + 2.0 * sin(time * 0.7 + at.x * 0.0628318) + wobble * 0.35;
        c = mix(c, vec3(0.95, 0.98, 0.97), 0.75 * (1.0 - smoothstep(lap - 2.0, lap, out_)));
        float fog = exp(-pow(dist * ${glsl(CONFIG.view.fogDensity)}, 2.0));
        gl_FragColor = vec4(mix(haze, c, fog), 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(8900, 64).rotateX(-Math.PI / 2), material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  let sampledAt = Infinity;
  let sampledOrigin = Infinity;
  return {
    update(eye: THREE.Vector3, originX: number, time: number): void {
      mesh.position.set(eye.x, 0, eye.z);
      uniforms.eye.value.copy(eye);
      uniforms.time.value = time;
      const worldX = eye.x + originX;
      if (Math.abs(worldX - sampledAt) < 200 && sampledOrigin === originX) return;
      sampledAt = Math.round(worldX / SPACING) * SPACING;
      sampledOrigin = originX;
      const first = sampledAt - (SAMPLES / 2) * SPACING;
      for (let i = 0; i < SAMPLES; i++) shoreData[i] = world.shore(first + i * SPACING);
      uniforms.from.value = first - originX;
      shore.needsUpdate = true;
    },
  };
}

import * as THREE from 'three';
import type { World } from '../world/world.ts';
import { swap } from './air.ts';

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
  const uniforms = { shore: { value: shore }, from: { value: 0 }, time: { value: 0 } };
  // Starts from a built-in material, so sunlight, shadows and haze arrive as they do on land.
  const material = new THREE.MeshLambertMaterial();
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = swap(shader.vertexShader, '#include <common>', '#include <common>\nvarying vec3 at;');
    shader.vertexShader = swap(
      shader.vertexShader, '#include <fog_vertex>', '#include <fog_vertex>\nat = (modelMatrix * vec4(transformed, 1.0)).xyz;',
    );
    shader.fragmentShader = swap(
      shader.fragmentShader,
      'void main() {',
      `varying vec3 at;
      uniform highp sampler2D shore;
      uniform float from, time;
      float shoreAt(float x) {
        float p = clamp((x - from) / ${glsl(SPACING)}, 0.0, ${glsl(SAMPLES - 1.001)});
        int i = int(p);
        return mix(texelFetch(shore, ivec2(i, 0), 0).r, texelFetch(shore, ivec2(i + 1, 0), 0).r, fract(p));
      }
      vec3 seaLight(float lit) {
        vec3 toEye = cameraPosition - at;
        float dist = length(toEye);
        vec3 v = toEye / dist;
        float slopeX = 0.0, slopeZ = 0.0, lost = 0.0, w, keep;
        ${WAVES.map((q) => {
          const k = Math.hypot(q.x, q.z);
          // Ripples smaller than a pixel become roughness instead of stripes.
          return `keep = 1.0 / (1.0 + pow(dist * ${glsl(k * 0.0045)}, 2.0));
          w = cos(at.x * ${glsl(q.x)} + at.z * ${glsl(q.z)} + time * ${glsl(q.speed)}) * ${glsl(q.size)};
          slopeX += w * keep * ${glsl(q.x / k)}; slopeZ += w * keep * ${glsl(q.z / k)};
          lost += (1.0 - keep) * ${glsl(q.size * q.size * 0.5)};`;
        }).join('\n')}
        vec3 n = normalize(vec3(-slopeX, 1.0, -slopeZ));
        float away = at.z - shoreAt(at.x);
        float wobble = slopeX * 90.0;

        // Water body: sunlight and skylight scattered back up. Shallows show pale sand.
        vec3 body = mix(vec3(0.10, 0.42, 0.38), vec3(0.015, 0.16, 0.22), smoothstep(0.0, 80.0, away + wobble));
        body = mix(body, vec3(0.006, 0.045, 0.10), smoothstep(60.0, 320.0, away + wobble));
        vec3 sun = sunLights[0].color * lit;
        vec3 fill = hemisphereLights[0].skyColor;
        vec3 light = (sun * SUN_DIR.y + fill) * RECIPROCAL_PI;
        vec3 c = body * light;

        // Mirror of the same sky. Rough far water reflects higher sky, never the exact horizon.
        float facing = max(dot(v, n), 0.0);
        float fresnel = 0.02 + 0.98 * pow(1.0 - facing, 5.0) / (1.0 + 12.0 * sqrt(lost + 0.0004));
        vec3 r = reflect(-v, n);
        r.y = abs(r.y) + 1.5 * sqrt(lost);
        c = mix(c, skyLight(normalize(r)), fresnel);

        // Sun glitter, spread by the ripples that are too small to draw.
        vec3 mid = normalize(v + SUN_DIR);
        float a2 = 0.0016 + 2.0 * lost;
        float nh = max(dot(n, mid), 0.0);
        float d = nh * nh * (a2 - 1.0) + 1.0;
        float f = 0.02 + 0.98 * pow(1.0 - max(dot(v, mid), 0.0), 5.0);
        c += sun * f * a2 / (12.566 * d * d) / max(facing, 0.15);

        float lap = 3.5 + 2.0 * sin(time * 0.7 + at.x * 0.0628318) + wobble * 0.3;
        return mix(c, 0.85 * light, 0.8 * (1.0 - smoothstep(lap - 2.0, lap, away)));
      }
      void main() {`,
    );
    shader.fragmentShader = swap(
      shader.fragmentShader, '#include <opaque_fragment>', 'outgoingLight = seaLight(sunLit);\n#include <opaque_fragment>',
    );
  };
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(8900, 64).rotateX(-Math.PI / 2), material);
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  scene.add(mesh);

  let sampledAt = Infinity;
  let sampledOrigin = Infinity;
  return {
    update(eye: THREE.Vector3, originX: number, time: number): void {
      mesh.position.set(eye.x, 0, eye.z);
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

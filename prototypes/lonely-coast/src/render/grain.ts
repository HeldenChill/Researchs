import type * as THREE from 'three';
import { swap } from './air.ts';

/** Cut stone on walls and paving, 4 m by 2 m: a known size that shows how big the wall is. */
const BLOCKS = `{
  vec3 face = abs(cross(dFdx(grainAt), dFdy(grainAt)));
  bool floor_ = face.y > max(face.x, face.z);
  float along = !floor_ && face.x > face.z ? grainAt.z : grainAt.x;
  float across = floor_ ? grainAt.z : grainAt.y;
  float row = floor(across / 2.0);
  vec2 cell = vec2(along / 4.0 + 0.5 * mod(row, 2.0), across / 2.0);
  vec2 edge = 0.5 - abs(fract(cell) - 0.5);
  vec2 soft = vec2(length(vViewPosition) * 0.0006);
  float joint = 1.0 - min(smoothstep(0.012, 0.03 + soft.x, edge.x), smoothstep(0.024, 0.06 + soft.y, edge.y));
  float fade = (1.0 - smoothstep(150.0, 700.0, length(vViewPosition)));
  float tone = gh(vec3(mod(floor(cell.x), 250.0), row, 3.0)) - 0.5;
  diffuseColor.rgb *= 1.0 + fade * (0.16 * tone - 0.4 * joint);
}`;

/**
 * Adds stone and soil grain to a material, computed from position.
 * The noise repeats every 1000 m along x, matching how the origin shifts, so grain never slides.
 */
export function addGrain<T extends THREE.MeshStandardMaterial>(material: T, strength: number, blocks = false): T {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = swap(shader.vertexShader, '#include <common>', '#include <common>\nvarying vec3 grainAt;');
    shader.vertexShader = swap(
      shader.vertexShader, '#include <fog_vertex>', '#include <fog_vertex>\ngrainAt = (modelMatrix * vec4(transformed, 1.0)).xyz;',
    );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 grainAt;
        float gh(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
        float gn(vec3 p, float period) {
          vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          float a = mod(i.x, period), b = mod(i.x + 1.0, period);
          vec2 y = i.yz, o = vec2(1.0, 0.0);
          return mix(
            mix(mix(gh(vec3(a, y)), gh(vec3(b, y)), f.x), mix(gh(vec3(a, y + o)), gh(vec3(b, y + o)), f.x), f.y),
            mix(mix(gh(vec3(a, y + o.yx)), gh(vec3(b, y + o.yx)), f.x), mix(gh(vec3(a, y + 1.0)), gh(vec3(b, y + 1.0)), f.x), f.y), f.z);
        }
        float grain(float steep) {
          float d = length(vViewPosition);
          vec3 p = grainAt * vec3(1.0, 1.0 + steep * 1.5, 1.0);
          float v = 0.45 * gn(p * 0.05, 50.0) + 0.3 * gn(p * 0.2, 200.0);
          v += 0.25 * mix(gn(p, 1000.0), 0.5, smoothstep(60.0, 400.0, d));
          return v - 0.5;
        }`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        float steepness = 1.0 - smoothstep(0.6, 0.9, abs(dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz))));
        float grainValue = grain(steepness) * ${strength.toFixed(2)};
        diffuseColor.rgb *= 1.0 + grainValue * mix(0.45, 1.3, steepness);
        ${blocks ? BLOCKS : ''}
        {
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
          float det = dot(sx, r1);
          float lift = 2.0 * steepness * grainValue * (1.0 - smoothstep(30.0, 220.0, length(vViewPosition)));
          vec3 g = sign(det) * (dFdx(lift) * r1 + dFdy(lift) * r2);
          normal = normalize(abs(det) * normal - g);
        }`,
      );
  };
  // Three.js reuses a compiled shader when the patch function's text matches, so name each variant.
  material.customProgramCacheKey = () => `grain ${strength} ${blocks}`;
  return material;
}

import * as THREE from 'three';
import { CONFIG } from '../config.ts';

/** Direction to the sun. Sky, light, haze and sea all read this one value. */
export const SUN = new THREE.Vector3(...(CONFIG.light.toSun as [number, number, number])).normalize();

/** Warm sunlight, linear. */
export const SUN_COLOR = new THREE.Color(1, 0.88, 0.7);

/** Replace text that must exist, so a Three.js update cannot silently drop a patch. */
export function swap(source: string, find: string, put: string): string {
  if (!source.includes(find)) throw new Error(`Shader text not found: ${find}`);
  return source.replace(find, () => put);
}

const f = (n: number) => n.toFixed(6);
const { reach, wall, height } = CONFIG.air;

/** Linear light values, not screen colours. Tone mapping happens once, at the end of the frame. */
export const AIR_GLSL = `
const vec3 SUN_DIR = vec3(${f(SUN.x)}, ${f(SUN.y)}, ${f(SUN.z)});
const vec3 SUN_TINT = vec3(${f(SUN_COLOR.r)}, ${f(SUN_COLOR.g)}, ${f(SUN_COLOR.b)});

vec3 skyLight(vec3 d) {
  float up = max(d.y, 0.0);
  float mu = max(dot(d, SUN_DIR), 0.0);
  vec3 c = mix(vec3(0.62, 0.86, 1.10), vec3(0.055, 0.21, 0.68), 1.0 - exp(-up * 3.4));
  c *= 0.86 + 0.14 * dot(d, SUN_DIR);
  return c + SUN_TINT * (0.20 * pow(mu, 5.0) + 0.9 * pow(mu, 60.0));
}

/** Light arriving after crossing the air along ray, a world-space vector from the eye. */
vec3 throughAir(vec3 light, vec3 ray) {
  float dist = length(ray);
  vec3 dir = ray / max(dist, 0.001);
  // Average density along the ray for air that thins out with height.
  float a = max(cameraPosition.y, 0.0) / ${f(height)}, b = max(cameraPosition.y + ray.y, 0.0) / ${f(height)};
  float thin = abs(b - a) < 0.001 ? exp(-a) : (exp(-a) - exp(-b)) / (b - a);
  float amount = dist / ${f(reach)} * thin + pow(dist / ${f(wall)}, 4.0);
  // Red light is lost last, so far land turns blue before it fades.
  vec3 left = exp(-amount * vec3(0.82, 1.0, 1.28));
  return light * left + skyLight(normalize(vec3(dir.x, max(dir.y, 0.0), dir.z) + vec3(0.0, 0.0001, 0.0))) * (1.0 - left);
}`;

// Built-in materials take their fog from these shared chunks.
const chunk = THREE.ShaderChunk;
chunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vAir;\n#endif\n';
chunk.fog_vertex = '#ifdef USE_FOG\nvAir = mvPosition.xyz;\n#endif\n';
chunk.fog_pars_fragment = `#ifdef USE_FOG\nvarying vec3 vAir;\nfloat sunLit = 1.0;\n${AIR_GLSL}\n#endif\n`;
chunk.fog_fragment = '#ifdef USE_FOG\ngl_FragColor.rgb = throughAir(gl_FragColor.rgb, (vec4(vAir, 0.0) * viewMatrix).xyz);\n#endif\n';

// Keep the sun's shadow value, for light through leaves and glitter on the sea.
const shadow = '( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;';
chunk.lights_fragment_begin = swap(
  chunk.lights_fragment_begin,
  `directLight.color *= ${shadow}`,
  `sunLit = receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;\n\t\tdirectLight.color *= sunLit;`,
);

// With multisampling, a sliver seen edge-on is shaded outside its triangle, where colour runs below zero.
chunk.color_pars_vertex = swap(chunk.color_pars_vertex, 'varying vec4 vColor', 'centroid varying vec4 vColor');
chunk.color_pars_fragment = swap(chunk.color_pars_fragment, 'varying vec4 vColor', 'centroid varying vec4 vColor');

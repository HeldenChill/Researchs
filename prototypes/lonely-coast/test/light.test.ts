import * as THREE from 'three';
import { expect, test } from 'vitest';
import { CONFIG } from '../src/config.ts';
import { SUN, swap } from '../src/render/air.ts';

const { light, bridge } = CONFIG;

test('sun stands over the land, above the ridge, and lights the bridge face seen from the meadow', () => {
  expect(SUN.length()).toBeCloseTo(1, 6);
  expect(SUN.z).toBeLessThan(-0.4);
  expect((Math.asin(SUN.y) * 180) / Math.PI).toBeGreaterThan(30);
});

test('sun outweighs sky light at least five to one', () => {
  expect(light.sun / light.sky).toBeGreaterThanOrEqual(5);
  expect(light.bounce).toBeLessThan(light.sky);
});

test('shadows reach across a bridge', () => {
  expect(light.shadowRange).toBeGreaterThanOrEqual(bridge.maxLength * 0.8);
});

test('every lit material uses the shared air and reports sunlight', () => {
  expect(THREE.ShaderChunk.fog_fragment).toContain('throughAir');
  expect(THREE.ShaderChunk.fog_pars_fragment).toContain('vec3 skyLight(');
  expect(THREE.ShaderChunk.lights_fragment_begin).toContain('sunLit =');
});

test('a shader patch that finds nothing fails loudly', () => {
  expect(swap('a b c', 'b', 'x')).toBe('a x c');
  expect(() => swap('a b c', 'z', 'x')).toThrow(/z/);
});

test('vertex colour is sampled inside the triangle, so thin edges do not turn black', () => {
  expect(THREE.ShaderChunk.color_pars_vertex).toContain('centroid varying vec4 vColor');
  expect(THREE.ShaderChunk.color_pars_fragment).toContain('centroid varying vec4 vColor');
});

export interface Options {
  seed: number;
  x?: number;
  z?: number;
  yaw?: number;
  pitch?: number;
}

/** URL options; anything that is not a finite number is ignored. */
export function parseOptions(query: string): Options {
  const params = new URLSearchParams(query);
  const read = (key: string): number | undefined => {
    const raw = params.get(key);
    if (raw === null || raw.trim() === '') return undefined;
    const n = Number(raw);
    return Number.isFinite(n) ? n : undefined;
  };
  const options: Options = { seed: Math.trunc(read('seed') ?? 1) };
  for (const key of ['x', 'z', 'yaw', 'pitch'] as const) {
    const n = read(key);
    if (n !== undefined) options[key] = n;
  }
  return options;
}

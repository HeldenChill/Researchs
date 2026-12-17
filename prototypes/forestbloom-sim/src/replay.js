// Text replay of a season's chain: one line per fire, one indented line per fizzled (broken) link.
export function formatChain(state, season) {
  const out = [];
  for (const e of state.chainLog.filter((x) => x.season === season)) {
    out.push(`w${e.wave} ${e.name}#${e.listenerId} on ${e.event} -> ${e.targets.join(' ') || '-'} +${e.gained}`);
    for (const f of e.fizzled) out.push(`  x ${f}`);
  }
  return out;
}

# Independent check of games.jsonl: no shared code with the runner. Run: python verify.py
import json, itertools, math, statistics as st
R = [json.loads(l) for l in open('games.jsonl')]
want = {(s, b, d, r, m) for b, n in (('farmer', 30), ('plan8', 12)) for s in range(1301, 1301 + n) for d in (.5, .75) for r in ('cross', 'square') for m in ('idle', 'pull', 'push')}
have = [(r['seed'], r['bot'], r['delta'], r['reach'], r['mode']) for r in R]
print('rows', len(R), 'planned', len(want), 'missing', len(want - set(have)), 'extra', len(set(have) - want), 'duplicates', len(have) - len(set(have)))
print('non-finite', sum(not math.isfinite(r['V']) or r['nonFinite'] > 0 for r in R))
for k in ('residP', 'residMc'): print(k, 'max abs', max(abs(r[k]) for r in R), 'above 1e-6:', sum(abs(r[k]) > 1e-6 for r in R))
print('recomputed P ledger max', max(abs(r['initial'] + r['deposited'] + r['deathDeposited'] - r['converted'] - r['unused']) for r in R))
print('wrong length', sum(r['seasons'] != (80 if r['bot'] == 'farmer' else 40) for r in R))
land = {}
for r in R: land.setdefault(r['seed'], set()).add(r['land'])
print('seeds', len(land), 'seeds with more than one starting map', sum(len(v) > 1 for v in land.values()))
print('idle games that moved P', sum(r['mode'] == 'idle' and r['transferred'] != 0 for r in R))
for b, n in (('farmer', 30), ('plan8', 12)):
    for k in ('hands', 'boards'):
        g = {}
        for r in R:
            if r['bot'] == b: g.setdefault(r['seed'], set()).add(r[k])
        same = {}
        for r in R:
            if r['bot'] == b: same.setdefault((r['seed'], r['delta'], r['reach']), set()).add(r[k])
        print(b, k, 'seeds with one history in all 12 settings', sum(len(v) == 1 for v in g.values()), '/', n, '; seed-settings where all three modes match', sum(len(v) == 1 for v in same.values()), '/', len(same))
ix = {h: r for h, r in zip(have, R)}
for b, n in (('farmer', 30), ('plan8', 12)):
    for d, r, (x, y) in itertools.product((.5, .75), ('cross', 'square'), (('pull', 'idle'), ('push', 'idle'), ('push', 'pull'))):
        P = [(ix[(s, b, d, r, x)], ix[(s, b, d, r, y)]) for s in range(1301, 1301 + n)]
        print(b, d, r, x, y, 'V%', round(100 * st.median(p['V'] / q['V'] - 1 for p, q in P), 1), 'P', round(st.median(p['converted'] - q['converted'] for p, q in P), 1), 'wins', sum(p['V'] > q['V'] + 1e-9 for p, q in P), 'losses', sum(p['V'] < q['V'] - 1e-9 for p, q in P))

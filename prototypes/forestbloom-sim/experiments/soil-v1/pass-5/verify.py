# Independent check of pass 5 data. No shared code with the simulator. Run: python verify.py > verify.txt
import json, math, os, statistics as st
from collections import Counter, defaultdict
L = lambda f: [json.loads(x) for x in open(f + '.jsonl')]
bad = 0
def ok(name, cond, extra=''):
    global bad; bad += not cond; print('OK  ' if cond else 'FAIL', name, extra)
# 1. A second model of the two fixed-board experiments, written from the rules.
DIRS = [(0, -1), (1, 0), (0, 1), (-1, 0)]
def shares(mode, p, cover, occ, stock, budget):
    b = min(budget, stock)
    if mode in ('score', 'idle'): return [0] * 4
    w = {'equal': [1] * 4, 'living': occ, 'covered': [int(c > 0) for c in cover], 'capacity': cover, 'low': [1 / (1 + x) for x in p]}[mode]
    return [b * x / sum(w) if sum(w) else 0 for x in w]
def board(mode, base, conv, p, stock, budget, delta, T, plant={}, marks=None):
    base, conv, p, mc, V, out = base[:], conv[:], p[:], [0] * 4, 0, {}
    for t in range(T):
        for i, b in plant.get(t, []): base[i], conv[i] = b, 2
        used = mc[:]
        V += sum(b * (1 + m) for b, m in zip(base, mc) if b) + (10 if mode == 'score' else 0)
        s = shares(mode, p, conv, [int(b > 0) for b in base], stock, budget); stock -= sum(s); p = [a + b for a, b in zip(p, s)]
        for i in range(4):
            c = min(p[i], conv[i]); p[i] -= c; mc[i] += .25 * c - (min(delta, used[i]) if base[i] else 0)
        out[t + 1] = V
    return out
n = 0; worst = 0
for r in L('neighbors'):
    if r['mode'] in ('single', 'highest', 'lottery'): continue
    base, conv, p = [0] * 4, [0] * 4, [0] * 4
    for i in range(r['n']):
        k = i * 2 if r['n'] == 2 else i; strong = i == 0 and r['pattern'] != 'even'
        base[k] = 40 if strong else 20; conv[k] = (4 if strong else 1) if r['pattern'] == 'uneven' else 2
        if strong and r['pattern'] == 'stocked': p[k] = 8
    worst = max(worst, abs(board(r['mode'], base, conv, p, 24, r['budget'], r['delta'], 12)[12] - r['V'])); n += 1
ok('second model matches neighbour boards', worst < 1e-6, f'{n} rows, worst {worst:.1e}')
n = 0; worst = 0
for r in L('later'):
    plant = {r['delay'] + j: [(j + 1, r['base'])] for j in range(3)}
    worst = max(worst, abs(board(r['mode'], [20, 0, 0, 0], [2, 0, 0, 0], [0] * 4, 24, 4, r['delta'], 24, plant)[r['H']] - r['V'])); n += 1
ok('second model matches planting-later boards', worst < 1e-6, f'{n} rows, worst {worst:.1e}')
# 2. Saved full games: coverage, conservation, matched histories, and the headline table again.
G = L('games') + L('living'); key = lambda r: (r['seed'], r['bot'], r['delta'], r['reach'], r['mode'], r['repeat'])
ok('2028 saved games, no duplicates', len(G) == 2028 == len({key(r) for r in G}))
ok('ledgers', max(max(abs(r['residP']), abs(r['residMc']), abs(r['supply'] - r['unused'] - r['converted'])) for r in G) < 1e-6)
h = defaultdict(set); [h[r['seed']].add(r['boards'] + r['hands']) for r in G if r['bot'] == 'farmer']; ok('farmer histories identical in all settings', all(len(v) == 1 for v in h.values()), f'{len(h)} seeds')
ix = {key(r): r for r in G}; text = open('results.md', encoding='utf8').read(); miss = 0; n = 0
for (bot, d, reach, m) in sorted({(r['bot'], r['delta'], r['reach'], r['mode']) for r in G}):
    S = sorted({r['seed'] for r in G if r['bot'] == bot}); g = [ix[(s, bot, d, reach, m, 0)]['V'] / ix[(s, bot, d, reach, 'idle', 0)]['V'] - 1 for s in S]
    w = '/'.join(str(x) for x in (sum(v > 1e-9 for v in g), sum(abs(v) <= 1e-9 for v in g), sum(v < -1e-9 for v in g)))
    line = [l for l in text.splitlines() if l.startswith(f'| {bot} | {d} | {reach} | {m} |')]; n += 1; miss += not (line and w in line[0])
ok('win, tie and loss counts in results.md recomputed', miss == 0, f'{n} rows')
# 3. New data.
for f, want in (('farmer', 4840), ('planner', 216)):
    if not os.path.exists(f + '.jsonl'): print('skip', f); continue
    R = L(f); k = {(r['seed'], r['arm'], r['reach'], r['amount'], r['converters'], r['repeat']) for r in R}
    ok(f + ' rows', len(R) == want == len(k)); ok(f + ' ledgers', max(max(abs(r['residP']), abs(r['residMc'])) for r in R) < 1e-6); ok(f + ' idle moves nothing', all(r['moved'] == 0 for r in R if r['arm'] == 'idle'))
    if f == 'farmer':
        h = defaultdict(set); [h[(r['seed'], r['converters'])].add(r['boards'] + r['hands']) for r in R]; ok('farmer histories identical in every arm', all(len(v) == 1 for v in h.values()))
        old = {r['seed'] for r in G}; ok('new seeds are fresh', not old & {r['seed'] for r in R})
if os.path.exists('plan-game.jsonl'):
    R = L('plan-game'); ok('plan-game rows unique', len(R) == len({(r['kind'], r['seed'], r['delta'], r['H'], r['letters'], r['arm'], r['amount']) for r in R}), len(R))
    ok('every plan has six plantings on six cells', all(len(r['plan']) == 6 == len({(p[1], p[2]) for p in r['plan']}) for r in R))
    # A wider deck can never be worse than a narrower one. A failure means the search missed a plan.
    B = {(r['kind'], r['seed'], r['delta'], r['H'], r['letters'], r['arm'], r['amount']): r['V'] for r in R}; gaps = [(B[k[:4] + ('RK', None, 0)] - v) / v for k, v in B.items() if k[4] in ('RKM', 'RKD')]
    ok('wider decks never lose to narrower decks', max(gaps) < 1e-9, f'{sum(g > 1e-9 for g in gaps)} of {len(gaps)}, worst {max(gaps):.2%}')
if os.path.exists('limited.jsonl'):
    R = L('limited'); k = lambda r: (r['rich'], r['strong'], r['seed'], r['letters'], r['arm']); B = {k(r): r['V'] for r in R}; ok('limited rows unique', len(R) == 576 == len(B))
    ok('limited plans: six cells, at most two strong scorers', all(len({(p[1], p[2]) for p in r['plan']}) == 6 and sum(p[0] == 'R' for p in r['plan']) <= 2 for r in R))
    gaps = [(B[q[:3] + (n, None)] - v) / v for q, v in B.items() for n in (('RW', 'RWK') if q[3] in ('RWKM', 'RWKD') else ('RW',) if q[3] == 'RWK' else ())]; ok('limited: wider decks never lose to narrower decks', max(gaps) < 1e-9, f'{sum(g > 1e-9 for g in gaps)} of {len(gaps)}, worst {max(gaps):.2%}')
    for rich in (8, 24, 48):
        g = [B[q[:4] + ('occupied:equal',)] / v - 1 for q, v in B.items() if q[0] == rich and q[4] == 'all:equal']; print('     occupied over all cells, Potential up to', rich, 'wins', sum(x > 1e-9 for x in g), 'losses', sum(x < -1e-9 for x in g), 'of', len(g))
if os.path.exists('decide.jsonl'): R = L('decide'); ok('decide rows', len(R) == 60 * 8 * 2, len(R))
print('failures', bad)

# Soil v1 pass 4 · When does moving Potential help?

**Recommendation: do not adopt the current pull or a plain push.** Neither direction knows where a converter can reach. Pulling lowered the farmer's conversion in 59 of 60 comparisons with the same card switched off, and tied in the other. Pushing was close to no movement.

Movement helped when it put Potential on a cell that a converter reached and a strong tree later fired from. That happened by accident here, not by rule.

## Results

Median change within each seed. W/T/L counts seeds higher, equal or lower. [Full tables, ranges and every seed](results.md).

| Bot | δ | Converter | Pull vs idle: P converted | Vitality | W/T/L | Push vs idle: P converted | Vitality | W/T/L |
|---|---|---|---:|---:|---|---:|---:|---|
| Farmer | 0.5 | cross | −20.8 | −0.6% | 3/7/20 | −3.8 | 0% | 15/7/8 |
| Farmer | 0.5 | square | −32.8 | −2.3% | 1/4/25 | −6.0 | 0% | 14/8/8 |
| Farmer | 0.75 | cross | −20.8 | −0.5% | 3/7/20 | −3.8 | 0% | 15/7/8 |
| Farmer | 0.75 | square | −32.8 | −2.1% | 1/4/25 | −6.0 | 0% | 14/8/8 |
| Planner | 0.5 | cross | −5.8 | −0.3% | 5/1/6 | +7.9 | −1.4% | 4/1/7 |
| Planner | 0.5 | square | −1.7 | −10.2% | 2/1/9 | −0.2 | −3.4% | 3/1/8 |
| Planner | 0.75 | cross | −8.8 | +2.2% | 6/2/4 | +13.6 | +0.8% | 7/2/3 |
| Planner | 0.75 | square | −29.9 | +4.7% | 6/0/6 | −0.9 | +2.7% | 7/1/4 |

- **Push against pull, farmer:** push converted more in 59 of 60 comparisons, with median Vitality 0.5% to 2.2% higher. Most of that is push doing less harm.
- **Mc spent** fell with pull for the farmer (median −1.3 to −2.1) and barely changed with push.
- **Unused P on untargeted cells** fell slightly with pull (median −7.3 to −7.8), although total conversion fell too. Less stranded stock on that measure did not mean more use.
- **The planner gives no clear answer.** Its range against idle runs from −89% to +189%, and only 1 to 3 of 12 boards match idle. Its changes mix the movement with different placements.

The same seeds recur in every setting. Farmer conversion does not depend on δ, so its counts use 60 comparisons: 30 boards at two reaches. They are not independent games.

## Why pull loses

Farmer totals, 30 seeds, δ 0.75, cross converter ([table](mechanism.md)). Hands and boards are identical in every mode, so only the soil differs.

| | Net P shifted between cells | Conversion on cells that gained | Conversion on cells that lost |
|---|---:|---:|---:|
| Pull | 5,544 | +194 | −982 |
| Push | 1,754 | +203 | −330 |

- **Diverted stock.** Pull empties up to four cells into one. The cells it drains lose five times more conversion than the mover's own cell gains.
- **Converter capacity.** A converter takes 1 P per cell per season, so a pile on one cell converts no faster than 1 P does. Under pull, conversion requests finding no stock rose from 33% to 41%.
- **Missed reach.** A median 54% of P pulled went between cells that no converter aimed at then or later.
- **Cell order biases push.** It fills targets in fixed order: 52% of pushed P went north and 10% went south. Pull is even, at 23% to 28% each way.
- **Repeated handling is small.** Farmer movement was about 1.2 times the net shift under pull. Movement totals still overstate delivery.

## Two traced games

Farmer, δ 0.75, cross converter, each against its idle twin. Every fire matches one to one ([traces](traces.jsonl)).

**Helpful: push, seed 1316, +5.7% Vitality.** In seasons 31 and 32 a mover at (9,1) pushed 4 P to (9,2), inside a converter's reach. The converter kept working there through season 40 instead of 36 and made 1 more Mult. A Yew then fired from that cell. In season 49 it used 3.50 Mult instead of 2.50 and scored 473 instead of 338. Fires from that cell account for about 92% of the gain.

**Harmful: pull, seed 1327, −17.6% Vitality.** Movers at (10,6) and (9,5) drained 13.4 P from (9,6), where a converter was working. That cell converted 9.0 P instead of 22.4. A Yew there later scored 282 instead of 666 on its first fire. The 9 P taken to (9,5) never converted, and that cell ended the game with 51 P unused.

These are the largest gain and loss in that one group, not typical games.

## Direction checks

[Tests](transport.test.mjs) were written first. With an unchanged mover, all four direction tests failed ([output](red-run.txt)). They now confirm the brief's balances:

- Stock on the converter: pull leaves 1 P and 0.25 Mc on the mover. Idle leaves the same balance on the converter.
- Stock on the mover: push sends both units north, leaving 1 P and 0.25 Mc there.
- Converter moved south: push still sends both units north, out of reach, and nothing converts.

## Verification

- 504 of 504 planned games, no missing, duplicate or extra rows, checked by a [separate Python script](verify.py) ([output](verify.txt)).
- No non-finite scores. Largest ledger residual 9.1e-13. Idle moved 0 P in all 168 idle games.
- One starting map per seed across all settings. Farmer hands and boards match in all 12 settings for all 30 seeds.
- Pull reproduces the saved pass 3 rows for farmer seed 1201 at both reaches, on ten fields including V, hands and boards.
- Every game had a mover on the board. Every pull and push game had at least one positive transfer. Requests that found nothing and disabled idle requests are counted separately in the tables.
- Experiment tests: 10 of 10. Full suite: 187 of 187. That is the 177 baseline plus these 10, because the test runner also finds this folder.
- No files outside `pass-4/` changed. Nothing was committed.

## Limits

- The farmer ignores soil, so its result shows what movement does by default, not what a careful player could do with it.
- Movement was tested at one strength, one mover reach and legacy 4. Bred trees can inherit the changed step.
- "Aimed then or later" groups neighbouring log entries of the same season and wave, so a few transfers may be put in the wrong class. The conversion and score figures do not depend on it.
- No optimal direction is claimed, and nothing here shows what players would understand or enjoy.

## One decision for the owner

**Should a mover choose where it delivers, sending Potential to a cell a converter can reach?** I recommend approving that as the next experiment, with idle kept as the control. The traced gain came from exactly that case, and the losses came from ignoring it.

## Reproduce

From this directory with Node 24.2 or later and Python 3. [MANIFEST.json](MANIFEST.json) records the revision, parameters and hashes of inputs and outputs. `run.mjs` refuses to overwrite `games.jsonl` without `--force`.

```sh
node --test transport.test.mjs
node run.mjs
node summarize.mjs
python verify.py > verify.txt
node trace.mjs
node mechanism.mjs > mechanism.md
node manifest.mjs
```

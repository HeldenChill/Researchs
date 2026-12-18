# bash fig-value/queue.sh : resumable, 11 workers. Historical contexts.
export ENGINE=guardtrace
{ for r in A B D; do echo "$r 1-30 5 0 verify-explore-$r fig-crn-explore-$r"; echo "$r 451-480 5 0 verify-confirm-$r fig-crn-confirm-$r"; done
  for r in D B A; do for s in 1-10 11-20 21-30 451-460 461-470 471-480; do echo "$r $s 20 2000000000 hist-$r-$s"; done; done; } |
if [ -n "$HIDDEN" ]; then grep -v verify | sed 's/hist-/hidden-/'; else cat; fi |
xargs -P 11 -L 1 sh -c 'node --max-old-space-size=3000 fig-value/collect.mjs "$@" 2> results/fig-value/$5.log' _

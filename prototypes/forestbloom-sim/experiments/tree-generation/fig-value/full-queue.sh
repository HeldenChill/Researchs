export ENGINE=guardtrace
for s in 1101-1120 1121-1140 1141-1160 1161-1180; do for r in D B A; do echo "$r $s full-$r-$s"; done; done | xargs -P 11 -L 1 sh -c 'node --max-old-space-size=3000 fig-value/fullgame.mjs "$@" 2> results/fig-value/$3.log' _

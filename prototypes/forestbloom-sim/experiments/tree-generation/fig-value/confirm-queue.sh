export ENGINE=guardtrace
W=3000000000
for mode in hidden fixed matched; do
  unset HIDDEN MATCHED; [ $mode != fixed ] && export HIDDEN=1; [ $mode = matched ] && export MATCHED=1
  if [ $mode = matched ]; then S="1001-1010 1011-1020 1021-1030"; else S="1001-1010 1011-1020 1021-1030 1031-1040 1041-1050 1051-1060 1061-1070 1071-1080"; fi
  for s in $S; do for r in D B A; do echo "$r $s 20 $W fresh-$mode-$r-$s"; done; done |
    xargs -P 11 -L 1 sh -c 'node --max-old-space-size=3000 fig-value/collect.mjs "$@" 2> results/fig-value/$5.log' _
done

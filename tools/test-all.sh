#!/usr/bin/env bash
# Run every test suite in parallel and print ONLY a one-line result per suite (+ failures).
# Usage: tools/test-all.sh            (all)      tools/test-all.sh beta_smoke negotiation_smoke   (some)
# Full logs stay in /tmp/kink-test-<suite>.log — open one only if it failed.
cd "$(dirname "$0")/.." || exit 1
SUITES=("$@")
[ ${#SUITES[@]} -eq 0 ] && SUITES=(smoke beta_smoke beta_views_smoke archetypes_smoke hardening_smoke demo_views_smoke negotiation_smoke toolkit_smoke journeys_smoke trust_smoke home_smoke)
fail=0
for f in js/*.js js/*/*.js js/*/*/*.js; do node --check "$f" 2>/dev/null || { echo "SYNTAX  $f"; fail=1; }; done
node --test tests/*.test.mjs > /tmp/kink-test-unit.log 2>&1 || fail=1
echo "unit    $(grep -E '^# (pass|fail)' /tmp/kink-test-unit.log | tr '\n' ' ')"
grep -E '^not ok' /tmp/kink-test-unit.log | head -5
node tools/gen-questionnaires.mjs > /dev/null && git diff --quiet docs/questionnaires || echo "DOCS    docs/questionnaires changed (regenerated) — commit them"
node tools/stamp.mjs && { git diff --quiet index.html || echo "STAMP   index.html changed (versions restamped) — commit it"; }
tools/build-css.sh > /dev/null && { git diff --quiet css/tailwind.css || echo "CSS     css/tailwind.css rebuilt (new classes) — commit it"; }
i=0
for s in "${SUITES[@]}"; do
  i=$((i+1)); KINK_PORT=$((8850+i)) timeout 400 python3 "tests/$s.py" > "/tmp/kink-test-$s.log" 2>&1 &
done
wait
for s in "${SUITES[@]}"; do
  log="/tmp/kink-test-$s.log"
  last=$(grep -E 'RESULT|passed' "$log" | tail -1)
  # The suite's own RESULT line decides; a Traceback only counts if the suite never printed one
  # (server threads sometimes log a harmless BrokenPipe after the run).
  if grep -qE '^(FAIL|ERROR)|\[FAIL\]|RESULT: FAIL' "$log" || [ -z "$last" ] || ! echo "$last" | grep -qE 'OK|, 0 page errors'; then
    fail=1; echo "FAIL    $s: ${last:-crashed}"; grep -E '^(FAIL|ERROR)|\[FAIL\]|Error' "$log" | head -5
  else
    echo "ok      $s: $last"
  fi
done
exit $fail

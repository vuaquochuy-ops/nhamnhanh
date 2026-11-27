# Blitz practice suggestion policy V1

Approved by Huy on 26 October 2026 after reviewing the finite-domain assessment table and continuous T/max(A,T) proposal. Policy ID: `blitz-balanced-selection-v1`. This selects practice suggestions from game evidence; it does not change the in-game speed bar, scoring or the practice exam pass contract. Approval of the policy is separate from deployment; production feature gates remain closed in this implementation.

Implementation: `server/trainingBlitz.ts`. Keep the selector's existing compatible five-play window, canonical newest-observation deduplication, exact post-training cutoffs and owner/exclusion rules. Correctness can remain usable when timing is unusable; unknown timing is never treated as fast or slow. Do not include wrong/skipped answers as correct speed evidence.

- A = two-sided Wilson 90% lower bound on wrong + voluntarily skipped answers / usable correctness observations. A=0 when there are no errors.
- For each correctly answered question with valid timing, r = answerMs / its budgetMs under the matching rules. d = clamp((r - .6) / .4, 0, 1).
- T = integral from u=0 to 1 of W90(number of d>u, number of timed correct answers) du. Compute exactly across observed d levels; zero-delay correct answers remain in the denominator. No timing means no speed need.
- P = max(A,T). Only P >= .05 is eligible to compete. At most two distinct forms, no forced quota or filler. The greater signal supplies the reason/routing evidence; A wins an exact A/T tie. Keep existing deterministic ranking tie-breaks.
- Learning-entry credits are separate from evidence that created the need. A speed need can still open a learning stage if required content has not been demonstrated; route its method from its winning speed evidence, not unrelated error history.

The approved threshold .05 is a priority score, not a 5% raw error rate or probability of weakness. T is a product priority index using Wilson adjustments at delay levels, not a 90% confidence bound on time. Taking max expresses the product choice that repeated slowness may outrank rare errors; it does not statistically prove equivalent educational effect.

Examples: two errors in ten with the remaining correct answers fast yield A≈.068558. Ten correct answers each at 80% of their bars yield T≈.393529; at 61% T≈.019676. The 80% case ranks ahead of the error case, and 61% alone remains below the .05 gate. Exact 60% has d=0 but still fails the separate strict <60% speed target.

Version marker: suggestions include `selectionPolicyVersion`; do not change numeric coefficients/thresholds silently. No backfill or regrading of past practice completions is introduced by naming this previously implemented formula. Test: `test:training-library-policy`, existing `test:training-blitz`, `test:training-library-evidence` and operation goal regressions.

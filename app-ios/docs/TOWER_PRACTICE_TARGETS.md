# Tower practice target selection

Staging policy `tower-target-selection-v1.1`, approved 24 October 2026. Source spec lives in the Nhẩm Nhanh hub at docs/product/tower-target-selection-spec.md.

`server/trainingTower.ts` selects at most two distinct authored operation items from verified zen/t4 evidence. Use up to five valid runs ordered by ticket start, excluding test/unranked/local imports and explicit evidence exclusions. A partial replayed run can contribute. Never infer a ticket start from upload time.

Group by rules, frozen Tower content, profile, source/task/authored method, question budget, and ordinary/prepare/boss role. Methods within one profile (such as 20/25/75%) stay separate. Keep the latest independent canonical fact within each scope. Missing timing preserves accuracy evidence; a known interrupted timeout is excluded. An assisted occurrence cannot revive an older error.

Rank error scopes with Wilson90 lower bound A >= .05 first. Fill remaining slots from other items with speedNeed T >= .05. T uses correct, explicitly timed answers and d=max(0,1-B/ms), including zeros. B is resolved through the existing operation full-question allocation, never Tower's timer or a substep. Keep all values unrounded for gates/ranking.

The selector returns suggestions plus scope evidence, coverage, unavailable content, and the policy/window. Inverse division prompts resolve against the actual X4 missing-factor domain; unsupported inverse questions remain unavailable instead of opening division practice.

Library integration preserves generator provenance in `operationSourceSkill` and carries the resolved training skill separately in `operationTargetSkill` (`TowerNeed.targetSkill`). For example, D4-generated inverse evidence keeps source D4 while its target is X4. The library resolves and saves one target containing source, training skill, course, method, and Tower scope. Routing and post-training evidence cutoffs use the target course, not the generator source. A missing-factor prompt cannot fall back to a division course, including when only one source candidate exists.

Legacy division-course cutoffs from inverse evidence do not cover X4. An already open legacy inverse session may finish its actual division course and retain that earned completion, but cannot write a new inverse-goal cutoff from the mismatched context. Direct division sessions, existing valid completions, and other modes/scopes keep their boundaries. This changes internal target identity only; UI, lesson content, question generation, timings, thresholds, and practice flow stay unchanged.

A guided goal stores its exact Tower scope. Only a final integrated pass closes that scope for the same operation content and method. A different profile, budget, role, or method remains eligible. New runs starting after completion can reopen the scope. Free practice has no claimed Tower profile coverage and does not silently close other goals.

The existing 20-question / 18-qualified rule, operation lessons, benchmarks, retry, and progress are unchanged. Sessions return to zen after guided completion. Server replay validates outcomes, while optional interruption flags are first-accepted transport metadata; retries cannot rewrite accepted flags. No gameplay/scoring or production/native deployment changes.

Tests: traininglibrarytargettest.ts (real selector/library API journeys, exact cutoffs, legacy sessions), trainingtowertest.ts, trainingtowernettest.ts, existing operation/goal/flow/Blitz/Tower regressions. scripts/training/live-tower.mjs is restricted to the authorized staging origin and creates a fresh synthetic guest. It never uses shared fixture accounts.

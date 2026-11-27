# Continuous paths and the staging player experience

Huy clarified on 23 October 2026 that staging is for experiencing the ordinary
player flow, with a profile selector to simulate histories. Free practice uses
the same authored path structure; its entry difference is that the player
chooses a step, without personal-history credit, M or probes. Choosing a higher
step never completes earlier steps.

The fixture switcher is compact by default. Expected-result comparisons and
reset tools live behind “Công cụ kiểm thử”; exact evidence remains available
on each recommendation and in the history viewer. The recommendation action
starts the guided path directly; it never opens the free goal/step selector.

The shipped UI sends flowVersion 2. New path sessions freeze stage metadata,
entry, batch recipe and target. Each step has a stage_ready preparation state
before presentation/timing. The same session moves forward on completion;
free practice continues through the ordered authored steps from the selected
entry, without repeatedly returning to the catalog. During play the current
position and full path remain inspectable. Guided paths retain the existing
branch/log/probe rules, including pending entry decisions for future branches.
Correct-but-slow goals still enter speed directly, with locked M→T milestones.
No extra foundational or mixed checkpoint is invented for forms lacking one.

Protocol compatibility is explicit: clients without flowVersion retain the
old isolated-stage behavior. An old persisted session gains path metadata on
new-client interaction without discarding its question, credits, locked batch
size or target. Already-started legacy batches are not shortened. A failed
confirmation can retry that checkpoint inside the same path; prior learning
and completions remain. The 24-hour scarcity case for roots is unchanged.

“Bắt đầu lại trải nghiệm hồ sơ này” clears only the selected fixture's practice
owner state, requests and practice results. It keeps frozen source history,
expected comparisons, rank/mastery and every other fixture. Before clearing,
it stores a private staging DB snapshot in training_fixture_resets. This is
never returned to clients. Recovery can restore that snapshot locally if
needed. A per-fixture generation blocks old pending commands after reset,
including idempotent responses from the old generation. Account deletion
removes generations and reset backups too. Nothing resets production data.

Validation: trainingflowtest covers all 49 entry choices / 88 transitions,
wrong/help/resume behavior, incomplete prior stages and failed mixed retry.
trainingfixturetest covers authenticated HTTP reset, preserved evidence,
stale generation rejection and deletion cleanup. A private local copy of the
frozen 12-case pack verifies its 17 guided paths without changing the shared
staging account. These checks do not substitute for browser/device visual QA.

## UI/journey correction after the 16:33 review (23 October)

The timeline now renders each authored stage, not one representative per branch.
Branch metadata still controls guided entry; it does not hide A/B or the six P2
learning stages. Stage names and examples are both shown. Desktop keeps the
timeline beside preparation; mobile exposes the complete timeline from an
explicit expandable control so the preparation action remains near its content.
Play has a separate “Xem lộ trình” control; results summarize completed/skipped
steps without granting credit to stages before a free entry.

Stage preparation prioritizes independent practice. Worked examples and the
guided worksheet are optional; opening a worked example is the only action that
requests its solution/exposure. A preview matching an already-reserved current
or saved question marks it assisted. Starting that accuracy stage replaces the
reserved assisted question, rather than certifying a revealed answer.

The explicit `finish_lesson` action leaves an assisted teaching record and moves
to a fresh question of the same unfinished type without credit. It is not valid
for probes, foundation fallback, fixed batches or speed. Ordinary `close_help`
continues to preserve the same assisted question. Reload/pause/retry protocols
are unchanged.

For a **new** flowVersion2 guided goal already selected for both accuracy and
speed, the compatible benchmark ID and M→T milestones are frozen in `speedGoal`.
After the authored learning/confirmation succeeds, the same session continues to
speed preparation. Failed confirmation cannot advance. Accuracy-only goals do
not borrow a public reference benchmark or invent speed evidence. Existing
started sessions keep their original contract; no migration resets them or
recomputes their goal. Free speed remains an optional next action.

Only actual locked guided targets appear as required speed rows; free reference
targets are labelled optional. Direct speed entry shows no prerequisite learning
steps. Earned guided milestones remain visible after a slower retry. The desktop
hub reads actual mastery state instead of inventing tier1 for every normal user.

The 24-hour exposure rule remains. Completing learning can leave too few new
questions for speed in small pools (C1/S1), or for S2's mixed checkpoint; the
empty state keeps progress and explains the wait. This change does not expand
domains, add learning quotas or change the8/7 batch/benchmark/selector rules.

Validation: `trainingjourneytest.ts` covers all29 teaching transitions, all27
combined goals, reserved-preview integrity, failed mixed retry, saved/resumed
speed, milestone retention and probe boundaries. `trainingnettest.ts` also
checks the new teaching action over authenticated guest HTTP, exact idempotent
retry and durable saved-session recovery. Final visual QA remains separate.

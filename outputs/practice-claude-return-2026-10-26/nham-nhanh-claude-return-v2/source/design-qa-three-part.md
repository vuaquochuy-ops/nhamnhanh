# C3/D6 — design and interaction QA

final result: blocked

Prototype functional build complete; visual acceptance incomplete. Huy previously explicitly accepted draft local prototypes when browser verification is blocked. This handoff uses that scoped permission, not a claim that Product Design's visual gate passed.

## Sources and scope

- Existing product code/components: `../practice-four-prototype-2026-10-24/src/App.jsx` and `styles.css`. User expressly asked same game geometry, underline answers and keypad 789; existing target reused rather than visual re-ideation.
- Source visual capture: `evidence/source-game-desktop.png`,1280 × 720 CSS/pixels, captured from source game prototype at 65436/using its ready→active drill UI.
- Implementation capture: `evidence/c3-practice-early-desktop.png`,1280 × 720 CSS/pixels, actual C3 practice question 1, after inline answer placement and short-height repair.
- Combined comparison: `evidence/comparison-desktop.png`,2560 × 765 pixels, two equal-density screenshots with 45 px labels. It was opened and assessed as one image input. No density scaling required.
- The source and new screen intentionally differ in state/content: standalone source timed multiplication vs guided C3 addition. This establishes component/tokens reference, not pixel-identical content acceptance. No matching source mock exists for the new three-part teaching flow; do not invent a fidelity score.

## Five surfaces

- Typography: same inherited SF Pro/system family and navy weight hierarchy. New labels/phase rail are intentional. C3 desktop screenshot legible; D6 long prompts/mobilewrapping remain unverified after browser cut off.
- Spacing/layout: reused header, paper, worksheet/keypad arrangement. Initial 1280 × 720 capture clipped keypad/CTA; reduced short-height margins/keys and placed entry inline. Post-fix screenshot shows all 12 keys, submit and hint within 720 px. Source itself clips keypad at this height; new guided geometry intentionally makes core controls fit. Latest changes to last fading band not recaptured.
- Colors/tokens: same navy#1 c 2 a 4 a/yellow#ffe 45 c/paper#f 4 f 7 fc, green/redsemantic feedback. Later code correction ensures timed correct-but-slow feedback isred, greenonlyqualified. SSRverified; final browsercapture of that state missing.
- Imagery: two generated instructional raster assets inspected by asset agents; C3 numberline 16→20→23,+4/+3,7=4+3; D6 total 432 split 360+72 and 20+4 groups. Both 1942 × 809,sameaspect~1200:500. Diagrams schematic, not measurement-grade. Images only onprep; no answer-leaking raster on unanswered exercise. HTTPbytesmatch and buildincludesassets. BrowserprepC3 asset observed; D6 browserasset view not completed.
- Copy/content: source generator domains, benchmark profiles and independent-final assessment preserved. Hand-authored no-timerteaching/practice uses decisioninputs; medium/latefading varied. Some concise numericadjacency copy remains potentialP 3; no visualclaim for latest copychanges. No technicalIDs in primary player instructions; prototype tools separately disclose scope.

## Findings and iteration history

1. [P 2] Initial desktop worksheet exceeded 720 pxviewport: source interaction screenshot in tool output showed bottom keypad and submit clipped. Fixedshort-height rhythm/keyheight, movedmissingoperandentryinline. Post-fix savedC3 capture shows core controls visible. No P 2 fromthiscondition in that captured state.
2. [P 2] Initialmissingoperand rendered squareplaceholder plus separate answerrow. Fixedunderlineentryatmissingoperandposition; keypadwritesintothatoperand. Post-fix C3 wrong→hint→correct→remainder→finalplayedvisibly; savedearlypracticecapture.
3. [P 2] Finalfadingbandinitiallydifferedmostlybycopy. RevisedC3 lateband: removegivenround, ask decompositionwithoutdisplayingroundinquestion; D6 lateband:no table, less decisionprompt. Engine/562 SSRchecks pass; post-fixvisualcomparisonblocked.
4. [P 2 verificationgap] D6 newlongprompt, numericinputhistory, alternativevalidbase UI/mobile 390 × 844/shortheightnotcaptured. CUAreturned “Local browser use is disabled in Work settings” atfollow-up. No workaroundused. KeepQAblockeduntilthoseactualviewsarecapturedandcompared.

Focusedregioncomparison: keypad/underlinevisibleclearlyinfull 1280 captures, so fullcomparisonadequateforcurrentpartialreference. D6 longtext/mobilewillneedfocusedcapturewhenbrowserreturns.

## Browser interactions actually completed

On a separate agent-created prototype tab, not the user's 83 itemreviewtab:

- C3 hub→prep(image+logicfirst)→guided 16+7.
- Wrong 5→contextualfeedback→hint→correct 4; priorresultremains→remainder 3→final 23→transition.
- Playedall 20 C3 practicequestionsviarealkeypadandCTA. Confirmedtransitionafter 20 andmiddle/latebandUIinDOM. One longtoolcalltimedoutatquestion 17; readactualstateandrecoveredwithoutreset; finishedremainingquestions. No claimedfullD6 browserjourney.
- Examreadydoesnotrevealquestionuntilstart. Wrong 99 on 52+9→repair 61→next; scorestill 0.
- Nextquestion 46+5→help, timerstops/assistanceannounced; thencutoffpreventedcontinuedbrowserverification.
- Browserconsole/mobilechecksnotcompleted. Neverdescribethisreportasa fullvisualpass.

## Functional checks

13 newenginetests: finitebanks/sourcebounds/20 distinct/unexposedexamtargets, wrong/hint/repair, both 20 questionpracticejourneys, fadingtasks, validlowerD6 base, independent 18/20 vs 17/20, stricttiming, help/pause/timeout, restore, demosnopass, priorpassretained.60 regeneratedexambatches(1200 targetquestions)validated.

562 SSRstatechecks;4 hostingpackagechecks; original 11 logicgroups/10000 samplequestions/48336 equations+253 SSRregressionchecksunchanged; build/HTTProute+assetbytespass. These are not visualQA replacements.

## Remaining implementation checklist

1. CaptureD6 prep/teaching/practicebandsandwrong→lower-validbaseUI.
2. CaptureC3 latefinalbandafterlatestchange.
3. Checkdesktop 1280 × 720 andmobile 390 × 844/390 × 720; comparetheinheritedkeypad/header/tokensandnewintentionalteachingcontrols.
4. Browserexamtimeout/slow/repair, reloadresume, examresultreviewandconsoleerrorcheck.
5. Markpassedonlyafteractualvisualfixloop; untilthenreturndraftunderHuy'sexistingauthorization.

No game/DB/selector/production/staging/native changes or deployment.


## Sau phản hồi bố cục25/10

Học/tập đã chuyển sang câu đích trên, các dòng phép tính con ngay dưới, keypad ổn định. Ảnh C3ở trên thuộc bản trước thay đổi, không phải bằng chứng giao diện mới. [QA mới](../practice-three-part-layout-2026-10-25/design-qa.md)blockeddoCUAdisabled, không cócapturebefore/aftermới.19logic/562SSR/buildqua, không visualpass.

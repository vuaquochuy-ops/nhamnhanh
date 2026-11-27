# Bản đồ code và hợp đồng kỹ thuật

[Về review](REVIEW.md) · [Source ZIP](nham-practice-bc4405d-source.zip) · [Duyệt code có số dòng](code/index.html)

Mọi link dưới đây mở bản đóng băng commitbc4405d, có số dòng. File nguyên trong source/; không trỏ vào working tree đang đổi của chat khác.

## Hàm quyết định hành vi

### server/trainingEngine.ts

| Hàm | Dòng | Trách nhiệm |
| --- | --- | --- |
| [benchmarkForTier](code/server/trainingEngine.ts.html#L21) | 21 | Đúng scope dạng/bậc/version |
| [unpack](code/server/trainingEngine.ts.html#L116) | 116 | Prompt/đáp án từ raw |
| [representations](code/server/trainingEngine.ts.html#L181) | 181 | Biểu diễn phép giao hoán |
| [canonical](code/server/trainingEngine.ts.html#L194) | 194 | Khử trùng đề thực chất |
| [solution](code/server/trainingEngine.ts.html#L214) | 214 | Tất cả lời giải/trung gian |
| [rank](code/server/trainingEngine.ts.html#L363) | 363 | Xếp mức dễ trong kiểu |
| [candidates](code/server/trainingEngine.ts.html#L430) | 430 | Pool theo dạng/kiểu |
| [choose](code/server/trainingEngine.ts.html#L433) | 433 | Đề mới,24h,seed,mức dễ |
| [pickAny](code/server/trainingEngine.ts.html#L484) | 484 | Chọn đề từ các kiểu thay thế |
| [batch](code/server/trainingEngine.ts.html#L497) | 497 | Tạo đủ bộ8/P2legacy; cơ cấu/shuffle |
| [minimumCorrect](code/server/trainingEngine.ts.html#L572) | 572 | Ngưỡng khóa theo phiên |
| [expose](code/server/trainingEngine.ts.html#L577) | 577 | Đánh dấu đề đã lộ |
| [sessionKey](code/server/trainingEngine.ts.html#L580) | 580 | Khóa lưu/resume theo nguồn/entry |
| [enablePath](code/server/trainingEngine.ts.html#L589) | 589 | Khóa metadata flowVersion2 |
| [freePathNext](code/server/trainingEngine.ts.html#L593) | 593 | Tiếp tục cùng session ở path tự do |
| [start](code/server/trainingEngine.ts.html#L607) | 607 | Khởi tạo/resume,benchmark,credits,route |
| [result](code/server/trainingEngine.ts.html#L736) | 736 | Độ đúng/mean/timing/outcome/mốc |
| [finish](code/server/trainingEngine.ts.html#L777) | 777 | Lưu completion/mốc/kết quả chặng |
| [command](code/server/trainingEngine.ts.html#L794) | 794 | Mọi chuyển state và kiểm session/revision/câu |
| [view](code/server/trainingEngine.ts.html#L956) | 956 | DTO UI/path/progress/feedback/help |
| [guidedNext](code/server/trainingEngine.ts.html#L1043) | 1043 | Chọn điểm vào,probe,học,nhánh/checkpoint |

### server/training.ts

| Hàm | Dòng | Trách nhiệm |
| --- | --- | --- |
| [initTraining](code/server/training.ts.html#L27) | 27 | Schema staging |
| [recordTrainingGame](code/server/training.ts.html#L37) | 37 | Lưu evidence game/ticket theo owner |
| [findQuestion](code/server/training.ts.html#L52) | 52 | Nhận diện prompt về dạng/kiểu/canonical |
| [recommendations](code/server/training.ts.html#L74) | 74 | Cửa sổ5,nguồn bổ sung,điểm ngân sách,top2,giải thích |
| [trainingRequest](code/server/training.ts.html#L326) | 326 | Transaction,idempotency,preview,start/command,persistence |
| [recordTrainingPartial](code/server/training.ts.html#L429) | 429 | Xác minh ván dở bằng ticket/replay |
| [claimTraining](code/server/training.ts.html#L486) | 486 | Chuyển guest→account |

### server/trainingFixtures.ts

| Hàm | Dòng | Trách nhiệm |
| --- | --- | --- |
| [initTrainingFixtures](code/server/trainingFixtures.ts.html#L10) | 10 | Schema pack/case/generation/reset |
| [fixtureImportAuthorized](code/server/trainingFixtures.ts.html#L19) | 19 | Khóa import staging |
| [fixtureComparison](code/server/trainingFixtures.ts.html#L27) | 27 | So subset expected |
| [importTrainingFixtures](code/server/trainingFixtures.ts.html#L30) | 30 | Import allowlist12case một lần,khử danh/transaction |
| [fixtureContext](code/server/trainingFixtures.ts.html#L81) | 81 | Owner ảo/clock fixed/case metadata |
| [fixtureTraining](code/server/trainingFixtures.ts.html#L92) | 92 | Wrapperowner/case/generation/fixedclock/explanation |
| [selectTrainingFixture](code/server/trainingFixtures.ts.html#L98) | 98 | Chuyển case hoặc backup/reset riêng case |
| [fixtureAudit](code/server/trainingFixtures.ts.html#L125) | 125 | Viewer lịch sử |

### src/training/TrainingScreen.tsx

| Hàm | Dòng | Trách nhiệm |
| --- | --- | --- |
| [Progress](code/src/training/TrainingScreen.tsx.html#L97) | 97 | Progress kiểu/bộ và path modal |
| [TrainingScreen](code/src/training/TrainingScreen.tsx.html#L180) | 180 | 4pagehub/catalog/setup/play và các phase |
| [send](code/src/training/TrainingScreen.tsx.html#L227) | 227 | Pending exactbody/khóa gửi/lỗi |
| [act](code/src/training/TrainingScreen.tsx.html#L260) | 260 | RequestID/revision/flowVersion2 |
| [load](code/src/training/TrainingScreen.tsx.html#L276) | 276 | Hub/current/saved/restore |
| [selectFixture](code/src/training/TrainingScreen.tsx.html#L299) | 299 | UI đổi/reset case và dọn pending |
| [answer](code/src/training/TrainingScreen.tsx.html#L399) | 399 | Submit/timer/inputstamp |
| [press](code/src/training/TrainingScreen.tsx.html#L414) | 414 | Tự submit đủ chữ số |
| [start](code/src/training/TrainingScreen.tsx.html#L439) | 439 | Khởi tạo/resume,benchmark,credits,route |
| [exit](code/src/training/TrainingScreen.tsx.html#L453) | 453 | Leave/lưu phiên và chuyển màn |
| [choose](code/src/training/TrainingScreen.tsx.html#L463) | 463 | Đề mới,24h,seed,mức dễ |
| [chooseSuggestion](code/src/training/TrainingScreen.tsx.html#L470) | 470 | Vào guided trực tiếp |
| [showPreview](code/src/training/TrainingScreen.tsx.html#L479) | 479 | Xem ví dụ chuẩn bị |

## File UI, config, API, kiểm thử và phát hành

| File nguyên | Bản đọc có số dòng |
| --- | --- |
| [App.tsx](source/App.tsx) | [Đọc code](code/App.tsx.html) |
| [src/training/TrainingScreen.tsx](source/src/training/TrainingScreen.tsx) | [Đọc code](code/src/training/TrainingScreen.tsx.html) |
| [src/training/PracticePresentation.tsx](source/src/training/PracticePresentation.tsx) | [Đọc code](code/src/training/PracticePresentation.tsx.html) |
| [src/training/PracticePath.tsx](source/src/training/PracticePath.tsx) | [Đọc code](code/src/training/PracticePath.tsx.html) |
| [src/training/GuidedPracticeLesson.tsx](source/src/training/GuidedPracticeLesson.tsx) | [Đọc code](code/src/training/GuidedPracticeLesson.tsx.html) |
| [src/training/SuggestionEvidence.tsx](source/src/training/SuggestionEvidence.tsx) | [Đọc code](code/src/training/SuggestionEvidence.tsx.html) |
| [src/training/TrainingFixtures.tsx](source/src/training/TrainingFixtures.tsx) | [Đọc code](code/src/training/TrainingFixtures.tsx.html) |
| [src/training/pathFlow.ts](source/src/training/pathFlow.ts) | [Đọc code](code/src/training/pathFlow.ts.html) |
| [src/training/types.ts](source/src/training/types.ts) | [Đọc code](code/src/training/types.ts.html) |
| [src/training/batchPolicy.ts](source/src/training/batchPolicy.ts) | [Đọc code](code/src/training/batchPolicy.ts.html) |
| [server/trainingEngine.ts](source/server/trainingEngine.ts) | [Đọc code](code/server/trainingEngine.ts.html) |
| [server/training.ts](source/server/training.ts) | [Đọc code](code/server/training.ts.html) |
| [server/trainingFixtures.ts](source/server/trainingFixtures.ts) | [Đọc code](code/server/trainingFixtures.ts.html) |
| [server/accounts.ts](source/server/accounts.ts) | [Đọc code](code/server/accounts.ts.html) |
| [server/deleteAccount.ts](source/server/deleteAccount.ts) | [Đọc code](code/server/deleteAccount.ts.html) |
| [src/components/QuestionBoard.tsx](source/src/components/QuestionBoard.tsx) | [Đọc code](code/src/components/QuestionBoard.tsx.html) |
| [src/components/NumPad.tsx](source/src/components/NumPad.tsx) | [Đọc code](code/src/components/NumPad.tsx.html) |
| [src/components/PlaySurface.tsx](source/src/components/PlaySurface.tsx) | [Đọc code](code/src/components/PlaySurface.tsx.html) |
| [src/engine/input.ts](source/src/engine/input.ts) | [Đọc code](code/src/engine/input.ts.html) |
| [src/engine/inputGuard.ts](source/src/engine/inputGuard.ts) | [Đọc code](code/src/engine/inputGuard.ts.html) |
| [src/account/api.ts](source/src/account/api.ts) | [Đọc code](code/src/account/api.ts.html) |
| [src/net/serverUrl.ts](source/src/net/serverUrl.ts) | [Đọc code](code/src/net/serverUrl.ts.html) |
| [server/training-paths.json](source/server/training-paths.json) | [Đọc code](code/server/training-paths.json.html) |
| [src/training/catalog.json](source/src/training/catalog.json) | [Đọc code](code/src/training/catalog.json.html) |
| [scripts/training/domains.py](source/scripts/training/domains.py) | [Đọc code](code/scripts/training/domains.py.html) |
| [scripts/training/classify.py](source/scripts/training/classify.py) | [Đọc code](code/scripts/training/classify.py.html) |
| [scripts/training/branches.py](source/scripts/training/branches.py) | [Đọc code](code/scripts/training/branches.py.html) |
| [scripts/training/blueprints.py](source/scripts/training/blueprints.py) | [Đọc code](code/scripts/training/blueprints.py.html) |
| [scripts/training/build.py](source/scripts/training/build.py) | [Đọc code](code/scripts/training/build.py.html) |
| [scripts/training/calibrate.py](source/scripts/training/calibrate.py) | [Đọc code](code/scripts/training/calibrate.py.html) |
| [scripts/training/calibration_math.py](source/scripts/training/calibration_math.py) | [Đọc code](code/scripts/training/calibration_math.py.html) |
| [scripts/training/benchmarks.json](source/scripts/training/benchmarks.json) | [Đọc code](code/scripts/training/benchmarks.json.html) |
| [scripts/training/benchmarks-calibrated.json](source/scripts/training/benchmarks-calibrated.json) | [Đọc code](code/scripts/training/benchmarks-calibrated.json.html) |
| [scripts/training/fixture-oracle.py](source/scripts/training/fixture-oracle.py) | [Đọc code](code/scripts/training/fixture-oracle.py.html) |
| [docs/TRAINING_PATH_EXPERIENCE.md](source/docs/TRAINING_PATH_EXPERIENCE.md) | [Đọc code](code/docs/TRAINING_PATH_EXPERIENCE.md.html) |
| [docs/TRAINING_SPEED_CONFIG.md](source/docs/TRAINING_SPEED_CONFIG.md) | [Đọc code](code/docs/TRAINING_SPEED_CONFIG.md.html) |
| [docs/PRACTICE_STAGING.md](source/docs/PRACTICE_STAGING.md) | [Đọc code](code/docs/PRACTICE_STAGING.md.html) |
| [server/trainingtest.ts](source/server/trainingtest.ts) | [Đọc code](code/server/trainingtest.ts.html) |
| [server/trainingflowtest.ts](source/server/trainingflowtest.ts) | [Đọc code](code/server/trainingflowtest.ts.html) |
| [server/trainingnettest.ts](source/server/trainingnettest.ts) | [Đọc code](code/server/trainingnettest.ts.html) |
| [server/trainingfixturetest.ts](source/server/trainingfixturetest.ts) | [Đọc code](code/server/trainingfixturetest.ts.html) |
| [server/trainingexplanationtest.ts](source/server/trainingexplanationtest.ts) | [Đọc code](code/server/trainingexplanationtest.ts.html) |
| [server/Dockerfile.staging](source/server/Dockerfile.staging) | [Đọc code](code/server/Dockerfile.staging.html) |
| [server/stagingWeb.ts](source/server/stagingWeb.ts) | [Đọc code](code/server/stagingWeb.ts.html) |
| [server/databasePath.ts](source/server/databasePath.ts) | [Đọc code](code/server/databasePath.ts.html) |
| [server/boot.ts](source/server/boot.ts) | [Đọc code](code/server/boot.ts.html) |
| [server/package.json](source/server/package.json) | [Đọc code](code/server/package.json.html) |
| [package.json](source/package.json) | [Đọc code](code/package.json.html) |

Pool đầy đủ [training-content.json](source/server/training-content.json) có trong source/ZIP; dùng CATALOG để đọc theo dạng thay vì mở file lớn một lần.

## Dữ liệu bắt buộc của một session

`id/revision/source/skill/stage/mode/contentVersion/phase`; `types/completed/questions/index/rows`; `benchmark/batchPolicy/batchSlots/confirmationStage`; `flow(entry,goal,stages,completed,results)`; `route(branches,entered,skipped,probes,probeIndex,phase,credits,evidence)`; `milestones/passed/seed/question/result`. Xem types DTO và interfaceSession/Owner trong engine cho cấu trúc đầy đủ.

## Trình tự request

UI act → send/pending → account api cùng origin → accounts routing/identity → fixture wrapper (nếu có) → trainingRequest transaction → engine start/command → owner/result/cache persisted → DTO view → accept render → effectpresent/next. Engine không nhận điểm/tick từ UI để tự cộng.

## Bằng chứng kiểm thử

Test source giúp đọc hợp đồng đã kiểm, không là bằng chứng toàn bộ UX đã đúng. trainingtest/flow/net/fixture/explanation phân biệt test engine,HTTP,case isolation và lý do. Reports release xác định bộ đã chạy trên đúng commit. Lượt tổng hợp không chạy lại game tests hoặc thêm test mirror code.

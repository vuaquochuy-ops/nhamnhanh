# Nhẩm Nhanh: metrics reference (deck for Chi, Voodoo)

Prepared 18 Nov 2026. Only existing snapshots and reports were used; no new data was pulled and no production analytics were called. All units are **devices/visitor IDs** unless stated. A device is not an account, not a unique person and not an App Store download. Web and iOS are not de-duplicated across platforms (no visitor was seen on both in classified events, but one person may own several devices).

Status labels: **Measured** = computed from telemetry. **Estimated** = derived, not observed. **Unavailable** = not measured or not computed. Not measured does not mean zero.

## 1. Snapshots used

| Snapshot | Time (VN) | Source |
|---|---|---|
| Funnel and cohorts | 18 Nov 2026 03:39:04 (last event 03:34:31) | `outputs/platform-funnel-2026-11-18/` |
| Retention and engagement | 18 Nov 2026 16:19:16 (report text 15:52) | `outputs/retention-review-2026-11-18/` (`aggregate_goals.json`, README section 7) |
| Native devices and DAU | 18 Nov 2026 16:19:16 (last event 16:15:36) | `outputs/downloads-dau-2026-11-18/` |

QA/test identities excluded (209 identities, 116 visitors present in the funnel snapshot). Internal devices without a test flag may remain.

## 2. Cumulative reach (slides 1 and 2)

| Metric | Total | iOS app | Web | Status |
|---|---:|---:|---:|---|
| Devices with any event | 29,375 | 3,758 | 25,617 | Measured |
| Devices with first_input (played) | 20,749 | 3,683 | 17,066 | Measured |
| Finished 1+ game | 17,736 | 3,385 | 14,351 | Measured |
| Finished 2+ games | 12,904 | 2,941 | 9,963 | Measured |
| Native installations that opened the app (16:19 snapshot) | n/a | 3,827 (3,745 with first_input) | n/a | Measured, not Apple's count |

- "App" = `browser=native` in core events. "Web" = everything else, including webviews and 1,983 visitors with no browser value.
- The milestones are cumulative achievements, not a sequential funnel inside one session.
- Cover wording: "Over 20K player devices across web and iOS" = 20,749 devices with first_input. Not "unique players".
- Apple's own number: last verified Total Downloads = 339 up to 12 Nov (`outputs/app-downloads-2026-11-15`). Stale; not used on slides.

## 3. Growth timeline (slide 2)

Founder-provided dates: distribution started **13 Oct 2026**; iOS app live **5 Nov 2026**.

New player devices per day = devices whose first `first_input` falls on that VN date (cohort `new_players` in `platform-funnel-2026-11-18/aggregate.json`). Chart data is in `assets/daily_new.json` and editable in the PPTX. 18 Nov excluded as incomplete.

| Date | Web | iOS | Total | Note |
|---|---:|---:|---:|---|
| 13 Oct | 17 | 0 | 17 | Distribution start (founder) |
| 14 Oct | 2,392 | 0 | 2,392 | First peak |
| 28 Oct | 1,846 | 0 | 1,846 | |
| 3 Nov | 4,711 | 2 | 4,713 | Largest web peak |
| 7 Nov | 103 | 135 | 238 | First meaningful iOS day (before: 1 to 7 per day, early/test) |
| 14 Nov | 916 | 1,482 | 2,398 | |
| 15 Nov | 2,242 | 1,337 | 3,579 | |
| 16 Nov | 519 | 348 | 867 | Decay |
| 17 Nov | 265 | 156 | 421 | Decay |

Sum of web + iOS new players 9 Oct to 17 Nov = 20,722; slightly under 20,749 (cumulative total) because 27 devices fall outside the window or on 18 Nov.

DAU with play (first_input or hoc_hanh_start), VN date (`downloads-dau-2026-11-18`): iOS 09 Nov 99, 10 Nov 98, 11 Nov 88, 12 Nov 85, 13 Nov 80, 14 Nov 1,553, 15 Nov 2,088, 16 Nov 1,416, 17 Nov 1,071. Web 154, 220, 143, 125, 115, 1,013, 2,488, 829, 564. 18 Nov is partial (617 iOS / 353 web at cutoff) and is not plotted.

**Acquisition**
- Main channel: organic content, mainly Threads (founder). Measured: none per post; links carry no campaign code (App Store link has no `ct`; nhamnhanh.com has no link code), so those players fall into "no link".
- Founder confirmed two Threads posts for the 14 to 15 Nov spike. About 2,850 new app devices and about 2,700 new web players were observed in those two days. Allowed wording: "an acquisition spike coincided with two Threads posts". Not allowed: "two posts generated 2,850 installs".
- Sources of the 14 Oct, 28 Oct and 3 Nov peaks are not verified in these reports.
- CPI, ad spend, ROAS, attribution: **Unavailable** (no paid UA, no attribution).

## 4. Retention (slide 3)

Unit: device. Anchor: VN calendar day of the device's first `first_input`. D-N = share of the cohort with any event on day N. Each figure has its own cohort and denominator, so D1 and D7 are not one curve.

| Metric | Value | Cohort / n | Status |
|---|---:|---|---|
| iOS D1 | 44.6% | 14 to 16 Nov, n 3,167 | Measured |
| iOS D7 | 17.2% | 7 to 10 Nov, n 256 | Measured, small cohort |
| iOS D7 for the 14 to 15 Nov wave | not yet observable | | Unavailable |
| Web D1 | 11.3% | 14 to 16 Nov, n 3,704 | Measured |
| Web D7 | 1.2% | 7 to 10 Nov, n 344 | Measured |
| iOS D30 / web D30 | not reported | | Unavailable (drafts contain estimates; not used) |

Cross-check: `platform-funnel-2026-11-18` (snapshot 03:39) gives iOS D1 44.25% (1,555/3,514) and web D1 9.26% (1,555/16,787 over all cohorts to 16 Nov); web D7 1.61% (209/12,962) and iOS D7 15.85% (45/284). The slides use one consistent snapshot (retention review). Differences come from snapshot time and cohort windows.

## 5. Engagement and playtime (slide 3)

| Metric | iOS | Web | Window | Status |
|---|---:|---:|---|---|
| Sessions per active device per day | 2.01 | 1.5 | 15 to 17 Nov, sessions split at gaps of 30 minutes or more; 4,575 iOS player-days | Measured |
| Observed minutes per active device per day, median | 11.1 (mean 26.2) | 6.6 | same | Measured proxy |
| Finished 2+ games (share of devices that opened) | 78.3% (2,941/3,758) | 38.9% (9,963/25,617) | all time | Measured |
| Finished 5+ games on day 0 (share of day-0 players) | 42.6% | 24.4% | all time | Measured |
| Active days in first 7 days | 2.49 | 1.24 | cohorts 7 to 10 Nov | Measured |
| DAU / WAU, iOS | 88.1% (14 Nov), 68.2%, 41.8%, 30.5% (17 Nov) | | | Measured, distorted by the spike |

- **Minutes** = first to last event within each session, summed per device-day. It is **not** OS session duration and **not** foreground time.
- **Games per user**: only the finish thresholds above exist; mean games per user was not computed from the snapshot.
- **MAU and DAU/MAU: Unavailable.** Not computed; after a traffic spike they would not show stable stickiness.
- Replay inside one session does not prove a long-term habit.

## 6. Hypothesis on slide 3 (not a finding)

Founder hypothesis: web retention is low because rage-bait style posts attract curious visitors who come to rate their own level and leave. **Not tested.** Caveat: the iOS wave also came from similar posts, so content style alone does not explain the iOS/web gap; installing an app may signal stronger intent. iOS and web audiences and acquisition differ, so no causal claim about platform. Possible checks: retention by link source; retention by games finished in the first session.

## 7. Monetization (slide 4)

Revenue, ad revenue, ARPDAU, CPI, LTV, ROAS: **Unavailable** (not measured). Rewarded ads, interstitials and IAP are options to ask about, not decisions. The $20K/month profit (USD) goal is the founder's personal goal. Project drafts also contain a 500 million VND/month revenue target and daily install goals (`GOALS-DAILY.md`, Draft 18 Nov); they are not results and were not used.

## 8. Image provenance (slide 1)

All frames come from App Store preview creatives in `outputs/app-store-creatives-2026-10-29/`:
- iPhone frames at 5 s, 18 s and 27 s of `app-preview-iphone-en.mp4` (recorded from the app in a simulator, status bar 9:41).
- iPad Pencil frame at 8 s of `app-preview-ipad-en.mp4` (cropped).
- PPTX slide 1 embeds `app-preview-iphone-en.mp4` as the middle phone (video). The PDF shows the three frames as a filmstrip.

These are preview creatives, not a claim that they match the current live App Store version. No personal data or debug details are visible. Game config: `game/app.json` has `supportsTablet: true`.

## 9. Known limits

- Device IDs only; no cross-platform identity resolution.
- No per-post attribution; no paid UA data.
- Cohorts for D1 and D7 differ and the D7 cohort is small.
- No industry benchmarks are included.

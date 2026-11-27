# Native question font calibration

The runtime table is generated, not a character-count estimate. SF comes from
`UIFont.monospacedDigitSystemFont(..., weight: .heavy)` on iOS Simulator 27.0.
Roboto comes from Pixel_8 API 36 `/system/fonts/Roboto-Regular.ttf`, configured by
`/system/etc/fonts.xml` as sans-serif, weight axis 800, width 100, italic 0.
The file SHA-256 is `9ca9debb09459bf4e3e7f826f5cd0f35f253902b85684921fce2ba3f28dd0f50`.
Roboto was measured with CoreText using that real variable font; Android Skia
rendering and physical devices remain separate acceptance checks.

Measure every integer size 24–104pt. Each table entry is the greatest measured
advance in em, rounded upward to six decimals. Runtime applies −1/64em tracking
between characters, retains the last advance conservatively, and reserves 2pt.
NFC handles decomposed Vietnamese; unknown glyphs reserve 2em. No extra 6% margin.

## Re-measure

1. Boot an available iOS simulator. Copy the Android system font to `/tmp/NNAndroidRoboto.ttf`.
2. From this repository:

```sh
xcrun swiftc -module-cache-path /tmp/nn-font-swift-cache \
  -sdk "$(xcrun --sdk iphonesimulator --show-sdk-path)" \
  -target arm64-apple-ios17.0-simulator \
  scripts/font-fit/MeasureFonts.swift -o /tmp/nn-font-measure
xcrun simctl spawn booted /tmp/nn-font-measure /tmp/NNAndroidRoboto.ttf > /tmp/font-measurements.json
python3 scripts/font-fit/generate-widths.py /tmp/font-measurements.json
FONT_FIT_MEASURE_ROWS=/tmp/nn-font-rows.json npm --prefix server run test:font-fit
xcrun simctl spawn booted /tmp/nn-font-measure /tmp/NNAndroidRoboto.ttf /tmp/nn-font-rows.json
```

The last command measures actual whole strings at the selected sizes; it fails
if a real width exceeds the table. It does not build or install the game.
`reference.json` retains independent single-glyph and whole-string font probes
for tests, without redistributing system font binaries.

## UI fixture

```sh
node scripts/font-fit/build-fixture.cjs
python3 -m http.server 65336 --bind 127.0.0.1 --directory /tmp/nn-font-fixture
```

Open `http://127.0.0.1:65336/?case=question&q=0&fontScale=1.35`.
Cases: `question`, `pencil`, `group&size=8`, `throne&size=3&ties=1`,
`help&mode=sprint`, `rules&mode=zen`, `wrappers`, `translations`. Add `lang=en`
or `os=android`; `os=web` checks the preserved browser paths.

The host renders real components with RN Web, selects the requested native
platform and scales unprotected raw Text/Input to emulate system scaling.
Wrappers must prevent that scaling. Network, sound, Pencil canvas and game
animations are stubbed; sheet transitions are disabled so captures show their
final state. This is not native binary/device acceptance.

For the web baseline, export `src`, `dev`, `assets`, `public` from 8aeb330 into a
temporary directory and copy this fixture's `dev/FontFitFixtures.tsx` there.
Build with `FIXTURE_REPO=<baseline-dir> FIXTURE_OUT=/tmp/nn-font-fixture/baseline`.
No checkout or user state needs to be reset.

Capture through the supported browser tool, then run
`python3 scripts/font-fit/compare-screens.py <screens-directory>`.
The hub evidence is `outputs/font-size-probe-2026-11-06/` (relative to the hub).

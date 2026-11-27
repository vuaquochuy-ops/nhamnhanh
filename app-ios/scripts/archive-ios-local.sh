#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."

export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
export NODE_BINARY="${NODE_BINARY:-$(command -v node)}"
export EXPO_PUBLIC_SERVER_URL="$(node -p "require('./eas.json').build.production.env.EXPO_PUBLIC_SERVER_URL")"
export EXPO_PUBLIC_SITE_URL="$(node -p "require('./eas.json').build.production.env.EXPO_PUBLIC_SITE_URL")"
candidate_version="$(node -p "require('./app.json').expo.version")"
candidate_build="$(node -p "require('./app.json').expo.ios.buildNumber || ''")"
if [[ ! "$candidate_build" =~ ^[1-9][0-9]*$ ]] || [[ "$candidate_build" == 1 ]]; then
  echo 'Set a candidate buildNumber after checking Apple/EAS; local device build1 is not a Store candidate.' >&2
  exit 1
fi
if [[ "$(node -p "require('./app.json').expo.ios.bundleIdentifier")" != 'com.nhamnhanh.app' ]] ||
   [[ "$EXPO_PUBLIC_SERVER_URL" != 'wss://nham-nhanh-giai-doan-1-production.up.railway.app' ]] ||
   [[ "$EXPO_PUBLIC_SITE_URL" != 'https://nham-nhanh.vercel.app' ]]; then
  echo 'Unexpected release identity or endpoints; refusing to archive.' >&2
  exit 1
fi
if [[ ! -d ios/NhmNhanh.xcworkspace ]]; then
  echo 'Generate the iOS project and install Pods first. This script does not install dependencies.' >&2
  exit 1
fi

candidate_dir="work/AppStore/${candidate_version}-${candidate_build}"
candidate_archive="$candidate_dir/NhamNhanh.xcarchive"
if [[ -e "$candidate_archive" ]]; then
  echo "Archive already exists: $candidate_archive. Inspect it; do not silently replace an existing candidate." >&2
  exit 1
fi
mkdir -p "$candidate_dir"
# Prebuild's generated plist can still contain the old local device number.
# Only the ignored generated project changes; app.json owns the candidate value.
/usr/libexec/PlistBuddy -c "Set :CFBundleVersion $candidate_build" ios/NhmNhanh/Info.plist
/usr/libexec/PlistBuddy -c "Set :CFBundleShortVersionString $candidate_version" ios/NhmNhanh/Info.plist
git rev-parse HEAD > "$candidate_dir/source-commit.txt"
git status --porcelain > "$candidate_dir/source-status.txt"
xcodebuild -workspace ios/NhmNhanh.xcworkspace -scheme NhmNhanh \
  -configuration Release -destination 'generic/platform=iOS' \
  -derivedDataPath work/DerivedData -archivePath "$candidate_archive" \
  CURRENT_PROJECT_VERSION="$candidate_build" MARKETING_VERSION="$candidate_version" \
  -allowProvisioningUpdates archive > "$candidate_dir/archive.log" 2>&1

candidate_app="$candidate_archive/Products/Applications/NhmNhanh.app"
actual_build="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleVersion' "$candidate_app/Info.plist")"
[[ "$actual_build" == "$candidate_build" ]] || { echo 'Archived build number does not match candidate.' >&2; exit 1; }
echo "Archived $candidate_version ($actual_build): $candidate_archive"
echo 'This creates a local archive only. Export/distribution signing, upload and App Review are separate steps.'

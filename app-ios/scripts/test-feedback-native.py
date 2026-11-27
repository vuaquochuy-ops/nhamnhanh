"""Compile/run the actual iOS voice policy; typecheck AVFoundation bank on macOS.
This does not build an IPA or prove UIKit/Expo integration or device latency.
"""
from pathlib import Path
import subprocess
import tempfile
root = Path(__file__).resolve().parent.parent
with tempfile.TemporaryDirectory(prefix='nham-feedback-native-') as temporary:
    folder = Path(temporary)
    ios = root / 'modules/nham-feedback/ios'
    common = ['swiftc', '-module-cache-path', str(folder / 'cache')]
    subprocess.run(common + [str(ios / 'FeedbackVoices.swift'), str(ios / 'FeedbackSoundBank.swift'), str(root / 'modules/nham-feedback/tests/main.swift'), '-o', str(folder / 'policy')], check=True)
    subprocess.run([str(folder / 'policy')], check=True)
    subprocess.run(common + ['-typecheck', str(ios / 'FeedbackVoices.swift'), str(ios / 'FeedbackSoundBank.swift')], check=True)
    subprocess.run(['swiftc', '-frontend', '-parse', str(ios / 'NhamFeedbackModule.swift')], check=True)

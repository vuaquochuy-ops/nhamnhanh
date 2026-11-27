"""Run real policies and the production view with explicit host stand-ins.

This verifies drawing-mutation/event ordering, not PencilKit rendering on iPad.
"""
from pathlib import Path
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parent.parent
with tempfile.TemporaryDirectory(prefix='nham-pencil-native-') as folder:
    folder = Path(folder)
    executable = folder / 'pencil-policy'
    inputs = [
        str(root / 'modules/nham-pencil/ios/PencilInkText.swift'),
        str(root / 'modules/nham-pencil/ios/PencilInkLifecycle.swift'),
    ]
    if sys.platform == 'darwin':
        # Keep every production view method unchanged; only the unavailable imports,
        # model download and Expo registration are replaced by host test types.
        source = (root / 'modules/nham-pencil/ios/NhamPencilModule.swift').read_text()
        view = folder / 'PencilAnswerView.swift'
        view.write_text('import Foundation\nimport CoreGraphics\n' + source[source.index('final class PencilAnswerView:'):])
        inputs += [str(view), str(root / 'modules/nham-pencil/tests/PencilViewHarness.swift')]
    else:
        print('SKIP view harness: requires macOS CoreGraphics/Objective-C; pure policies still run', flush=True)
    subprocess.run([
        'swiftc', '-module-cache-path', str(folder / 'module-cache'),
        *inputs,
        str(root / 'modules/nham-pencil/tests/main.swift'), '-o', str(executable),
    ], check=True)
    subprocess.run([str(executable)], check=True)

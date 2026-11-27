#!/usr/bin/env python3
"""Pull a fresh read-only analysis snapshot; never accepts an administrator key."""
import argparse
from datetime import datetime, timezone, timedelta
import gzip
import json
import os
from pathlib import Path
import re
import sqlite3
import tempfile
import urllib.error
import urllib.parse
import urllib.request

REPO = Path(__file__).resolve().parent.parent
DEFAULT_CONFIG = REPO / '.analytics.local.json'
DEFAULT_OUTPUT = REPO / 'work/analytics/latest.sqlite'
VN = timezone(timedelta(hours=7))


def validate(config):
    parsed = urllib.parse.urlsplit(config.get('url', ''))
    local = parsed.hostname in ('127.0.0.1', 'localhost', '::1')
    if (config.get('version') != 'analytics-v1' or not parsed.hostname
            or not (parsed.scheme == 'https' or parsed.scheme == 'http' and local)
            or parsed.username or parsed.password or parsed.query or parsed.fragment
            or parsed.path != '/api/analytics/snapshot'
            or not re.fullmatch(r'nnr_[a-f0-9]{64}', config.get('token', ''))
            or not isinstance(config.get('expires'), int)):
        raise ValueError('File cấu hình quyền đọc không hợp lệ.')
    if config['expires'] <= datetime.now(timezone.utc).timestamp() * 1000:
        raise ValueError('Quyền đọc đã hết hạn. Tạo kết nối mới trong admin.')
    return config


def private_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        temp = Path(f.name)
        try:
            os.chmod(temp, 0o600)
            f.write(json.dumps(value).encode())
            f.flush()
            os.fsync(f.fileno())
            os.replace(temp, path)
        finally:
            temp.unlink(missing_ok=True)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        # Never forward a credential to another URL/host, even on a same-site redirect.
        return None


def pull(config, output):
    output.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    with tempfile.TemporaryDirectory(prefix='.pull-', dir=output.parent) as folder:
        compressed, database = Path(folder) / 'snapshot.gz', Path(folder) / 'snapshot.sqlite'
        request = urllib.request.Request(config['url'], headers={
            'Authorization': 'Bearer ' + config['token'],
            'Accept': 'application/gzip', 'User-Agent': 'NhamNhanh-Analytics/1',
        })
        try:
            with urllib.request.build_opener(NoRedirect()).open(request, timeout=180) as response:
                if response.headers.get('X-Analytics-Version') != 'analytics-v1':
                    raise ValueError('Máy chủ chưa hỗ trợ định dạng phân tích này.')
                snapshot_at = int(response.headers['X-Analytics-Snapshot-At'])
                with compressed.open('wb') as f:
                    os.chmod(compressed, 0o600)
                    size = 0
                    while chunk := response.read(1024 * 1024):
                        size += len(chunk)
                        if size > 2 * 1024**3:
                            raise ValueError('Dữ liệu vượt giới hạn tải 2 GiB.')
                        f.write(chunk)
        except urllib.error.HTTPError as error:
            message = {401: 'Quyền đọc hết hạn hoặc đã thu hồi; tạo kết nối mới trong admin.',
                       429: 'Đã đạt giới hạn kéo dữ liệu; thử lại sau 10 phút.',
                       503: 'Máy chủ đang bận xuất dữ liệu; thử lại sau.'}.get(error.code,
                       'Không tải được dữ liệu (HTTP ' + str(error.code) + ').')
            raise ValueError(message) from None
        with gzip.open(compressed, 'rb') as source, database.open('wb') as target:
            os.chmod(database, 0o600)
            size = 0
            while chunk := source.read(1024 * 1024):
                size += len(chunk)
                if size > 4 * 1024**3:
                    raise ValueError('Dữ liệu giải nén vượt giới hạn 4 GiB.')
                target.write(chunk)
        with sqlite3.connect(database.as_uri() + '?mode=ro', uri=True) as db:
            if db.execute('PRAGMA quick_check').fetchone()[0] != 'ok':
                raise ValueError('Snapshot không toàn vẹn; giữ nguyên bản đã tải trước đó.')
            manifest = json.loads(db.execute('SELECT json FROM analytics_manifest').fetchone()[0])
            if manifest.get('version') != 'analytics-v1' or manifest['snapshotAt'] != snapshot_at:
                raise ValueError('Mốc snapshot không khớp; chưa cập nhật dữ liệu local.')
            for table, count in manifest['counts'].items():
                if not re.fullmatch(r'[a-z_]+', table):
                    raise ValueError('Tên bảng không hợp lệ.')
                if db.execute('SELECT COUNT(*) FROM "' + table + '"').fetchone()[0] != count:
                    raise ValueError('Số dòng không khớp; chưa cập nhật dữ liệu local.')
        # Replace only after download, decompression and every integrity/count check succeed.
        os.replace(database, output)
        return manifest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--config', type=Path, default=DEFAULT_CONFIG)
    parser.add_argument('--import-config', type=Path, help='Import the file downloaded by admin once.')
    parser.add_argument('--output', type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    try:
        if args.import_config:
            config = validate(json.loads(args.import_config.read_text()))
            os.chmod(args.import_config, 0o600)
            private_json(args.config, config)
        else:
            if not args.config.exists():
                raise ValueError('Chưa có kết nối đọc. Trong admin, tạo kết nối Codex rồi dùng --import-config với file tải về.')
            config = validate(json.loads(args.config.read_text()))
            os.chmod(args.config, 0o600)
        manifest = pull(config, args.output.resolve())
        stamp = lambda n: datetime.fromtimestamp(n / 1000, VN).isoformat() if n else None
        print(json.dumps({'ok': True, 'file': str(args.output.resolve()),
                          'snapshotAtVN': stamp(manifest['snapshotAt']),
                          'lastReceivedAtVN': stamp(manifest['lastReceivedAt']),
                          'counts': manifest['counts'], 'missing': manifest['missing']}, ensure_ascii=False))
        return 0
    except ValueError as error:
        print(json.dumps({'ok': False, 'error': str(error), 'previousSnapshotUnchanged': True}, ensure_ascii=False))
    except Exception:
        # No raw URL, headers, credential, response body or private player data in diagnostics.
        print(json.dumps({'ok': False, 'error': 'Chưa kéo được dữ liệu. Kiểm tra mạng, dung lượng và cấu hình kết nối.',
                          'previousSnapshotUnchanged': True}, ensure_ascii=False))
    return 1


if __name__ == '__main__':
    raise SystemExit(main())

#!/usr/bin/env python3
"""Pull a fresh read-only analysis snapshot; never accepts an administrator key."""
import argparse
from contextlib import closing
from datetime import datetime, timezone, timedelta
import gzip
import http.client
import hashlib
import shutil
import sys
import time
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


MAX_COMPRESSED = 8 * 1024**3
MAX_PLAIN = 24 * 1024**3
RESERVE = 128 * 1024**2
PROGRESS = False
ERRORS = {
    401: 'Quyền đọc hết hạn hoặc đã thu hồi; tạo kết nối mới trong admin.',
    409: 'Đang có lượt xuất khác. Hãy thử lại sau.',
    429: 'Đã đạt giới hạn kéo dữ liệu; thử lại sau 10 phút.',
    503: 'Máy chủ chưa xuất được dữ liệu; hãy thử lại sau.',
    507: 'Không đủ dung lượng tạm trên server để xuất dữ liệu.',
}
JOB_ERRORS = {
    'timeout': 'Lượt xuất vượt thời gian cho phép trên server.',
    'space': ERRORS[507],
    'interrupted': 'Lượt xuất bị gián đoạn do server khởi động lại; chạy lại để tạo lượt mới.',
    'worker': 'Tiến trình xuất dữ liệu thất bại trên server; hãy thử lại sau.',
    'schema': 'Cấu trúc dữ liệu đã thay đổi. Cần cập nhật bộ xuất trên server trước khi kéo lại.',
    'integrity': 'Bản xuất không vượt qua kiểm tra toàn vẹn trên server; bản local cũ giữ nguyên.',
    'source': 'Không mở được nguồn dữ liệu để đọc trên server.',
    'sourcebusy': 'Nguồn dữ liệu trên server đang bận; hãy thử lại sau.',
}


def progress(phase, **values):
    if PROGRESS:
        print(json.dumps({'phase': phase, **values}, ensure_ascii=False), file=sys.stderr, flush=True)


def request(config, suffix='', headers=None, timeout=30):
    req = urllib.request.Request(config['url'] + suffix, headers={
        'Authorization': 'Bearer ' + config['token'],
        'User-Agent': 'NhamNhanh-Analytics/2', **(headers or {}),
    })
    return urllib.request.build_opener(NoRedirect()).open(req, timeout=timeout)


def status_once(config, suffix):
    with request(config, suffix, {'Accept': 'application/json'}) as response:
        body = response.read(65537)
        if len(body) > 65536:
            raise ValueError('Trạng thái xuất dữ liệu không hợp lệ.')
        job = json.loads(body)
    if (not isinstance(job, dict) or not re.fullmatch(r'[a-f0-9]{32}', job.get('id', ''))
            or job.get('state') not in ('running', 'ready', 'failed')):
        raise ValueError('Trạng thái xuất dữ liệu không hợp lệ.')
    return job


def status(config, suffix):
    # Only retry an existing job's read-only status. Never re-create exports,
    # retry credentials/rate limits, or consume the creation budget in a loop.
    deadline = time.monotonic() + 180
    for attempt in range(7):
        try:
            return status_once(config, suffix)
        except (OSError, TimeoutError, http.client.HTTPException) as error:
            transient = not isinstance(error, urllib.error.HTTPError) or error.code in (502, 503, 504)
            delay = min(5 * 2**attempt, 30)
            if (not suffix.startswith('/jobs/') or not transient or attempt == 6
                    or time.monotonic() + delay > deadline):
                raise
            if isinstance(error, urllib.error.HTTPError):
                error.close()
            progress('retrying_status', attempt=attempt + 1)
            time.sleep(delay)


def available(folder, needed):
    if shutil.disk_usage(folder).free < needed + RESERVE:
        raise ValueError('Ổ đĩa không đủ chỗ cho file tải và giải nén; bản cũ giữ nguyên.')


def download(config, job, compressed, download_only=False):
    expected = job.get('bytes')
    plain = job.get('plainBytes')
    checksum = job.get('sha256', '')
    if (type(expected) is not int or not 0 < expected <= MAX_COMPRESSED
            or type(plain) is not int or not 0 < plain <= MAX_PLAIN
            or not re.fullmatch(r'[a-f0-9]{64}', checksum)):
        raise ValueError('Kích thước hoặc checksum bản xuất không hợp lệ.')
    if compressed.exists() and compressed.stat().st_size > expected:
        compressed.unlink()
    offset = compressed.stat().st_size if compressed.exists() else 0
    available(compressed.parent, expected - offset + (0 if download_only else plain))
    for attempt in range(5):
        offset = compressed.stat().st_size if compressed.exists() else 0
        if offset == expected:
            break
        headers = {'Accept': 'application/gzip', 'If-Range': '"' + checksum + '"'}
        if offset:
            headers['Range'] = 'bytes=' + str(offset) + '-'
        try:
            with request(config, '/jobs/' + job['id'] + '/file', headers, timeout=60) as response:
                if (response.headers.get('X-Analytics-Version') != 'analytics-v1'
                        or response.headers.get('ETag') != '"' + checksum + '"'
                        or int(response.headers.get('X-Analytics-Snapshot-At', '0')) != job['manifest']['snapshotAt']):
                    raise ValueError('File tải không thuộc cùng snapshot đã yêu cầu.')
                if response.status == 206:
                    wanted = 'bytes ' + str(offset) + '-' + str(expected - 1) + '/' + str(expected)
                    if response.headers.get('Content-Range') != wanted:
                        raise ValueError('Mốc tiếp tục tải không hợp lệ.')
                elif response.status == 200:
                    offset = 0
                else:
                    raise ValueError('Phản hồi tải không hợp lệ.')
                if int(response.headers.get('Content-Length', '-1')) != expected - offset:
                    raise ValueError('Kích thước phản hồi tải không khớp.')
                with compressed.open('ab' if offset else 'wb') as target:
                    os.chmod(compressed, 0o600)
                    size = offset
                    while chunk := response.read(1024 * 1024):
                        size += len(chunk)
                        if size > expected:
                            raise ValueError('File tải vượt kích thước đã công bố.')
                        target.write(chunk)
                        progress('downloading', downloadedBytes=size, totalBytes=expected)
            if compressed.stat().st_size == expected:
                break
        except urllib.error.HTTPError as error:
            if error.code not in (502, 503, 504) or attempt == 4:
                raise
            error.close()
        except (OSError, TimeoutError, http.client.HTTPException):
            if attempt == 4:
                raise ValueError('Tải bị gián đoạn. Chạy lại để tiếp tục phần đã tải.') from None
        if attempt < 4:
            time.sleep(min(5 * 2**attempt, 30))
    if not compressed.exists() or compressed.stat().st_size != expected:
        raise ValueError('File tải chưa đủ. Chạy lại để tiếp tục.')
    digest = hashlib.sha256()
    with compressed.open('rb') as source:
        while chunk := source.read(1024 * 1024):
            digest.update(chunk)
    if digest.hexdigest() != checksum:
        compressed.unlink()
        raise ValueError('Checksum không khớp; chưa cập nhật bản local. Chạy lại để tải lại file.')


def materialize(compressed, database, snapshot_at, expected_plain=None):
    progress('checking')
    try:
        with gzip.open(compressed, 'rb') as source, database.open('wb') as target:
            os.chmod(database, 0o600)
            size = 0
            while chunk := source.read(1024 * 1024):
                size += len(chunk)
                if size > MAX_PLAIN or expected_plain is not None and size > expected_plain:
                    raise ValueError('Dữ liệu giải nén vượt giới hạn cho phép.')
                available(database.parent, len(chunk))
                target.write(chunk)
        if expected_plain is not None and size != expected_plain:
            raise ValueError('Kích thước giải nén không khớp.')
        with closing(sqlite3.connect(database.as_uri() + '?mode=ro', uri=True)) as db:
            if db.execute('PRAGMA quick_check').fetchone()[0] != 'ok':
                raise ValueError('Snapshot không toàn vẹn; giữ nguyên bản trước.')
            manifest = json.loads(db.execute('SELECT json FROM analytics_manifest').fetchone()[0])
            if manifest.get('version') != 'analytics-v1' or manifest['snapshotAt'] != snapshot_at:
                raise ValueError('Mốc snapshot không khớp; chưa cập nhật dữ liệu local.')
            for table, count in manifest['counts'].items():
                if not re.fullmatch(r'[a-z_]+', table):
                    raise ValueError('Tên bảng không hợp lệ.')
                if db.execute('SELECT COUNT(*) FROM "' + table + '"').fetchone()[0] != count:
                    raise ValueError('Số dòng không khớp; chưa cập nhật dữ liệu local.')
        return manifest
    except Exception:
        database.unlink(missing_ok=True)
        raise


def legacy_pull(config, output):
    progress('legacy_export')
    with tempfile.TemporaryDirectory(prefix='.pull-', dir=output.parent) as folder:
        compressed, database = Path(folder) / 'snapshot.gz', Path(folder) / 'snapshot.sqlite'
        with request(config, headers={'Accept': 'application/gzip'}, timeout=1800) as response:
            if response.headers.get('X-Analytics-Version') != 'analytics-v1':
                raise ValueError('Máy chủ chưa hỗ trợ định dạng phân tích này.')
            snapshot_at = int(response.headers['X-Analytics-Snapshot-At'])
            with compressed.open('wb') as target:
                os.chmod(compressed, 0o600)
                size = 0
                while chunk := response.read(1024 * 1024):
                    size += len(chunk)
                    if size > MAX_COMPRESSED:
                        raise ValueError('Dữ liệu vượt giới hạn tải 8 GiB.')
                    available(output.parent, len(chunk))
                    target.write(chunk)
        manifest = materialize(compressed, database, snapshot_at)
        os.replace(database, output)
        return manifest


def pull(config, output, download_only=False):
    # The lock covers the local state and atomic installation, not game storage.
    import fcntl
    output.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
    lock = output.with_name('.' + output.name + '.pull.lock')
    with lock.open('a') as handle:
        os.chmod(lock, 0o600)
        try:
            fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError('Máy này đang kéo dữ liệu vào cùng file. Chờ lượt đó hoàn tất.') from None
        try:
            return pull_locked(config, output, download_only)
        except urllib.error.HTTPError as error:
            code = error.code
            error.close()
            raise ValueError(ERRORS.get(code, 'Không tải được dữ liệu (HTTP ' + str(code) + ').')) from None


def pull_locked(config, output, download_only=False):
    folder = output.with_name('.' + output.name + '.pull')
    folder.mkdir(mode=0o700, exist_ok=True)
    os.chmod(folder, 0o700)
    state_file, compressed, database = folder / 'state.json', folder / 'snapshot.gz', folder / 'snapshot.sqlite'
    # Only a one-way fingerprint is persisted; never the token or a signed URL.
    fingerprint = hashlib.sha256((config['url'] + config['token']).encode()).hexdigest()
    try:
        saved = json.loads(state_file.read_text()) if state_file.exists() else {}
    except (ValueError, OSError):
        saved = {}
    if saved.get('connection') != fingerprint:
        for file in (state_file, compressed, database):
            file.unlink(missing_ok=True)
        saved = {}
    database.unlink(missing_ok=True)
    job_id = saved.get('id', '')
    if not re.fullmatch(r'[a-f0-9]{32}', job_id):
        job_id = ''
    if job_id:
        try:
            job = status(config, '/jobs/' + job_id)
        except urllib.error.HTTPError as error:
            if error.code not in (404, 410):
                raise
            error.close()
            job_id = ''
            compressed.unlink(missing_ok=True)
    if not job_id:
        try:
            job = status(config, '/jobs')
        except urllib.error.HTTPError as error:
            if error.code != 404:
                raise
            error.close()
            shutil.rmtree(folder)
            if download_only:
                raise ValueError('Server chưa hỗ trợ tải riêng bản nén; cần phát hành backend mới trước.')
            return legacy_pull(config, output)
        private_json(state_file, {'connection': fingerprint, 'id': job['id']})
    deadline = time.monotonic() + 1860
    while job['state'] == 'running':
        progress(job.get('phase', 'exporting'), completedTables=job.get('completedTables', 0))
        if time.monotonic() > deadline:
            raise ValueError('Server chưa xuất xong. Chạy lại để kiểm tra tiếp lượt đang chạy.')
        time.sleep(10)
        job = status(config, '/jobs/' + job['id'])
    if job['state'] == 'failed':
        shutil.rmtree(folder)
        raise ValueError(JOB_ERRORS.get(job.get('errorCode'), JOB_ERRORS['worker']))
    download(config, job, compressed, download_only)
    if download_only:
        # Verify the complete gzip stream without allocating a multi-GB SQLite.
        size = 0
        with gzip.open(compressed, 'rb') as source:
            while chunk := source.read(1024 * 1024):
                size += len(chunk)
                if size > job['plainBytes'] or size > MAX_PLAIN:
                    raise ValueError('Dữ liệu giải nén vượt kích thước công bố.')
        if size != job['plainBytes']:
            raise ValueError('Kích thước giải nén không khớp.')
        artifact = output.with_name(output.name + '.gz')
        metadata = {name: job[name] for name in ('bytes', 'plainBytes', 'sha256', 'manifest')}
        metadata['version'] = 'analytics-download-v1'
        # A crash between these two writes fails checksum validation, never
        # installs an unverified SQLite or presents an old gzip as current.
        private_json(artifact.with_name(artifact.name + '.json'), metadata)
        os.replace(compressed, artifact)
        shutil.rmtree(folder)
        return job['manifest']
    manifest = materialize(compressed, database, job['manifest']['snapshotAt'], job['plainBytes'])
    os.replace(database, output)
    shutil.rmtree(folder)
    return manifest


def materialize_local(output):
    """Install a previously verified gzip without contacting production again."""
    import fcntl
    lock = output.with_name('.' + output.name + '.pull.lock')
    with lock.open('a') as handle:
        os.chmod(lock, 0o600)
        try:
            fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise ValueError('Máy này đang kéo hoặc giải nén vào cùng file.') from None
        artifact = output.with_name(output.name + '.gz')
        metadata = json.loads(artifact.with_name(artifact.name + '.json').read_text())
        plain = metadata.get('plainBytes')
        if (metadata.get('version') != 'analytics-download-v1' or type(plain) is not int
                or not 0 < plain <= MAX_PLAIN or artifact.stat().st_size != metadata.get('bytes')):
            raise ValueError('Bản nén local không hợp lệ; chưa cập nhật SQLite.')
        available(output.parent, plain)
        digest = hashlib.sha256()
        with artifact.open('rb') as source:
            while chunk := source.read(1024 * 1024):
                digest.update(chunk)
        if digest.hexdigest() != metadata.get('sha256'):
            raise ValueError('Checksum bản nén local không khớp; giữ nguyên SQLite cũ.')
        with tempfile.TemporaryDirectory(prefix='.materialize-', dir=output.parent) as folder:
            database = Path(folder) / 'snapshot.sqlite'
            manifest = materialize(artifact, database, metadata['manifest']['snapshotAt'], plain)
            os.replace(database, output)
        return manifest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--config', type=Path, default=DEFAULT_CONFIG)
    parser.add_argument('--import-config', type=Path, help='Import the file downloaded by admin once.')
    parser.add_argument('--output', type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument('--progress', action='store_true', help='Show export/download progress on stderr.')
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument('--download-only', action='store_true', help='Save a verified gzip; leave local SQLite unchanged.')
    modes.add_argument('--materialize-local', action='store_true', help='Build SQLite from the saved gzip without network access.')
    args = parser.parse_args()
    global PROGRESS
    PROGRESS = args.progress
    try:
        if args.materialize_local:
            manifest = materialize_local(args.output.resolve())
        elif args.import_config:
            config = validate(json.loads(args.import_config.read_text()))
            os.chmod(args.import_config, 0o600)
            private_json(args.config, config)
        else:
            if not args.config.exists():
                raise ValueError('Chưa có kết nối đọc. Trong admin, tạo kết nối Codex rồi dùng --import-config với file tải về.')
            config = validate(json.loads(args.config.read_text()))
        if not args.materialize_local:
            manifest = pull(config, args.output.resolve(), args.download_only)
        stamp = lambda n: datetime.fromtimestamp(n / 1000, VN).isoformat() if n else None
        print(json.dumps({'ok': True, 'file': str(args.output.resolve()) + ('.gz' if args.download_only else ''),
                          'localSQLiteUpdated': not args.download_only,
                          'verification': 'sha256+gzip-crc+server-sqlite' if args.download_only else 'sqlite-counts',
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

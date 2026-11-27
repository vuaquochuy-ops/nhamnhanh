"""Read public deployed WAVs; validate HTTP/RIFF/duration and asset filename hash."""
import concurrent.futures, datetime, hashlib, io, json, pathlib, re, urllib.request, wave

folder = pathlib.Path(__file__).parent
bundle = (folder / 'production-bundle.js').read_text()
paths = sorted(set(re.findall(r'"(/assets/assets/(?:sounds|music)/[^"\s]+\.wav)"', bundle)))

def check(asset):
    started = datetime.datetime.now(datetime.timezone.utc)
    try:
        with urllib.request.urlopen('https://nham-nhanh.vercel.app' + asset, timeout=25) as response:
            data = response.read()
            status = response.status
            content_type = response.headers.get('content-type')
        with wave.open(io.BytesIO(data)) as wav:
            channels, rate, frames = wav.getnchannels(), wav.getframerate(), wav.getnframes()
        expected = asset.split('.')[-2]
        return dict(asset=asset, status=status, bytes=len(data), content_type=content_type,
                    duration_s=round(frames / rate, 4), rate=rate, channels=channels,
                    filename_hash_matches=hashlib.md5(data).hexdigest() == expected,
                    elapsed_ms=round((datetime.datetime.now(datetime.timezone.utc) - started).total_seconds() * 1000))
    except Exception as error:
        return dict(asset=asset, error=str(error))

if __name__ == '__main__':
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(check, paths))
    result = dict(checked_at_vn=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(),
                  count=len(results), total_bytes=sum(r.get('bytes', 0) for r in results), results=results)
    (folder / 'public-assets.json').write_text(json.dumps(result, indent=2))
    print(json.dumps({k: v for k, v in result.items() if k != 'results'}))
    print(json.dumps([r for r in results if r.get('status') != 200 or not r.get('filename_hash_matches')]))

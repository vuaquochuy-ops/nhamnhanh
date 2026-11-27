from pathlib import Path
import time,os
root=Path(__file__).resolve().parents[2]
benchmark=root/'outputs/report-cost-2026-11-06/qa/balanced-summary-resources.json'
start=time.monotonic()
while not benchmark.exists():
 if time.monotonic()-start>600:raise RuntimeError('Benchmark deadline')
 time.sleep(1)
script=root/'work/report-cost-20261106/scripts/test-all.py'
source=script.read_text().replace('39159','39966')
exec(compile(source,str(script),'exec'),{'__file__':str(script),'__name__':'__main__'})

"""First observed game per visitor; read-only source, aggregate-only outputs."""
import argparse, collections, datetime, json, pathlib, re, sqlite3

parser = argparse.ArgumentParser()
parser.add_argument('--db', type=pathlib.Path, required=True)
args = parser.parse_args()
OUT = pathlib.Path(__file__).resolve().parent
ROOT = OUT.parent.parent
SOURCE = ROOT / 'work/admin-report-memory-20261030/src/engine/skills.ts'
skills = dict(re.findall(r"id: '([^']+)'[^\n]*?name: '([^']+)'", SOURCE.read_text()))
c = sqlite3.connect(args.db.resolve().as_uri() + '?mode=ro', uri=True)
manifest = json.loads(c.execute('select json from analytics_manifest').fetchone()[0])
until = manifest['snapshotAt']
schema = {t: [r[1] for r in c.execute('pragma table_info(' + t + ')')]
          for t in ['research_events', 'events', 'research_flags']}
assert not any(t in manifest['missing'] for t in schema)
flags = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
excluded = {v for v, u in c.execute('select distinct visitor,user_id from research_events')
            if v in flags or u in flags}
modes = ['sprint', 'blitz', 'zen', 'versus', 'group']
names = dict(sprint='Nước Rút', blitz='Cháy Não', zen='Leo Tháp', versus='1v1', group='Đua nhóm')
legacy = dict(c.execute("select visitor,min(created) from events where type='start' group by visitor"))
first = {}
for v, play, mode, at, data in c.execute("select visitor,play,mode,occurred,data from research_events where type='start' and play is not null order by occurred,received,event"):
    if v in first or v in excluded or mode not in modes or at > until:
        continue
    d = json.loads(data)
    first[v] = dict(visitor=v, play=play, mode=mode, start=at, schema=d.get('schema'),
                    practice=bool(d.get('practice')), q={}, qmax=0, input=None, end=None,
                    duplicates=0, conflicts=0)
predecessors = [r for r in first.values() if legacy.get(r['visitor'], r['start']) < r['start']]
valid = [r for r in first.values() if legacy.get(r['visitor'], r['start']) >= r['start']]
# Temporary tables live in memory; the snapshot stays read-only.
c.execute('pragma temp_store=memory')
c.execute('create temp table excluded(visitor text primary key) without rowid')
c.executemany('insert into excluded values(?)', [(v,) for v in excluded])
sql_first_keys = set(c.execute('''with ranked as (
select visitor,play,row_number() over(partition by visitor order by occurred,received,event) rn
from research_events where type='start' and play is not null
and mode in ('sprint','blitz','zen','versus','group') and occurred<=?
and visitor not in (select visitor from excluded)) select visitor,play from ranked where rn=1''', (until,)))
assert sql_first_keys == {(r['visitor'],r['play']) for r in first.values()}
c.execute('create temp table selected(visitor text, play text, primary key(visitor,play)) without rowid')
c.executemany('insert into selected values(?,?)', [(r['visitor'], r['play']) for r in valid])
for v, play, typ, at, data in c.execute('select e.visitor,e.play,e.type,e.occurred,e.data from research_events e join selected s using(visitor,play) order by e.occurred,e.received,e.event'):
    if at > until:
        continue
    r = first[v]
    d = json.loads(data)
    if typ == 'first_input' and r['input'] is None:
        r['input'] = at
    if typ in ('finish', 'quit') and r['end'] is None:
        r['end'] = typ
    if isinstance(d.get('questionNo'), int):
        r['qmax'] = max(r['qmax'], d['questionNo'])
    for q in d.get('questions', []):
        n = q['n']
        if n in r['q']:
            r['duplicates'] += 1
            r['conflicts'] += r['q'][n] != q
        else:
            r['q'][n] = q
measured = [r for r in valid if r['schema'] == 'engagement-v1']
withq = [r for r in measured if r['q']]
withinput = [r for r in withq if r['input'] is not None]
gapped = [r for r in withinput if set(r['q']) != set(range(1, r['qmax'] + 1))]
cohort = [r for r in withinput if set(r['q']) == set(range(1, r['qmax'] + 1)) and not r['conflicts']]
outcomes = ['correct', 'wrong', 'skip', 'timeout']
groups = collections.defaultdict(list)
for r in cohort:
    per = collections.defaultdict(list)
    for n, q in sorted(r['q'].items()):
        assert q['outcome'] in outcomes and q.get('skill') in skills
        per[q['skill']].append(q)
    for skill, qs in per.items():
        groups[skill].append((r, qs))
rows = []
for skill, name in skills.items():
    pairs = groups[skill]
    n = len(pairs)
    initial = collections.Counter(qs[0]['outcome'] for r, qs in pairs)
    attempts = collections.Counter(q['outcome'] for r, qs in pairs for q in qs)
    ever = collections.Counter()
    for r, qs in pairs:
        observed = {q['outcome'] for q in qs}
        ever.update(observed)
        ever['any_noncorrect'] += bool(observed - {'correct'})
        ever['all_correct'] += observed == {'correct'}
    pct = lambda counts, den: {k: round(100 * counts.get(k, 0) / den, 3) if den else None for k in counts}
    initial = {k: initial[k] for k in outcomes}
    ever = {k: ever[k] for k in outcomes + ['any_noncorrect', 'all_correct']}
    attempts = {k: attempts[k] for k in outcomes}
    rows.append(dict(skill=skill, name=name, devices=n, first=initial, first_pct=pct(initial,n),
                     ever=ever, ever_pct=pct(ever,n), attempts=attempts, attempt_count=sum(attempts.values()),
                     attempt_pct=pct(attempts,sum(attempts.values())),
                     by_mode={m: dict(collections.Counter(qs[0]['outcome'] for r, qs in pairs if r['mode'] == m)) for m in modes}))
scope = dict(first_recorded_devices=len(first), legacy_predecessor_excluded=len(predecessors),
             valid_first_games=len(valid), measured_first_games=len(measured), with_outcomes=len(withq),
             with_outcomes_and_input=len(withinput), gap_excluded=len(gapped),
             conflict_excluded=sum(bool(r['conflicts']) for r in withinput), analysis_devices=len(cohort),
             no_question_details=len(valid)-len(withq),
             no_details_by_schema=dict(collections.Counter(r['schema'] or 'legacy' for r in valid if not r['q'])),
             flag_rows=manifest['counts']['research_flags'], test_flags=len(flags), excluded_devices=len(excluded),
             duplicates=sum(r['duplicates'] for r in valid), conflicts=sum(r['conflicts'] for r in valid),
             excluded_gap_missing_outcomes=sum(max(0,r['qmax']-len(r['q'])) for r in gapped))
total = collections.Counter(q['outcome'] for r in cohort for q in r['q'].values())
stamp = lambda t: datetime.datetime.fromtimestamp(t/1000, datetime.timezone(datetime.timedelta(hours=7))).strftime('%d/%m/%Y %H:%M:%S VN')
result = dict(snapshotAtVN=stamp(until), lastReceivedAtVN=stamp(manifest['lastReceivedAt']), scope=scope,
              source_commit='c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c', source='src/engine/skills.ts',
              schema=schema, cohort=dict(devices=len(cohort), outcomes=dict(total), questions=sum(total.values()),
              by_mode=dict(collections.Counter(r['mode'] for r in cohort)),
              terminal=dict(collections.Counter(r['end'] or 'unobserved' for r in cohort)),
              practice_first=sum(r['practice'] for r in cohort), start_minVN=stamp(min(r['start'] for r in cohort)),
              start_maxVN=stamp(max(r['start'] for r in cohort))), skills=rows)
# Independent SQL aggregation on normalized outcomes; does not reuse Python per-skill groups.
c.execute('create temp table normalized(visitor text,mode text,n integer,skill text,outcome text,primary key(visitor,n)) without rowid')
c.executemany('insert into normalized values(?,?,?,?,?)', [(r['visitor'],r['mode'],n,q['skill'],q['outcome']) for r in cohort for n,q in r['q'].items()])
sql_first = c.execute('''with ordered as (select *,row_number() over(partition by visitor,skill order by n) rn from normalized)
select skill,count(*),sum(outcome='correct'),sum(outcome='wrong'),sum(outcome='skip'),sum(outcome='timeout') from ordered where rn=1 group by skill''').fetchall()
for skill,n,*counts in sql_first:
    s = next(x for x in rows if x['skill']==skill)
    assert (n,*counts)==(s['devices'],*(s['first'][k] for k in outcomes))
for skill,n,wrong,noncorrect in c.execute("select skill,count(distinct visitor),count(distinct case when outcome='wrong' then visitor end),count(distinct case when outcome<>'correct' then visitor end) from normalized group by skill"):
    s = next(x for x in rows if x['skill']==skill)
    assert (n,wrong,noncorrect)==(s['devices'],s['ever']['wrong'],s['ever']['any_noncorrect'])
assert sum(s['attempt_count'] for s in rows)==sum(total.values())
assert all(sum(s['first'].values())==s['devices'] for s in rows)
assert len(cohort)+len(gapped)+scope['conflict_excluded']==len(withinput)
result['checks'] = ['independent SQL earliest-start selection PASS', 'SQL first outcome every skill PASS', 'SQL distinct ever-wrong/noncorrect every skill PASS', 'cohort/outcome sums PASS', 'no missing skill or unknown outcome in retained cohort PASS']
(OUT/'aggregate.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in result.items() if k not in ['skills','schema']},ensure_ascii=False,indent=2))
for s in sorted(rows,key=lambda s:-(s['first_pct']['wrong'] or 0)):
    if s['devices']:
        print(s['skill'],s['name'],s['devices'],s['first'],s['ever_pct'])

"""Read-only single-account review. Identity and player-level outputs stay in work/."""
import argparse
import collections
import datetime as dt
import hashlib
import json
from pathlib import Path
import re
import sqlite3
import statistics
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[2]
TZ = ZoneInfo('Asia/Ho_Chi_Minh')

def vn(ms):
    return dt.datetime.fromtimestamp(ms / 1000, TZ).isoformat() if ms is not None else None

def quant(values, p):
    return sorted(values)[round((len(values) - 1) * p)] if values else None

def dump(path, obj):
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n')
    path.chmod(0o600)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--identity-file', required=True)
    parser.add_argument('--private-dir', required=True)
    args = parser.parse_args()
    identity = json.loads(Path(args.identity_file).read_text())
    uid = identity['id']
    private = Path(args.private_dir).resolve()
    assert private.is_relative_to(ROOT / 'work'), 'Private output must remain in ignored work/'
    private.mkdir(parents=True, exist_ok=True)
    private.chmod(0o700)
    db = sqlite3.connect((ROOT / 'work/analytics/latest.sqlite').as_uri() + '?mode=ro', uri=True)
    db.row_factory = sqlite3.Row
    manifest = json.loads(db.execute('SELECT json FROM analytics_manifest').fetchone()[0])
    tables = ['research_events', 'events', 'runs', 'sprint_mastery_attempts', 'research_flags', 'tower_receipts']
    schema = {table: [row['name'] for row in db.execute('PRAGMA table_info(' + table + ')')] for table in tables}
    assert all(schema.values()), 'Required table missing'
    assert not set(tables).intersection(manifest.get('missing', []))
    dump(private / 'manifest.json', manifest)
    dump(private / 'schema.json', schema)
    events = []
    for row in db.execute('SELECT * FROM research_events WHERE user_id=? ORDER BY occurred,received,event', (uid,)):
        e = dict(row)
        e['data'] = json.loads(e['data'])
        events.append(e)
    print(json.dumps({'phase': 'account-events-read', 'rows': len(events)}), flush=True)
    dump(private / 'events.json', events)
    runs = [dict(r) for r in db.execute('SELECT * FROM runs WHERE user_id=? ORDER BY created,id', (uid,))]
    attempts = [dict(r) for r in db.execute('SELECT * FROM sprint_mastery_attempts WHERE owner=? ORDER BY issued,ticket', ('u:' + uid,))]
    flags = [dict(r) for r in db.execute('SELECT * FROM research_flags')]
    legacy = [dict(r) for r in db.execute('SELECT * FROM events WHERE user_id=? ORDER BY created,id', (uid,))]
    receipts = [dict(r) for r in db.execute('SELECT * FROM tower_receipts WHERE user_id=?', (uid,))]
    for name, data in [('runs', runs), ('attempts', attempts), ('flags', flags), ('legacy-events', legacy), ('tower-receipts', receipts)]:
        dump(private / (name + '.json'), data)
    flagset = {r['identity'] for r in flags if r['is_test']}
    qa_path = ROOT / 'work/analytics/qa-test-identities.txt'
    qa = set(re.findall(r'\b[a-f0-9]{32}\b', qa_path.read_text())) if qa_path.exists() else set()
    visitors = {e['visitor'] for e in events if e['visitor']}
    visitor_users = collections.defaultdict(set)
    if visitors:
        ph = ','.join('?' for _ in visitors)
        for row in db.execute(f'SELECT DISTINCT visitor,user_id FROM research_events WHERE visitor IN ({ph}) AND user_id IS NOT NULL', sorted(visitors)):
            visitor_users[row['visitor']].add(row['user_id'])
    grouped = collections.defaultdict(list)
    for e in events:
        if e['play']:
            grouped[(e['visitor'], e['play'])].append(e)
    result = []
    for (visitor, play), es in grouped.items():
        qs = {}
        conflicts = []
        for e in es:
            for q in e['data'].get('questions', []):
                if q['n'] not in qs:
                    qs[q['n']] = {**q, 'eventOccurred': e['occurred'], 'eventReceived': e['received']}
                elif any(qs[q['n']].get(k) != q.get(k) for k in ['ms', 'outcome', 'skill', 'level', 'd']):
                    conflicts.append(q['n'])
        starts = [e for e in es if e['type'] == 'start']
        finishes = [e for e in es if e['type'] == 'finish']
        start = starts[0] if starts else None
        end = finishes[-1] if finishes else None
        questions = sorted(qs.values(), key=lambda q: q['n'])
        if not starts and not questions and not finishes:
            continue
        data = (start or es[0])['data']
        enddata = end['data'] if end else {}
        times = [q['ms'] for q in questions if q['outcome'] == 'correct']
        freezes = []
        regressions = []
        prior = None
        for e in es:
            d = e['data']
            if e['type'] not in ['start', 'heartbeat', 'combo_reach', 'finish']:
                continue
            if not all(isinstance(d.get(k), (int, float)) for k in ['activeMs', 'correct', 'ms']):
                continue
            if prior:
                pd = prior['data']
                if d['ms'] >= pd['ms'] and d['correct'] > pd['correct'] and d['activeMs'] == pd['activeMs']:
                    freezes.append({'fromCorrect': pd['correct'], 'toCorrect': d['correct'], 'visibleMs': d['activeMs'], 'clientElapsedMs': d['ms'] - pd['ms'], 'serverElapsedMs': e['received'] - prior['received']})
                if d['ms'] < pd['ms'] or d['correct'] < pd['correct']:
                    regressions.append(e['event'])
            prior = e
        test = any(x in flagset or x in qa for x in [uid, visitor, 'u:' + uid, 'g:' + visitor])
        result.append({'play': play, 'visitor': visitor, 'mode': (start or es[0])['mode'], 'tier': data.get('sprintTier'), 'rules': data.get('rules'), 'masteryVersion': data.get('masteryVersion'), 'ticket': data.get('masteryTicket'), 'startAtVN': vn(start['occurred']) if start else None, 'firstAtVN': vn(es[0]['occurred']), 'finish': bool(end), 'browser': data.get('browser'), 'test': test, 'sharedVisitorAccounts': len(visitor_users[visitor]), 'n': len(questions), 'correct': sum(q['outcome'] == 'correct' for q in questions), 'wrong': sum(q['outcome'] == 'wrong' for q in questions), 'skipped': sum(q['outcome'] == 'skip' for q in questions), 'timeout': sum(q['outcome'] == 'timeout' for q in questions), 'medianMs': statistics.median(times) if times else None, 'p10Ms': quant(times, .1), 'p90Ms': quant(times, .9), 'sumQuestionMs': sum(q['ms'] for q in questions), 'clientFinishMs': enddata.get('ms'), 'visibleFinishMs': enddata.get('activeMs'), 'acceptedInputs': enddata.get('acceptedInputs'), 'conflicts': len(conflicts), 'freezeGrowth': freezes, 'snapshotRegressions': regressions, 'questions': questions})
    verified = []
    for p in result:
        if p['mode'] != 'sprint' or not p['finish'] or p['test']:
            continue
        at = next((a for a in attempts if a['ticket'] == p['ticket']), None)
        run = next((r for r in runs if r['id'] == p['ticket']), None)
        duration_with_penalties = p['sumQuestionMs'] + 2000 * p['wrong'] + 3000 * p['skipped']
        ok = bool(at and run and p['correct'] == run['correct'] == 20 and p['conflicts'] == 0 and duration_with_penalties == at['duration'] == run['duration'] and at['tier'] == run['sprint_tier'] == p['tier'] and at['version'] == run['mastery_version'] == p['masteryVersion'])
        row = {'play': p['play'], 'tier': p['tier'], 'startAtVN': p['startAtVN'], 'matchedExactly': ok, 'durationMs': at['duration'] if at else None, 'serverElapsedMs': at['finished_at'] - at['activated'] if at and at['finished_at'] and at['activated'] else None, 'medianMs': p['medianMs'], 'p10Ms': p['p10Ms'], 'p90Ms': p['p90Ms']}
        verified.append(row)
    dump(private / 'plays.json', result)
    dump(private / 'verified-sprint.json', verified)
    usable = [p for p in result if not p['test']]
    # Match sprintTierLeaderboard: v3 finished attempts, including runs marked
    # ranked=0 for tiers 2–5; that legacy run flag does not control tier boards.
    eligible_attempts = [a for a in attempts if a['version'] == 'sprint-mastery-v3' and a['status'] == 'finished' and a['duration'] and a['duration'] > 0]
    tier_best = {str(t): min(a['duration'] for a in eligible_attempts if a['tier'] == t) for t in range(1, 6) if any(a['tier'] == t for a in eligible_attempts)}
    summary = {'snapshotAtVN': vn(manifest['snapshotAt']), 'lastReceivedAtVN': vn(manifest.get('lastReceivedAt')), 'sourceMissing': manifest.get('missing'), 'scope': 'one authenticated account; guest-only plays excluded', 'accountTestFlag': any(x in flagset or x in qa for x in [uid, 'u:' + uid]), 'researchRows': len(events), 'visitors': len(visitors), 'sharedVisitorCount': sum(len(u) > 1 for u in visitor_users.values()), 'plays': len(result), 'testPlaysExcluded': sum(p['test'] for p in result), 'playsByMode': dict(collections.Counter(p['mode'] for p in usable)), 'savedRuns': len(runs), 'runsByMode': dict(collections.Counter(r['mode'] for r in runs)), 'firstRunAtVN': vn(min((r['created'] for r in runs), default=None)), 'lastRunAtVN': vn(max((r['created'] for r in runs), default=None)), 'deduplicatedQuestions': sum(p['n'] for p in usable), 'correctQuestions': sum(p['correct'] for p in usable), 'wrongQuestions': sum(p['wrong'] for p in usable), 'skippedQuestions': sum(p['skipped'] for p in usable), 'timeoutQuestions': sum(p['timeout'] for p in usable), 'questionConflictObservations': sum(p['conflicts'] for p in usable), 'freezeGrowthIntervals': sum(len(p['freezeGrowth']) for p in usable), 'completedSprintPlays': len(verified), 'exactlyVerifiedSprintPlays': sum(v['matchedExactly'] for v in verified), 'questionsInCompletedSprintPlays': sum(p['n'] for p in usable if p['mode'] == 'sprint' and p['finish']), 'correctInCompletedSprintPlays': sum(p['correct'] for p in usable if p['mode'] == 'sprint' and p['finish']), 'bestSprintMsByTier': tier_best, 'finishedMasteryAttempts': sum(a['status'] == 'finished' for a in attempts), 'activatedMasteryAttempts': sum(a['activated'] is not None for a in attempts), 'legacyEventRows': len(legacy), 'rankedAuthoritativeTablesAvailable': bool(db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='ranked_matches'").fetchone())}
    assert sum(summary['playsByMode'].values()) == len(usable)
    assert summary['correctQuestions'] + summary['wrongQuestions'] + summary['skippedQuestions'] + summary['timeoutQuestions'] == summary['deduplicatedQuestions']
    dump(private / 'summary.json', summary)
    print(json.dumps(summary, ensure_ascii=False, indent=2), flush=True)

if __name__ == '__main__':
    main()

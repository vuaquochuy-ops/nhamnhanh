"""Count observed web starts without a ticket and domain migration outcomes, read-only."""
import argparse
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
import json
from pathlib import Path
import re
import sqlite3

VN = timezone(timedelta(hours=7))
OLD, NEW = "nham-nhanh.vercel.app", "nhamnhanh.com"
ROOT = Path(__file__).resolve().parents[2]
QA = ROOT / "work/analytics/qa-test-identities.txt"
DB = ROOT / "work/analytics/latest.sqlite"
KNOWN_SOURCES = {"live", "prefetch", "none"}
REASONS = {"timeout", "network", "server", "unavailable", "payload", "too_big", "expired",
           "redeem_network", "loop", "handoff", "standalone", "active_room", "failed_recently", "resync"}


def timestamp(ms):
    return datetime.fromtimestamp(ms / 1000, VN)


def count(rows):
    return {"events": len(rows), "visitors": len({r[0] for r in rows})}


def ticket_summary(rows):
    measured = [r for r in rows if r[2].get("ticketSource") in KNOWN_SOURCES]
    missing = [r for r in measured if r[2]["ticketSource"] == "none"]
    repeats = Counter(r[0] for r in missing)
    return {
        "starts": len(rows),
        "with_ticket_source": count(measured),
        "missing": count(missing),
        "missing_start_pct": round(100 * len(missing) / len(measured), 2) if measured else None,
        "affected_visitor_pct": round(100 * len(repeats) / len({r[0] for r in measured}), 2) if measured else None,
        "visitors_with_2plus_missing": sum(n >= 2 for n in repeats.values()),
        "missing_per_affected_visitor": {str(n): sum(value == n for value in repeats.values()) for n in sorted(set(repeats.values()))},
        "missing_by_reason": dict(Counter(r[2].get("ticketFailure", "unmeasured") for r in missing)),
    }


def grouped(rows, key):
    result = defaultdict(list)
    for row in rows:
        result[key(row)].append(row)
    return sorted(result.items())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--since", default="2026-11-09T00:40:00+07:00")
    parser.add_argument("--db", type=Path, default=DB)
    args = parser.parse_args()
    since = datetime.fromisoformat(args.since)
    if since.tzinfo is None:
        parser.error("--since must include a timezone")
    start = int(since.timestamp() * 1000)

    with sqlite3.connect(args.db.resolve().as_uri() + "?mode=ro", uri=True) as db:
        manifest = json.loads(db.execute("SELECT json FROM analytics_manifest").fetchone()[0])
        end = manifest["snapshotAt"]
        if start >= end:
            parser.error("snapshot does not cover this window")
        required = {
            "research_events": {"visitor", "user_id", "type", "mode", "device", "occurred", "received", "source", "data"},
            "research_flags": {"identity", "is_test"},
            "domain_moves": {"source_visitor", "destination_visitor", "created", "redeemed", "from_host", "to_host"},
        }
        for table, columns in required.items():
            found = {r[1] for r in db.execute(f"PRAGMA table_info({table})")}
            if not columns <= found:
                parser.error(f"{table} is missing required columns")
        excluded = {r[0] for r in db.execute("SELECT identity FROM research_flags WHERE is_test=1")}
        if QA.exists():
            excluded.update(re.findall(r"\b[0-9a-f]{32}\b", QA.read_text()))
        tickets, moves = [], []
        for visitor, account, kind, mode, device, occurred, host, payload in db.execute(
            """SELECT visitor,user_id,type,mode,device,occurred,json_extract(source,'$.host'),data
               FROM research_events
               WHERE occurred>=? AND occurred<? AND received<=?
               AND (type='domain_move' OR (type='start' AND mode IN ('sprint','blitz','zen')))
               AND json_extract(source,'$.host') IN (?,?)""",
            (start, end, end, OLD, NEW),
        ):
            if visitor in excluded or account in excluded:
                continue
            data = json.loads(payload)
            row = (visitor, timestamp(occurred), data, host, mode, device)
            (moves if kind == "domain_move" else tickets).append(row)

        # Give every created ticket the full 15-minute TTL before computing conversion.
        mature = [
            (src, redeemed) for src, dst, redeemed in db.execute(
                """SELECT source_visitor,destination_visitor,redeemed FROM domain_moves
                   WHERE created>=? AND created<=? AND from_host=? AND to_host=?""",
                (start, end - 15 * 60_000, OLD, NEW),
            ) if src not in excluded and dst not in excluded
        ]

    old_move_errors = [r for r in moves if r[3] == OLD and (
        r[2].get("moveAction") == "failed" or r[2].get("reason") in {"failed_recently", "too_big"}
    )]
    missing = {r[0] for r in tickets if r[2].get("ticketSource") == "none"}
    mature_known = {v for v, _ in mature if v}
    redeemed_known = {v for v, redeemed in mature if v and redeemed is not None}
    result = {
        "since_vn": since.astimezone(VN).isoformat(),
        "snapshot_vn": timestamp(end).isoformat(),
        "last_received_vn": timestamp(manifest["lastReceivedAt"]).isoformat(),
        "excluded_identities": len(excluded),
        "ticket_totals": ticket_summary(tickets),
        "ticket_by_day": {str(k): ticket_summary(v) for k, v in grouped(tickets, lambda r: r[1].date())},
        "ticket_by_host": {k: ticket_summary(v) for k, v in grouped(tickets, lambda r: r[3])},
        "ticket_by_mode": {k: ticket_summary(v) for k, v in grouped(tickets, lambda r: r[4])},
        "mobile_safari_ticket": ticket_summary([r for r in tickets if r[5] == "mobile" and r[2].get("browser") == "safari"]),
        "move_by_action_reason": {
            " / ".join(k): count(v) for k, v in grouped(
                moves, lambda r: (r[3], r[2].get("moveAction") or "unknown",
                                  r[2]["reason"] if r[2].get("reason") in REASONS else "—"))
        },
        "old_domain_move_errors": count(old_move_errors),
        "old_domain_move_errors_by_day": {str(k): count(v) for k, v in grouped(old_move_errors, lambda r: r[1].date())},
        "both_minimum_same_visitor": len(missing & {r[0] for r in old_move_errors}),
        "mature_move_tickets": {
            "created": len(mature),
            "redeemed": sum(redeemed is not None for _, redeemed in mature),
            "known_source_visitors": len(mature_known),
            "known_source_visitors_with_no_redeemed_ticket_in_window": len(mature_known - redeemed_known),
        },
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

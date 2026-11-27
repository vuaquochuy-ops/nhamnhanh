import type { DatabaseSync } from "node:sqlite";
import { RULESET, retriesInRules, type AnswerLog, type ModeId } from "../src/engine/modes";
import {
  MIN_POPULATION,
  NEW_RATING,
  NQ_VERSION,
  PROVISIONAL_BELOW,
  firstAttempts,
  isProvisional,
  nqOf,
  theoreticalTop,
  updateRating,
  type RatingState,
  type RatingView,
} from "../src/engine/rating";

/** NQ của người chơi đã đăng nhập: tính từ các ván chơi đơn xếp hạng đã được server chấm lại (xem docs/LEVEL_DESIGN_NQ.md). */

export function initRatings(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ratings(user_id TEXT PRIMARY KEY REFERENCES users(id), rho REAL NOT NULL, n INTEGER NOT NULL, updated INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS rating_history(id INTEGER PRIMARY KEY AUTOINCREMENT, user_id TEXT NOT NULL REFERENCES users(id), run_id TEXT, rho REAL NOT NULL, n INTEGER NOT NULL, version TEXT NOT NULL, created INTEGER NOT NULL, mode TEXT);
    CREATE INDEX IF NOT EXISTS rating_history_user ON rating_history(user_id, created);
    CREATE INDEX IF NOT EXISTS ratings_rho ON ratings(n, rho);`);
  // Bảng cũ (trước khi Sprint / Leo tháp tính NQ) chưa có cột chế độ
  try { db.exec("ALTER TABLE rating_history ADD COLUMN mode TEXT"); } catch { /* đã có */ }
}

/**
 * Vị trí của một người so với những người đã ổn định (đủ câu): hạng thật trên bảng, và "Top %" — từ người chơi thật nếu
 * đủ đông, nếu không thì ước tính theo thang NQ. Người còn "đang ước lượng" thì chưa có gì.
 */
function standing(db: DatabaseSync, state: RatingState): Pick<RatingView, "top" | "topKind" | "rank" | "rankTotal"> {
  if (isProvisional(state.n)) return { top: null, topKind: null, rank: null, rankTotal: null };
  const row = db
    .prepare("SELECT COUNT(*) AS total, COALESCE(SUM(CASE WHEN rho > ? THEN 1 ELSE 0 END), 0) AS higher FROM ratings WHERE n >= ?")
    .get(state.rho, PROVISIONAL_BELOW) as { total: number; higher: number };
  const rank = row.higher + 1;
  if (row.total >= MIN_POPULATION) {
    return { top: (100 * rank) / row.total, topKind: "players", rank, rankTotal: row.total };
  }
  return { top: theoreticalTop(nqOf(state.rho)), topKind: "estimate", rank, rankTotal: row.total };
}

function view(db: DatabaseSync, state: RatingState, delta: number | null): RatingView {
  return {
    nq: Math.round(nqOf(state.rho)),
    delta,
    ...standing(db, state),
    provisional: isProvisional(state.n),
    n: state.n,
    source: "server",
  };
}

/** Cập nhật NQ sau một ván đã xác thực (Blitz, Sprint hoặc Leo tháp). Gọi BÊN TRONG giao dịch đã lưu ván. */
export function applyRatedRun(db: DatabaseSync, userId: string, runId: string, log: AnswerLog[], mode: ModeId, now = Date.now(), rules = RULESET[mode]): RatingView | null {
  return applyRatedChunks(db,userId,runId,[log],mode,now,rules);
}
/** Replay chunks are processed in order with the same per-answer rating update. */
export function applyRatedChunks(db:DatabaseSync,userId:string,runId:string,chunks:Iterable<AnswerLog[]>,mode:ModeId,now=Date.now(),rules=RULESET[mode]):RatingView|null{
  const row = db.prepare("SELECT rho, n FROM ratings WHERE user_id=?").get(userId) as RatingState | undefined;
  const before = row ?? NEW_RATING;
  let after=before;
  for(const chunk of chunks)after=updateRating(after,firstAttempts(chunk,retriesInRules(mode,rules)));
  if(after.n===before.n)return null;
  db.prepare(
    "INSERT INTO ratings(user_id,rho,n,updated) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET rho=excluded.rho, n=excluded.n, updated=excluded.updated",
  ).run(userId, after.rho, after.n, now);
  db.prepare("INSERT INTO rating_history(user_id,run_id,rho,n,version,created,mode) VALUES(?,?,?,?,?,?,?)").run(
    userId,
    runId,
    after.rho,
    after.n,
    NQ_VERSION,
    now,
    mode,
  );
  const delta = row ? Math.round(nqOf(after.rho)) - Math.round(nqOf(before.rho)) : null;
  return view(db, after, delta);
}

/** NQ hiện tại của một người (cho /api/me): kèm thay đổi so với ~1 tuần trước nếu đã chơi đủ lâu. */
export function currentRating(db: DatabaseSync, userId: string, now = Date.now()): (RatingView & { weekDelta: number | null }) | null {
  const row = db.prepare("SELECT rho, n FROM ratings WHERE user_id=?").get(userId) as RatingState | undefined;
  if (!row) return null;
  const old = db
    .prepare("SELECT rho FROM rating_history WHERE user_id=? AND created<=? ORDER BY created DESC, id DESC LIMIT 1")
    .get(userId, now - 7 * 86400000) as { rho: number } | undefined;
  const weekDelta = old ? Math.round(nqOf(row.rho)) - Math.round(nqOf(old.rho)) : null;
  return { ...view(db, row, null), weekDelta };
}

export interface NqBoardRow {
  id: string;
  username: string;
  name: string;
  /** NQ đã làm tròn */
  value: number;
  /** số ván đã được tính vào NQ (Blitz, Sprint, Leo tháp) */
  plays: number;
}

export interface NqBoard {
  rows: NqBoardRow[];
  /** số người trên bảng (đã ổn định) */
  total: number;
  /** cần bao nhiêu câu để được vào bảng */
  minQuestions: number;
  /** vị trí của người đang xem (nếu đã đăng nhập và có NQ) */
  me: { nq: number; n: number; provisional: boolean; rank: number | null } | null;
}

/** Bảng xếp hạng NQ: chỉ người đã đăng nhập và đã chơi đủ câu (NQ của người mới còn nhiễu nên chưa xếp). */
export function nqLeaderboard(db: DatabaseSync, viewerId: string | null | undefined, limit = 50): NqBoard {
  const rows = db
    .prepare(
      `SELECT u.id, u.username, u.name, r.rho,
              (SELECT COUNT(*) FROM rating_history h WHERE h.user_id=u.id) AS plays
       FROM ratings r JOIN users u ON u.id=r.user_id
       WHERE r.n >= ? ORDER BY r.rho DESC, u.username ASC LIMIT ?`,
    )
    .all(PROVISIONAL_BELOW, limit) as (Omit<NqBoardRow, "value"> & { rho: number })[];
  const total = (db.prepare("SELECT COUNT(*) AS n FROM ratings WHERE n >= ?").get(PROVISIONAL_BELOW) as { n: number }).n;
  let me: NqBoard["me"] = null;
  if (viewerId) {
    const mine = db.prepare("SELECT rho, n FROM ratings WHERE user_id=?").get(viewerId) as RatingState | undefined;
    if (mine) {
      const settled = !isProvisional(mine.n);
      const higher = settled
        ? ((db.prepare("SELECT COUNT(*) AS n FROM ratings WHERE n >= ? AND rho > ?").get(PROVISIONAL_BELOW, mine.rho) as { n: number }).n)
        : 0;
      me = { nq: Math.round(nqOf(mine.rho)), n: mine.n, provisional: !settled, rank: settled ? higher + 1 : null };
    }
  }
  return {
    rows: rows.map((r) => ({ id: r.id, username: r.username, name: r.name, value: Math.round(nqOf(r.rho)), plays: r.plays })),
    total,
    minQuestions: PROVISIONAL_BELOW,
    me,
  };
}

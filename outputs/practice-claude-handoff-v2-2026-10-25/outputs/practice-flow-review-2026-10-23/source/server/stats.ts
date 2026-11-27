import type { DatabaseSync } from "node:sqlite";
import { SKILLS } from "../src/engine/skills";
import { MIN_POPULATION, NQ_VERSION, PROVISIONAL_BELOW, isProvisional, nqOf } from "../src/engine/rating";

/** Số liệu cho trang /admin: lượt đến, lượt mở web, lượt chơi theo từng người (khách + tài khoản). */
export function adminStats(db: DatabaseSync) {
  const one = (sql: string) => (db.prepare(sql).get() as { n: number }).n;
  const totals = {
    visits: one("SELECT COUNT(*) n FROM events WHERE type='visit'"),
    visitors: one("SELECT COUNT(DISTINCT visitor) n FROM events"),
    accounts: one("SELECT COUNT(*) n FROM users"),
    starts: one("SELECT COUNT(*) n FROM events WHERE type='start'"),
    finishes: one("SELECT COUNT(*) n FROM events WHERE type='finish'"),
  };
  // Ngày tính theo giờ Việt Nam (UTC+7)
  const days = db
    .prepare(
      `SELECT date(created/1000,'unixepoch','+7 hours') AS day,
              COUNT(DISTINCT visitor) AS visitors,
              SUM(type='visit') AS visits,
              SUM(type='start') AS starts,
              SUM(type='finish') AS finishes
       FROM events WHERE created>? GROUP BY day ORDER BY day DESC`,
    )
    .all(Date.now() - 30 * 86400000);
  const rows = db
    .prepare(
      `SELECT visitor, GROUP_CONCAT(DISTINCT user_id) AS uids,
              SUM(type='visit') AS visits, SUM(type='start') AS starts, SUM(type='finish') AS finishes,
              MIN(created) AS first, MAX(created) AS last
       FROM events GROUP BY visitor ORDER BY last DESC LIMIT 500`,
    )
    .all() as any[];
  const names = new Map(
    (db.prepare("SELECT id, username FROM users").all() as any[]).map((u) => [
      u.id,
      u.username as string,
    ]),
  );
  const visitors = rows.map((r) => ({
    visitor: String(r.visitor).slice(0, 8),
    accounts: String(r.uids || "")
      .split(",")
      .filter(Boolean)
      .map((id) => names.get(id) ?? "?"),
    visits: r.visits,
    starts: r.starts,
    finishes: r.finishes,
    first: r.first,
    last: r.last,
  }));
  const accounts = db
    .prepare(
      `SELECT u.username, u.name,
              (SELECT COUNT(*) FROM events e WHERE e.user_id=u.id AND e.type='start') AS starts,
              (SELECT COUNT(*) FROM runs r WHERE r.user_id=u.id) AS saved_runs,
              (SELECT MAX(created) FROM events e WHERE e.user_id=u.id) AS last
       FROM users u ORDER BY last DESC`,
    )
    .all();
  // Mỗi chế độ: chơi bao nhiêu, bao nhiêu % chơi xong, thời gian chơi, bỏ giữa chừng ở giây nào
  const modes = db
    .prepare(
      `SELECT mode,
              SUM(type='start') AS starts,
              SUM(type='finish') AS finishes,
              SUM(type='quit') AS quits,
              COUNT(DISTINCT CASE WHEN type='start' THEN visitor END) AS players,
              ROUND(SUM(CASE WHEN type IN('finish','quit') THEN ms END)/1000.0) AS total_sec,
              ROUND(AVG(CASE WHEN type='finish' THEN ms END)/1000.0,1) AS avg_finish_sec,
              ROUND(AVG(CASE WHEN type='quit' THEN ms END)/1000.0,1) AS avg_quit_sec,
              ROUND(AVG(CASE WHEN type='quit' THEN correct END),1) AS avg_quit_correct
       FROM events WHERE mode IS NOT NULL GROUP BY mode ORDER BY starts DESC`,
    )
    .all();
  // Chế độ của lần bấm chơi cuối cùng của mỗi thiết bị = chế độ chơi gần nhất trước khi rời
  const lastMode = db
    .prepare(
      `SELECT mode, COUNT(*) AS visitors FROM (
         SELECT visitor, mode, MAX(created) FROM events WHERE type='start' AND mode IS NOT NULL GROUP BY visitor
       ) GROUP BY mode ORDER BY visitors DESC`,
    )
    .all();
  // Zen: các ván kết thúc ở tầng nào (xong hoặc bỏ) — tầng nào là "bức tường"
  const zenFloors = db
    .prepare(
      `SELECT floor, SUM(type='finish') AS finished, SUM(type='quit') AS quit
       FROM events WHERE mode='zen' AND floor IS NOT NULL AND type IN('finish','quit')
       GROUP BY floor ORDER BY floor`,
    )
    .all();
  const devices = db
    .prepare(
      `SELECT device, COUNT(DISTINCT visitor) AS visitors, COUNT(*) AS visits
       FROM events WHERE type='visit' AND device IS NOT NULL GROUP BY device`,
    )
    .all();
  const per = db
    .prepare(
      `SELECT SUM(s=0) AS opened_only, SUM(s=1) AS one_play, SUM(s>=2) AS repeat_play, SUM(days>=2) AS came_back
       FROM (SELECT visitor,
                    SUM(type='start') AS s,
                    COUNT(DISTINCT CASE WHEN type='start' THEN date(created/1000,'unixepoch','+7 hours') END) AS days
             FROM events GROUP BY visitor)`,
    )
    .get();
  // Blitz: level cao nhất đạt được mỗi ván (thang 1–100), gom theo mốc 10 level — để chỉnh tốc độ leo
  const blitzLevels = db
    .prepare(
      `SELECT (level/10)*10 AS bucket, COUNT(*) AS runs FROM events
       WHERE type='finish' AND mode='blitz' AND level IS NOT NULL GROUP BY bucket ORDER BY bucket`,
    )
    .all();
  const blitzSummary = db
    .prepare(
      `SELECT COUNT(*) AS runs, ROUND(AVG(level),1) AS avg_level, MAX(level) AS max_level,
              ROUND(AVG(correct),1) AS avg_correct, ROUND(AVG(wrong),1) AS avg_wrong
       FROM events WHERE type='finish' AND mode='blitz' AND level IS NOT NULL`,
    )
    .get();
  // Theo từng dạng câu: số lần thử, tỉ lệ đúng, tỉ lệ bỏ qua, trung vị thời gian của câu đúng ngay lần đầu,
  // và so với độ khó ước lượng d (giây) — tỉ lệ ≠ 1 nghĩa là d đang lệch so với thực tế
  const rows2 = db
    .prepare("SELECT skill, n, ok, sk, ms FROM skill_stats ORDER BY id DESC LIMIT 50000")
    .all() as any[];
  const bySkill = new Map<string, { n: number; ok: number; sk: number; ms: number[] }>();
  for (const r of rows2) {
    const a = bySkill.get(r.skill) ?? { n: 0, ok: 0, sk: 0, ms: [] };
    a.n += r.n;
    a.ok += r.ok;
    a.sk += r.sk;
    try { a.ms.push(...(JSON.parse(r.ms) as number[])); } catch { /* bỏ qua dòng hỏng */ }
    bySkill.set(r.skill, a);
  }
  const median = (xs: number[]) => {
    if (!xs.length) return null;
    const v = [...xs].sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)];
  };
  const skills = SKILLS.map((k) => {
    const a = bySkill.get(k.id);
    const med = a ? median(a.ms) : null;
    return {
      id: k.id,
      name: k.name,
      d: k.d,
      n: a?.n ?? 0,
      accuracy: a && a.n ? Math.round((100 * a.ok) / a.n) : null,
      skipped: a && a.n ? Math.round((100 * a.sk) / a.n) : null,
      median: med === null ? null : Math.round(med / 100) / 10,
      ratio: med === null ? null : Math.round((med / 1000 / k.d) * 100) / 100,
    };
  });
  // NQ của người chơi đã đăng nhập: phân bố theo mốc 10 điểm (để hiệu chỉnh bảng quy đổi), tách người còn "đang ước lượng"
  const rated = db.prepare("SELECT rho, n FROM ratings").all() as { rho: number; n: number }[];
  const bucketMap = new Map<number, { settled: number; provisional: number }>();
  for (const r of rated) {
    const b = Math.floor(nqOf(r.rho) / 10) * 10;
    const cur = bucketMap.get(b) ?? { settled: 0, provisional: 0 };
    if (isProvisional(r.n)) cur.provisional++;
    else cur.settled++;
    bucketMap.set(b, cur);
  }
  const nqBuckets = [...bucketMap.entries()].sort((a, b) => a[0] - b[0]).map(([bucket, v]) => ({ bucket, ...v }));
  const settledCount = rated.filter((r) => !isProvisional(r.n)).length;
  const nqSummary = {
    version: NQ_VERSION,
    rated: rated.length,
    settled: settledCount,
    needForRealTop: MIN_POPULATION,
    provisionalBelow: PROVISIONAL_BELOW,
  };
  return { totals, days, visitors, accounts, modes, lastMode, zenFloors, devices, funnel: per, blitzLevels, blitzSummary, skills, nqBuckets, nqSummary };
}

/** Trang xem số liệu. Không chứa dữ liệu; nhập khoá để tải. Mọi chữ do người dùng đặt đều đi qua textContent. */
export const LEGACY_ADMIN_HTML = `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nhẩm Nhanh · Số liệu</title>
<style>body{font:14px system-ui;margin:16px;color:#1b2a5c}table{border-collapse:collapse;margin:8px 0 24px}td,th{border:1px solid #c9d2ee;padding:4px 8px;text-align:right}th{background:#fff3a3}td:first-child,th:first-child{text-align:left}h2{margin:16px 0 0}input{padding:6px}</style>
<h1>Nhẩm Nhanh · Số liệu</h1>
<form id=f><input id=k type=password placeholder="Khoá quản trị" autocomplete=off> <button>Xem</button> <span id=m></span></form><div id=o></div>
<script>
const modeName=m=>({sprint:"Nước Rút",blitz:"Cháy Não",zen:"Leo Tới Nóc",versus:"Đấu 1v1",group:"Đua nhóm"})[m]||m;
const o=document.getElementById('o'),m=document.getElementById('m');
const t=(h,rows)=>{const e=document.createElement('table');const r=e.insertRow();h.forEach(x=>{const c=document.createElement('th');c.textContent=x;r.appendChild(c)});rows.forEach(a=>{const r=e.insertRow();a.forEach(x=>{r.insertCell().textContent=x==null?'':x})});return e};
const d=n=>n?new Date(n).toLocaleString('vi-VN'):'';
const s=(x,txt)=>{const e=document.createElement('h2');e.textContent=txt;o.append(e,x)};
document.getElementById('f').onsubmit=async ev=>{ev.preventDefault();m.textContent='Đang tải…';
 const r=await fetch('/api/admin/stats',{headers:{Authorization:'Bearer '+document.getElementById('k').value}});
 if(!r.ok){m.textContent=r.status===404?'Sai khoá hoặc chưa bật.':r.status===429?'Đạt giới hạn tải báo cáo. Hãy thử lại sau.':'Báo cáo cũ chưa tải được (HTTP '+r.status+').';return}m.textContent='';const j=await r.json();o.textContent='';
 s(t(['Lượt mở web','Người đến (thiết bị)','Tài khoản','Lượt bắt đầu chơi','Lượt chơi xong'],[[j.totals.visits,j.totals.visitors,j.totals.accounts,j.totals.starts,j.totals.finishes]]),'Tổng');
 s(t(['Mở web rồi đi (chưa chơi)','Chơi đúng 1 ván','Chơi từ 2 ván','Quay lại ngày khác'],[[j.funnel.opened_only,j.funnel.one_play,j.funnel.repeat_play,j.funnel.came_back]]),'Người chơi (thiết bị)');
 s(t(['Chế độ','Lượt chơi','Số người','Chơi xong','Bỏ giữa chừng','% chơi xong','Tổng giây chơi','TB giây/ván xong','TB giây khi bỏ','TB câu đúng khi bỏ'],j.modes.map(x=>[modeName(x.mode),x.starts,x.players,x.finishes,x.quits,x.starts?Math.round(100*x.finishes/x.starts)+'%':'',x.total_sec,x.avg_finish_sec,x.avg_quit_sec,x.avg_quit_correct])),'Từng chế độ');
 s(t(['Chế độ','Số người bấm chơi lần cuối ở đây'],j.lastMode.map(x=>[modeName(x.mode),x.visitors])),'Chế độ chơi gần nhất trước khi rời');
 s(t(['Tầng','Kết thúc (hết tim/xong)','Bỏ giữa chừng'],j.zenFloors.map(x=>[x.floor,x.finished,x.quit])),'Leo Tới Nóc: ván dừng ở tầng nào');
 s(t(['Thiết bị','Người','Lượt mở'],j.devices.map(x=>[x.device==='mobile'?'Điện thoại':'Máy tính',x.visitors,x.visits])),'Thiết bị');
 s(t(['Bảng quy đổi','Người có NQ','Đã ổn định (đủ câu)','Cần để top % tính từ người thật','Số câu để hết "đang ước lượng"'],[[j.nqSummary.version,j.nqSummary.rated,j.nqSummary.settled,j.nqSummary.needForRealTop,j.nqSummary.provisionalBelow]]),'NQ: tổng quan (người đã đăng nhập)');
 s(t(['NQ','Đã ổn định','Đang ước lượng'],j.nqBuckets.map(x=>[x.bucket+'–'+(x.bucket+9),x.settled,x.provisional])),'NQ: phân bố (dùng để hiệu chỉnh bảng quy đổi)');
 s(t(['Ván Cháy Não (tính level)','Level cao nhất TB','Level cao nhất của 1 ván','Câu đúng TB','Câu sai TB'],[[j.blitzSummary.runs,j.blitzSummary.avg_level,j.blitzSummary.max_level,j.blitzSummary.avg_correct,j.blitzSummary.avg_wrong]]),'Cháy Não: tốc độ leo');
 s(t(['Level cao nhất đạt được','Số ván'],j.blitzLevels.map(x=>[(x.bucket>=100?'100':x.bucket+'–'+(x.bucket+9)),x.runs])),'Cháy Não: phân bố level cao nhất (nhiều ván dừng ở đâu)');
 s(t(['Mã','Dạng câu','d ước lượng (s)','Số lần thử','% đúng','% bỏ qua','Trung vị đo được (s)','Đo / ước lượng'],j.skills.map(x=>[x.id,x.name,x.d,x.n,x.accuracy,x.skipped,x.median,x.ratio])),'Dạng câu: độ khó ước lượng so với đo được (tỉ lệ > 1 = khó hơn dự đoán)');
 s(t(['Ngày','Người đến','Lượt mở','Bắt đầu chơi','Chơi xong'],j.days.map(x=>[x.day,x.visitors,x.visits,x.starts,x.finishes])),'30 ngày gần nhất');
 s(t(['Tài khoản','Tên','Bắt đầu chơi','Ván đã lưu','Lần cuối'],j.accounts.map(x=>[x.username,x.name,x.starts,x.saved_runs,d(x.last)])),'Người đã đăng ký');
 s(t(['Thiết bị','Tài khoản','Lượt mở','Bắt đầu chơi','Chơi xong','Lần đầu','Lần cuối'],j.visitors.map(x=>[x.visitor,x.accounts.join(', ')||'khách',x.visits,x.starts,x.finishes,d(x.first),d(x.last)])),'Từng thiết bị (khách + người đã đăng ký)')};
</script></html>`;

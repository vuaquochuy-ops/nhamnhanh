-- Theo dõi chuyển nhà sau khi bật. Mở read-only: sqlite3 'file:work/analytics/latest.sqlite?mode=ro' < outputs/domain-migration-2026-11-06/go-live/monitor.sql
-- Đổi mốc bật (ms epoch) ở dòng dưới trước khi chạy.
CREATE TEMP TABLE m AS SELECT 0 AS t0;  -- <-- thay 0 bằng mốc bật cờ
.headers on
SELECT 'Vé (domain_moves)' x, count(*) tao, sum(redeemed IS NOT NULL) doi_xong, sum(login) co_dang_nhap, sum(login_carried) mang_dang_nhap FROM domain_moves, m WHERE created>=t0;
SELECT 'Sự kiện domain_move' x, json_extract(data,'$.moveAction') hanh_dong, json_extract(data,'$.moveKind') loai, coalesce(json_extract(data,'$.reason'),'') ly_do, count(*) luot, count(DISTINCT visitor) thiet_bi FROM research_events, m WHERE type='domain_move' AND occurred>=t0 GROUP BY 2,3,4 ORDER BY 5 DESC;
SELECT 'Thiết bị theo domain' x, coalesce(json_extract(source,'$.host'),'(none)') host, count(DISTINCT visitor) thiet_bi FROM research_events, m WHERE occurred>=t0 GROUP BY 2;
SELECT 'Trùng mã sự kiện' x, count(*)-count(DISTINCT event) trung FROM research_events, m WHERE received>=t0;
SELECT 'Thời gian chuyển (ms)' x, count(*) n, min(json_extract(data,'$.moveElapsedMs')) min, max(json_extract(data,'$.moveElapsedMs')) max FROM research_events, m WHERE type='domain_move' AND json_extract(data,'$.moveAction')='redeemed' AND occurred>=t0;

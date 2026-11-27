/**
 * Danh hiệu sau mỗi ván: Học sinh lớp 1 → … → lớp 12 → Thủ khoa → Thần đồng → Máy tính người.
 *
 * Đây là DANH HIỆU TRONG GAME, không phải kết quả kiểm tra thật. Nó dựa trên "chỉ số nhẩm":
 *   (tổng trọng số các câu đúng) / số phút × (độ chính xác)²
 * Câu khó nặng ký hơn câu dễ (câu Siêu khó tính gấp 4,6 lần câu Dễ), nên Sprint và Blitz
 * dùng chung được một thang. Các ngưỡng dưới đây là ước lượng ban đầu — khi có bảng xếp hạng
 * với dữ liệu thật, nên chỉnh lại theo phân bố điểm của người chơi.
 */
import type { RunResult } from './modes';

/** Trọng số theo độ khó của câu: Dễ → Siêu khó */
const DIFF_WEIGHT = [1, 1.45, 2.0, 2.7, 3.4];

export interface Title {
  name: string;
  /** Dòng nhận xét vui dưới danh hiệu */
  caption: string;
  /** Chỉ số nhẩm tối thiểu để đạt danh hiệu này */
  min: number;
  /** Bậc cao (Thủ khoa trở lên) được tô màu khác */
  elite?: boolean;
}

export const TITLES: Title[] = [
  { name: 'Học sinh lớp 1', min: 0, caption: 'Mới làm quen với phép tính. Chơi thêm vài ván là lên lớp ngay!' },
  { name: 'Học sinh lớp 2', min: 4, caption: 'Ôn lại bảng cửu chương một chút nhé 😄' },
  { name: 'Học sinh lớp 3', min: 6, caption: 'Đã vững cộng trừ, giờ tăng tốc thôi.' },
  { name: 'Học sinh lớp 4', min: 8, caption: 'Tiến bộ rõ rệt. Cố giữ combo lâu hơn!' },
  { name: 'Học sinh lớp 5', min: 10, caption: 'Đủ sức thi học sinh giỏi cấp trường.' },
  { name: 'Học sinh lớp 6', min: 12, caption: 'Nhẩm nhanh hơn khối người rồi đấy.' },
  { name: 'Học sinh lớp 7', min: 14.5, caption: 'Tay nhanh, đầu còn nhanh hơn.' },
  { name: 'Học sinh lớp 8', min: 17, caption: 'Bắt đầu có dáng dân chuyên Toán.' },
  { name: 'Học sinh lớp 9', min: 20, caption: 'Đầu óc nhạy bén thật sự.' },
  { name: 'Học sinh lớp 10', min: 23, caption: 'Nhẩm như máy, sai rất ít.' },
  { name: 'Học sinh lớp 11', min: 26.5, caption: 'Hiếm ai theo kịp tốc độ này.' },
  { name: 'Học sinh lớp 12', min: 30, caption: 'Chỉ còn một bước nữa là Thủ khoa.' },
  { name: 'Thủ khoa', min: 36, caption: 'Đứng đầu cả khối. Bạn bè nên dè chừng.', elite: true },
  { name: 'Thần đồng', min: 48, caption: 'Tốc độ này không phải ai cũng tin.', elite: true },
  { name: 'Máy tính người', min: 65, caption: 'Có chắc bạn không phải là máy tính?', elite: true },
];

/** Quá ít câu đúng thì không đủ dữ liệu để xếp danh hiệu.
 * (Sprint và Blitz luôn chơi trọn vẹn — thoát giữa chừng thì không có kết quả — nên không cần giới hạn thời gian.) */
const MIN_CORRECT = 4;

export function computeRating(r: RunResult): number | null {
  if (r.mode === 'zen') return null;
  if (r.durationMs <= 0 || r.correct < MIN_CORRECT) return null;
  let weight = 0;
  for (const e of r.log) {
    // Sprint/Blitz dùng trọng số từ d, tránh nhảy danh hiệu theo bậc 1–5.
    if (e.correct) weight += e.skill !== undefined && e.d !== undefined ? 0.75 * e.d : DIFF_WEIGHT[Math.min(Math.max(e.level ?? 1, 1), 5) - 1];
  }
  const total = r.correct + r.wrong;
  const acc = total === 0 ? 0 : r.correct / total;
  const minutes = r.durationMs / 60_000;
  return (weight / minutes) * acc * acc;
}

export function titleIndexFor(rating: number): number {
  let idx = 0;
  for (let i = 0; i < TITLES.length; i++) if (rating >= TITLES[i].min) idx = i;
  return idx;
}

export interface TitleResult {
  index: number;
  title: Title;
  rating: number;
  next: Title | null;
  /** 0..1: đã đi được bao xa tới danh hiệu tiếp theo */
  progressToNext: number;
}

export function titleFor(r: RunResult): TitleResult | null {
  const rating = computeRating(r);
  if (rating === null) return null;
  const index = titleIndexFor(rating);
  const title = TITLES[index];
  const next = TITLES[index + 1] ?? null;
  const progressToNext = next ? (rating - title.min) / (next.min - title.min) : 1;
  return { index, title, rating, next, progressToNext: Math.max(0, Math.min(1, progressToNext)) };
}

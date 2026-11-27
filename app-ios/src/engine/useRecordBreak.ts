import { useEffect, useRef, useState } from 'react';
import type { ModeId } from './modes';

/**
 * Phát hiện đúng lúc điểm của ván đang chơi VƯỢT kỷ lục cũ (Blitz, Leo tháp) → hiệu ứng "VÃI!".
 * Trả về 0 cho tới khi phá kỷ lục, rồi là 1 (chỉ một lần mỗi ván). Không có kỷ lục cũ (người mới) thì không bắn:
 * kỷ lục đầu tiên để màn hình kết quả lo. Sprint không dùng (kỷ lục là thời gian, chỉ biết khi xong ván).
 */
export function useRecordBreak(mode: ModeId, score: number, best: number | null | undefined, active: boolean): number {
  const [id, setId] = useState(0);
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current || !active || mode === 'sprint') return;
    if (best == null || best <= 0) return;
    if (score > best) {
      fired.current = true;
      setId(1);
    }
  }, [score, best, active, mode]);
  return id;
}

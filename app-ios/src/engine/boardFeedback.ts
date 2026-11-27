export interface BoardFeedback {
  energyDelta?:number;
  /** Tăng mỗi lần chấm một câu */
  id: number;
  kind: 'none' | 'correct' | 'wrong' | 'skip';
  /** Phản hồi thuộc câu trước; không tô đỏ hay rung ô nhập của câu mới. */
  advanced?: boolean;
  reason?: 'wrong' | 'skip' | 'timeout';
  answer?: string;
  penalty?: string;
  prevCombo: number;
  milestone: boolean;
  points: number;
  /** Mốc tốc độ của câu vừa đúng (-1 nếu sai / chưa có) */
  tier: number;
  /** Chữ hậu quả bật lên cạnh ô đáp án: "+48" (xanh) hoặc "+2s" / "−20" (đỏ) */
  pop: { text: string; bad: boolean } | null;
  /** Zen: vừa lên cấp hành trình */
  levelUp?: { level: number; title: string; unlock?: string } | null;
}


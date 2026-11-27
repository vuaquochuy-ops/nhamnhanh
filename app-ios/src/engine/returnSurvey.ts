/** Lý do của lần quay lại thực tế, tách khỏi động lực thử game trong khảo sát A. */
export const RETURN_SURVEY_VERSION = 'return-v1';
export const RETURN_REASONS = [
  ['record', 'Muốn vượt thành tích của mình'],
  ['unfinished', 'Muốn vượt mốc hoặc thử thách còn dang dở'],
  ['social', 'Có người rủ hoặc muốn đấu với bạn bè'],
  ['break', 'Muốn giải trí, tỉnh đầu hoặc bớt lướt mạng'],
  ['practice', 'Muốn luyện tính nhẩm'],
  ['reminded', 'Thấy bài đăng hoặc được nhắc nên vào lại'],
  ['no_goal', 'Tiện mở chơi thôi, không có mục tiêu cụ thể'],
  ['other', 'Lý do khác'],
] as const;
export type ReturnReason = typeof RETURN_REASONS[number][0];
export interface ReturnSurveyReply { eligible: boolean; id?: string; choices?: string[]; ok?: boolean; }

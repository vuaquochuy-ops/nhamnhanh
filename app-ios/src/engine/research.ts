/** Phiên bản đo hành vi; độc lập với luật chấm điểm của game. */
export const TRACKING_VERSION = 'distribution-v1';
export const SURVEY_VERSION = 'A1';
export const AGES = [
  ['under18', 'Dưới 18'], ['18_19', '18–19'], ['20_24', '20–24'],
  ['25_29', '25–29'], ['30plus', 'Từ 30'], ['private', 'Không muốn trả lời'],
] as const;
export const MOTIVES = [
  ['mastery', 'Thử sức, chinh phục'], ['social', 'Đấu với bạn bè'],
  ['short_fun', 'Giải trí vài phút'], ['less_scrolling', 'Giải trí có dùng đầu óc, thay cho lướt mạng'],
  ['practice', 'Luyện tính nhẩm'], ['curious', 'Tò mò / khác'],
] as const;
export interface Attribution {
  link?: string;
  arrival?: string;
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
}
/** Chỉ giữ trường nguồn được phép; không gửi nguyên URL chứa lời thách đấu. */
export function readAttribution(search: string): Attribution {
  const p = new URLSearchParams(search);
  const out: Attribution = {};
  for (const [key, param] of Object.entries({ link: 'ref', arrival: 'arrival', source: 'utm_source',
    medium: 'utm_medium', campaign: 'utm_campaign', content: 'utm_content' })) {
    const value = p.get(param)?.trim().slice(0, 120);
    if (value)
      (out as Record<string, string>)[key] = value;
  }
  return out;
}
/** Link vào chơi chỉ chấp nhận chế độ được hỗ trợ, không tự chạy từ tham số khác. */
export function readEntryMode(search: string): 'sprint' | 'blitz' | null {
  const mode = new URLSearchParams(search).get('mode');
  return mode === 'sprint' || mode === 'blitz' ? mode : null;
}
export const vietnamDay = (ms: number) => new Date(ms + 7 * 3600000).toISOString().slice(0, 10);

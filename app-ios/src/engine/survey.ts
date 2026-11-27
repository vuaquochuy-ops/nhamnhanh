/** Khảo sát A mở rộng; giữ nguyên A1 để không mất dữ liệu hay đặt lại số lần mời. */
export const FEEDBACK_SURVEY_VERSION = 'A2';
export const SURVEY_DIMENSIONS = [
  { key: 'fun', name: 'Thú vị', question: 'Bạn thấy ván vừa rồi thú vị đến mức nào?', choices: ['Rất chán', 'Hơi chán', 'Bình thường', 'Thú vị', 'Rất thú vị'] },
  { key: 'difficulty', name: 'Độ khó', question: 'Độ khó ván vừa rồi thế nào với bạn?', choices: ['Quá dễ', 'Hơi dễ', 'Vừa sức', 'Hơi khó', 'Quá khó'] },
  { key: 'input', name: 'Nhập đáp án', question: 'Việc nhập đáp án có mượt không?', choices: ['Rất vướng', 'Hơi vướng', 'Bình thường', 'Mượt', 'Rất mượt'] },
  { key: 'replay', name: 'Muốn chơi tiếp', question: 'Ngay bây giờ bạn muốn chơi thêm một ván đến mức nào?', choices: ['Hoàn toàn không muốn', 'Không muốn lắm', 'Chưa biết', 'Muốn', 'Rất muốn'] },
] as const;
export type SurveyDimension = typeof SURVEY_DIMENSIONS[number]['key'];
export type SurveyAnswers = Partial<Record<SurveyDimension, number>>;
export interface SurveyState {
  suppressReason?: string;
  mode?: string | null;
  /** Explicit completion; available=false also covers someone who has not played yet. */
  completed?: boolean;
  eligible: boolean;
  available: boolean;
  profile: { age: string | null; motive: string | null };
}

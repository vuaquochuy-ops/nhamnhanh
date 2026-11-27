import type {Language as Locale} from '../core';
import hocHanhEn from './hoc-hanh.en.json';

/**
 * Nội dung game (dữ liệu) theo ngôn ngữ, khoá bằng mã dữ liệu ổn định: mã nấc, số màn, mã loại màn/cấp học, số lớp.
 * Tiếng Việt là dữ liệu gốc (server/hocHanh/config.json) nên không có file vi.
 * Thêm ngôn ngữ: sao chép hoc-hanh.en.json thành hoc-hanh.<mã>.json, dịch giá trị, đăng ký ở đây và thêm mã ngôn ngữ vào Language trong i18n/core.ts.
 * Kiểm tra đủ chữ: server/hocHanhi18ntest.ts (test:hoc-hanh-i18n).
 */
export interface HocHanhContent {
  title: Record<string, string>;
  stage: Record<string, string>;
  stageShort?: Record<string, string>;
  grade: Record<string, string>;
  nac: Record<string, { name?: string; example?: string; promptLabel?: string }>;
  level: Record<string, { name?: string }>;
  /** Câu hướng dẫn "Xem cách làm" chưa có trong bộ dịch Luyện tập, khoá bằng câu tiếng Việt gốc. */
  howto: Record<string, string>;
}
export const hocHanhContent: Partial<Record<Locale, HocHanhContent>> = { en: hocHanhEn as HocHanhContent };

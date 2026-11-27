/** App Store trả mã 3 chữ (USA/VNM); vài thư viện trả 2 chữ. Quy về 3 chữ cho các nước liên quan, giữ nguyên nước khác. */
const ALPHA2: Record<string, string> = {US: 'USA', VN: 'VNM', CA: 'CAN', GB: 'GBR', AU: 'AUS'};
export function normalizeStorefront(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const code = value.trim().toUpperCase();
  if (/^[A-Z]{3}$/.test(code)) return code;
  if (/^[A-Z]{2}$/.test(code)) return ALPHA2[code] ?? code;
  return null;
}

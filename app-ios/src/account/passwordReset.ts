/** Mã nằm ở phần # của URL: không gửi trong request tải trang hay nguồn tracking. */
export function readPasswordResetFromLocation(): string | null {
  if (typeof window === 'undefined' || !window.location) return null;
  const params = new URLSearchParams(window.location.hash.slice(1));
  if (!params.has('reset')) return null;
  const token = params.get('reset') ?? '';
  // Không lưu vào localStorage/history.state; tải lại thì mở lại link gốc người làm game gửi.
  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  return token.slice(0, 128);
}

/** Thư tài khoản chỉ gửi khi người chơi yêu cầu; không dùng cho quảng cáo. */
export const mailReady = () => !!(process.env.RESEND_API_KEY && process.env.ACCOUNT_MAIL_FROM);
export async function sendAccountMail(to: string, subject: string, text: string, key: string) {
  if (!mailReady()) throw Object.assign(new Error('Gửi email chưa sẵn sàng. Bạn vẫn có thể chơi và đăng nhập bằng tên đăng nhập.'), { status: 503 });
  // Địa chỉ giả lập chỉ được dùng trong kiểm thử, không đổi nhà cung cấp ở production.
  const endpoint = process.env.NODE_ENV !== 'production' && process.env.ACCOUNT_MAIL_TEST_URL
    ? process.env.ACCOUNT_MAIL_TEST_URL : 'https://api.resend.com/emails';
  const response = await fetch(endpoint, {
    method: 'POST', signal: AbortSignal.timeout(8000),
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify({ from: process.env.ACCOUNT_MAIL_FROM, to: [to], subject, text }),
  });
  if (!response.ok) throw Object.assign(new Error('Chưa gửi được email. Hãy thử lại sau một phút.'), { status: 503 });
}

// Mặc định tiếng Việt; link từ game hoặc link đổi ngôn ngữ truyền lựa chọn rõ ràng.
(() => {
  const page = /\/(privacy|support)(?:\.en)?\.html$/.exec(location.pathname)?.[1];
  if (!page) return;
  const requested = new URLSearchParams(location.search).get('lang');
  const language = requested === 'vi' || requested === 'en' ? requested : /\.en\.html$/.test(location.pathname) ? 'en' : 'vi';
  const target = `/${page}${language === 'en' ? '.en' : ''}.html`;
  if (target !== location.pathname) location.replace(`${target}?lang=${language}`);
})();

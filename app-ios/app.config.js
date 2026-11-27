// Bản thử nối staging (EAS profile testflight-staging đặt EXPO_PUBLIC_APP_ENV=staging) mở được link mời
// của staging.nhamnhanh.com (QA 39 #5, Huy chọn A). Bản production giữ nguyên danh sách domain trong app.json.
module.exports = ({config}) => {
  if (process.env.EXPO_PUBLIC_APP_ENV !== 'staging') return config;
  const domains = new Set([...(config.ios?.associatedDomains ?? []), 'applinks:staging.nhamnhanh.com']);
  return {...config, ios: {...config.ios, associatedDomains: [...domains]}};
};

/**
 * Học Hành sau cờ, cả web lẫn app.
 * - Web: bật ở staging (EXPO_PUBLIC_APP_ENV=staging) hoặc EXPO_PUBLIC_HOC_HANH_ENABLED=1.
 * - App: chỉ bật khi build/dev có EXPO_PUBLIC_HOC_HANH_ENABLED=1. eas.json production không đặt biến
 *   này nên bản App Store mặc định TẮT; server cũng tự chặn bằng cờ HOC_HANH_ENABLED riêng.
 */
export const hocHanhEnabled=process.env.EXPO_PUBLIC_APP_ENV==='staging'||process.env.EXPO_PUBLIC_HOC_HANH_ENABLED==='1';
/** Bản nối staging (web staging, TestFlight `testflight-staging`): hiện các ghi chú chỉ dành cho người thử, vd "Ví dụ đang thử trên staging." (Huy 17/11). Bản production không có. */
export const hocHanhStagingBuild=process.env.EXPO_PUBLIC_APP_ENV==='staging';

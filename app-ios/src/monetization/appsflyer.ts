/** Web/Android: không có AppsFlyer (spec 1.0.3, chỉ iOS App Store Mỹ). */
export const appsFlyerAvailable = false;
export async function startAppsFlyer(): Promise<boolean> { return false; }
export async function stopAppsFlyer(): Promise<void> {}
export async function logAppsFlyer(_name: string, _values?: Record<string, unknown>): Promise<void> {}

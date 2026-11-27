import AsyncStorage from '@react-native-async-storage/async-storage';

const NAME_KEY = 'profile:name';

export async function loadName(): Promise<string> {
  try {
    return (await AsyncStorage.getItem(NAME_KEY)) ?? '';
  } catch {
    return '';
  }
}

export async function saveName(name: string) {
  try {
    await AsyncStorage.setItem(NAME_KEY, name.trim().slice(0, 16));
  } catch {
    // bỏ qua
  }
}

/** Sau khi đổi tên tài khoản: chỉ cập nhật tên 1v1/Đua nhóm trên máy nếu nó đang bằng tên cũ. */
export async function followAccountRename(oldName: string, newName: string) {
  try {
    const current = await AsyncStorage.getItem(NAME_KEY);
    if (current !== null && current.trim() === oldName.trim()) await AsyncStorage.setItem(NAME_KEY, newName.trim().slice(0, 16));
  } catch {
    // bỏ qua
  }
}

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

import { useSyncExternalStore } from 'react';

/**
 * Ô đáp án đang gõ, tách riêng khỏi phần còn lại của màn hình.
 * Mỗi lần chạm một phím số, CHỈ các ô đáp án vẽ lại — không phải cả khối câu hỏi.
 */
export class InputStore {
  private value = '';
  private listeners = new Set<() => void>();
  get = () => this.value;
  set(v: string) {
    if (v === this.value) return;
    this.value = v;
    this.listeners.forEach((l) => l());
  }
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
}

export function useInput(store: InputStore) {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

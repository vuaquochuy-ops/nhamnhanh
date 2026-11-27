import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

/** Back trong trình duyệt quay lại màn trước; ván đã rời không bị mở lại. */
export function useScreenHistory<T extends { name: string }>(screen: T, change: (screen: T) => void, menu: T) {
  const pages = useRef(new Map<string, T>());
  const current = useRef('');
  const serial = useRef(0);
  const marker = useRef(`nham-${Date.now()}`);
  const changeRef = useRef(change); changeRef.current = change;
  const menuRef = useRef(menu); menuRef.current = menu;
  const signature = screen.name === 'game' ? `game:${(screen as T & { key: number }).key}` : screen.name;
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const state = window.history.state;
    if (current.current !== signature) {
      const key = `${++serial.current}`;
      const value = { ...state, nham: marker.current, key,nhamScreen:screen.name };
      if (!current.current) window.history.replaceState(value, '');
      else window.history.pushState(value, '');
      current.current = signature;
    }
    const key = window.history.state?.key;
    if (key) pages.current.set(key, screen.name === 'game' ? menuRef.current : screen);
    // Không giữ toàn bộ nhật ký của hàng trăm ván trong bộ nhớ Safari.
    if (pages.current.size > 30) pages.current.delete(pages.current.keys().next().value!);
  }, [screen, signature]);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const back = (event: PopStateEvent) => {
      if (event.state?.nham !== marker.current) return;
      const next = pages.current.get(event.state.key) ?? menuRef.current;
      current.current = next.name;
      changeRef.current(next);
    };
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);
}

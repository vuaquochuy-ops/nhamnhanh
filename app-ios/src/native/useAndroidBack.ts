import {createContext, useContext, useEffect, useLayoutEffect, useRef} from 'react';
import {BackHandler, Platform} from 'react-native';

type Action = () => void;
type Entry = {screen: string; priority: number; run: Action};
type Registry = {actions: Set<Entry>; screen: string};
export const AndroidBackContext = createContext<Registry | null>(null);

/** Một listener của app; Modal native nhận Back qua onRequestClose trước.
 * Mỗi màn đăng ký lại đúng handler của nút quay lại/thoát đang hiển thị. */
export function useAndroidBack(screen: string, fallback: Action) {
  const registry = useRef<Registry>({actions: new Set(), screen});
  const current = useRef({screen, fallback});
  current.current = {screen, fallback};
  registry.current.screen = screen;
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const {screen, fallback} = current.current;
      const actions = [...registry.current.actions].filter(a => a.screen === screen);
      const action = actions.sort((a,b) => b.priority - a.priority)[0];
      if (action) { action.run(); return true; }
      if (screen === 'menu') return false;
      fallback();
      return true;
    });
    return () => subscription.remove();
  }, []);
  return registry.current;
}

/** Ưu tiên màn lồng nhau, không phụ thuộc thứ tự chạy effect của React. */
export function useAndroidBackAction(run: Action, enabled = true, priority = 0) {
  const registry = useContext(AndroidBackContext);
  const latest = useRef(run); latest.current = run;
  const screen = registry?.screen;
  useLayoutEffect(() => {
    if (Platform.OS !== 'android' || !registry || !enabled || !screen) return;
    const action: Entry = {screen, priority, run: () => latest.current()};
    registry.actions.add(action);
    return () => { registry.actions.delete(action); };
  }, [registry, screen, enabled, priority]);
}

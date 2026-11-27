import {useLayoutEffect, useRef} from 'react';
const actions = new Set<{priority: number; run: () => void}>();
/** Chỉ bridge Android gọi; không can thiệp lịch sử trình duyệt. */
export function practiceAndroidBack(fallback: () => void) {
  const action = [...actions].sort((a,b) => b.priority - a.priority)[0];
  if(action) action.run(); else fallback();
}
export function usePracticeAndroidBack(run: () => void, enabled = true, priority = 0) {
  const latest = useRef(run); latest.current = run;
  useLayoutEffect(() => {
    if(!enabled) return;
    const action = {priority, run: () => latest.current()}; actions.add(action);
    return () => {actions.delete(action);};
  }, [enabled, priority]);
}

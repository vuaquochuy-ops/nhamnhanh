import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AccessibilityInfo } from 'react-native';
import type { TempleRecord } from '../engine/temple';
import { play } from '../audio/sounds';
import { RecordStage } from './RecordSlam';

/** Một lần chào cho mỗi kỷ lục; không chặn bấm, không phát lại khi đổi tab/làm mới dữ liệu. */
export function TempleArrival({ record, onShown, children }: { record: TempleRecord | null; onShown: (id: string) => void; children: ReactNode }) {
  const [reduced, setReduced] = useState<boolean | null>(null), [trigger, setTrigger] = useState(0);
  const fired = useRef(false), callback = useRef(onShown); callback.current = onShown;
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (active) setReduced(value); }).catch(() => { if (active) setReduced(true); });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { active = false; sub.remove(); };
  }, []);
  useEffect(() => {
    if (!record || reduced === null || fired.current) return;
    const timer = setTimeout(() => {
      fired.current = true;
      callback.current(record.id);
      if (reduced) play('vai');
      else setTrigger(1);
    }, 450);
    return () => clearTimeout(timer);
  }, [record?.id, reduced]);
  return <RecordStage trigger={trigger} variant="result">{children}</RecordStage>;
}

import { Pressable, View } from 'react-native';
import { Text } from '../i18n/ui';
import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, ViewStyle } from 'react-native';
import { DEBUG_FLAGS, DEBUG_LABELS, exitDebug, isOff, setOffFlags, toggleFlag } from '../debug';

/**
 * Bảng chẩn đoán nổi trên màn hình: số hình/giây, số lần khựng, và công tắc từng tính năng.
 * Chỉ hiện trong bản phát triển khi mở link kèm "?debug=1".
 */
export function DebugHud() {
  const [open, setOpen] = useState(false);
  const [stats, setStats] = useState({ fps: 0, slow: 0, worst: 0 });
  const frames = useRef<{ t: number; d: number }[]>([]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      frames.current.push({ t, d: t - last });
      last = t;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const id = setInterval(() => {
      const now = performance.now();
      frames.current = frames.current.filter((f) => now - f.t < 10_000);
      const lastSec = frames.current.filter((f) => now - f.t < 1000);
      const slow = frames.current.filter((f) => f.d > 50).length;
      const worst = frames.current.reduce((m, f) => Math.max(m, f.d), 0);
      setStats({ fps: lastSec.length, slow, worst: Math.round(worst) });
    }, 500);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
    };
  }, []);

  const wrap: ViewStyle[] = [styles.wrap];
  if (Platform.OS === 'web') wrap.push({ position: 'fixed' } as unknown as ViewStyle);
  const good = stats.fps >= 55 && stats.slow <= 2;

  return (
    <View style={wrap}>
      <Pressable onPress={() => setOpen((o) => !o)} style={[styles.pill, good ? styles.good : styles.bad]}>
        <Text style={styles.pillText}>
          {stats.fps} hình/giây · khựng {stats.slow} lần/10s · tệ nhất {stats.worst}ms {open ? '▲' : '▼'}
        </Text>
      </Pressable>
      {open && (
        <View style={styles.panel}>
          {DEBUG_FLAGS.map((f) => (
            <Pressable key={f} onPress={() => toggleFlag(f)} style={styles.row}>
              <Text style={[styles.box, isOff(f) ? styles.boxOff : styles.boxOn]}>{isOff(f) ? '✗' : '✓'}</Text>
              <Text style={styles.label}>{DEBUG_LABELS[f]}</Text>
            </Pressable>
          ))}
          <View style={styles.actions}>
            <Pressable onPress={() => setOffFlags([...DEBUG_FLAGS])} style={styles.btn}>
              <Text style={styles.btnText}>Tắt hết</Text>
            </Pressable>
            <Pressable onPress={() => setOffFlags([])} style={styles.btn}>
              <Text style={styles.btnText}>Bật hết</Text>
            </Pressable>
            <Pressable onPress={exitDebug} style={styles.btn}>
              <Text style={styles.btnText}>Thoát chẩn đoán</Text>
            </Pressable>
          </View>
          <Text style={styles.ua} numberOfLines={2}>
            {typeof navigator !== 'undefined' ? navigator.userAgent.replace(/Mozilla\/5.0 /, '') : ''} · DPR{' '}
            {typeof window !== 'undefined' ? window.devicePixelRatio : ''}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', top: 44, left: 8, right: 8, alignItems: 'center', zIndex: 9999 },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  good: { backgroundColor: 'rgba(30,140,110,0.92)' },
  bad: { backgroundColor: 'rgba(214,54,47,0.92)' },
  pillText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  panel: { marginTop: 6, backgroundColor: 'rgba(28,42,74,0.95)', borderRadius: 12, padding: 10, gap: 6, alignSelf: 'stretch' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 3 },
  box: { width: 22, height: 22, borderRadius: 5, textAlign: 'center', lineHeight: 22, fontWeight: '900', color: '#fff', overflow: 'hidden' },
  boxOn: { backgroundColor: '#1E8C6E' },
  boxOff: { backgroundColor: '#D6362F' },
  label: { color: '#fff', fontSize: 14 },
  actions: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 4 },
  btn: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  btnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  ua: { color: 'rgba(255,255,255,0.6)', fontSize: 10, marginTop: 4 },
});

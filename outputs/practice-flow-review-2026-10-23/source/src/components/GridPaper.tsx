import { View } from 'react-native';
import { View as CopyView } from '../i18n/ui';
import { memo } from 'react';
import { Platform, useWindowDimensions, StyleSheet } from 'react-native';
import { colors, GRID } from '../theme';
import { useIsDesktop } from './layout';

/** Nền giấy kẻ ô vuông; cứ 5 ô có một đường đậm hơn. */
export const GridPaper = memo(function GridPaper({ always }: { always?: boolean }) {
  const { width, height } = useWindowDimensions();
  const desktop = useIsDesktop();
  // Trên máy tính, khung trang đã vẽ sẵn giấy kẻ ô cho cả màn hình
  if (desktop && !always) return null;
  // Web: vẽ cả lưới bằng một lớp duy nhất (CSS) thay vì hàng trăm đường kẻ riêng lẻ —
  // nhẹ hơn rất nhiều, nhất là khi chạm (trình duyệt không phải dò qua từng đường kẻ).
  if (Platform.OS === 'web') {
    return <CopyView style={StyleSheet.absoluteFill} pointerEvents="none" {...({ dataSet: { grid: '1' } } as object)} />;
  }
  const cols = Math.ceil(width / GRID);
  const rows = Math.ceil(height / GRID);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: cols }, (_, i) => (
        <View
          key={`c${i}`}
          style={[
            styles.v,
            { left: i * GRID, backgroundColor: i % 5 === 0 ? colors.gridMajor : colors.gridLine },
          ]}
        />
      ))}
      {Array.from({ length: rows }, (_, i) => (
        <View
          key={`r${i}`}
          style={[
            styles.h,
            { top: i * GRID, backgroundColor: i % 5 === 0 ? colors.gridMajor : colors.gridLine },
          ]}
        />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  v: { position: 'absolute', top: 0, bottom: 0, width: StyleSheet.hairlineWidth },
  h: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth },
});

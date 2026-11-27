import { View } from 'react-native';
import { View as CopyView } from '../i18n/ui';
import { memo } from 'react';
import { Platform, useWindowDimensions, StyleSheet } from 'react-native';
import { colors, GRID } from '../theme';
import { useIsDesktop } from './layout';
import Svg,{Path} from 'react-native-svg';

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

  // One drawing surface instead of a separate native view for every grid line.
  const paths=['',''];
  for(let i=0;i<cols;i++)paths[i%5===0?1:0]+=`M${i*GRID} 0V${height}`;
  for(let i=0;i<rows;i++)paths[i%5===0?1:0]+=`M0 ${i*GRID}H${width}`;
  return <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
    <Path d={paths[0]} stroke={colors.gridLine} strokeWidth={StyleSheet.hairlineWidth}/>
    <Path d={paths[1]} stroke={colors.gridMajor} strokeWidth={StyleSheet.hairlineWidth}/>
  </Svg>;
});

import { View } from 'react-native';

import { createContext, useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';

export const PlayPadHeight = createContext(0);
export const PlayPadCompact = createContext(false);

/** Chừa vùng riêng cho phép tính và bàn phím, không cuộn trong lúc trả lời. */
export function usePlayLayout() {
  const { width, height } = useWindowDimensions();
  return { landscape: width > height && height < 600, compact: height < 640 };
}
export function PlaySurface({ board, pad, controls, minimumBoardHeight }: { board: ReactNode; pad: ReactNode; controls?:ReactNode; minimumBoardHeight?:number }) {
  const { landscape } = usePlayLayout();
  const [height, setHeight] = useState(0), [controlsH,setControlsH]=useState(controls?44:0);
  const bounded=minimumBoardHeight!==undefined;
  const padBudget=height>0&&bounded ? Math.max(landscape?188:208,Math.min(landscape?height:288,height-controlsH-(landscape?0:minimumBoardHeight!))) : 0;
  return <View onLayout={e=>setHeight(e.nativeEvent.layout.height)} style={[s.root, landscape && s.landscape]}>
    <View style={s.board}>{board}</View>
    <View style={landscape ? s.sidePad : s.pad}>{controls&&<View style={s.controls} onLayout={e=>setControlsH(e.nativeEvent.layout.height)}>{controls}</View>}<PlayPadCompact.Provider value={bounded}><PlayPadHeight.Provider value={padBudget || (landscape ? Math.max(0,height-controlsH) : 0)}>{pad}</PlayPadHeight.Provider></PlayPadCompact.Provider></View>
  </View>;
}
const s = StyleSheet.create({
  controls:{flexShrink:0,minHeight:44},
  root: { flex: 1, minHeight: 0 }, landscape: { flexDirection: 'row', alignItems: 'stretch' },
  board: { flex: 1, minHeight: 0 }, pad: { flexShrink: 0 }, sidePad: { width: '42%', justifyContent: 'center' },
});

import type {ReactNode} from 'react';
import {KeyboardStickyView} from 'react-native-keyboard-controller';

/** Thanh ghim đáy đi lên theo bàn phím (vd ô tên + Tìm trận ở sảnh Đấu hạng). openedOffset: khoảng dưới thanh vốn đã có (thanh tab, vùng an toàn) để không đẩy quá cao. */
export function KeyboardSticky({children,openedOffset=0}:{children:ReactNode;openedOffset?:number}){
  return <KeyboardStickyView offset={{closed:0,opened:openedOffset}}>{children}</KeyboardStickyView>;
}

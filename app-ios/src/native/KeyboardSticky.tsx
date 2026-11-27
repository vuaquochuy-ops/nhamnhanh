import type {ReactNode} from 'react';

/** Web: trình duyệt tự đẩy nội dung khi có bàn phím, giữ nguyên thanh ghim đáy. */
export function KeyboardSticky({children}:{children:ReactNode;openedOffset?:number}){
  return <>{children}</>;
}

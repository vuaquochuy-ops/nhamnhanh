import {useEffect} from 'react';
import {setPopupOpen} from './store';
/** Đặt cạnh một popup: khi popup đang hiện thì không quảng cáo, không hỏi ATT (spec 2.4). */
export function BlockAds({name}: {name: string}) {
  useEffect(() => { setPopupOpen(name, true); return () => setPopupOpen(name, false); }, [name]);
  return null;
}

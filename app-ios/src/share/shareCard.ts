import {shareNativeResultImage} from './nativeResultImage';
import {formatRecord} from '../i18n/format';
import {t} from '../i18n/core';
/**
 * Tạo ảnh "thẻ thành tích" để khoe, và chia sẻ kèm link thách đấu.
 *
 * - Web trên điện thoại: mở bảng chia sẻ của hệ thống (Zalo, Messenger, Instagram…) kèm ảnh.
 * - Web trên máy tính: tải ảnh về + sao chép link thách đấu.
 * - App: xuất thẻ SVG thành PNG, chia sẻ kèm chữ và link trên iOS.
 */
import {Platform, Share} from 'react-native';
import {MODES, ModeId, formatTime, modeLengthLabel} from '../engine/modes';

export interface CardData {
  mode: ModeId;
  /** Kết quả chính: "2:52.40" hoặc "10.503" */
  headline: string;
  /** "Sprint · 20 câu" */
  subline: string;
  title: string;
  elite: boolean;
  stats: [string, string][];
  /** Dòng thách thức ở cuối thẻ */
  dare: string;
  site: string;
  /** Chỉ số nhẩm (NQ) của người chơi, kèm dòng phụ ("Top 6%", "đang ước lượng"…) */
  nq?: { value: number; line: string };
}

const W = 1080;
const H = 1350;
const C = {
  paper: '#EEF2F7',
  grid: '#DCE4EE',
  gridMajor: '#C6D3E3',
  ink: '#1C2A4A',
  inkSoft: '#5B6B8C',
  red: '#D6362F',
  hi: '#FFE45C',
};
const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

function drawCard(d: CardData): HTMLCanvasElement {
  d={...d,title:t(d.title),subline:t(d.subline),dare:t(d.dare),stats:d.stats.map(([k,v])=>[t(k),t(v)]),nq:d.nq?{...d.nq,line:t(d.nq.line)}:undefined};
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const x = cv.getContext('2d')!;

  // Giấy kẻ ô
  x.fillStyle = C.paper;
  x.fillRect(0, 0, W, H);
  const G = 45;
  for (let i = 0; i * G <= W; i++) {
    x.fillStyle = i % 5 === 0 ? C.gridMajor : C.grid;
    x.fillRect(i * G, 0, 2, H);
  }
  for (let j = 0; j * G <= H; j++) {
    x.fillStyle = j % 5 === 0 ? C.gridMajor : C.grid;
    x.fillRect(0, j * G, W, 2);
  }

  const L = 90;
  // Tên game
  x.fillStyle = C.ink;
  x.font = `900 54px ${FONT}`;
  x.textBaseline = 'alphabetic';
  x.fillText(t('Nhẩm Nhanh'), L, 150);
  const brandW = x.measureText(t('Nhẩm Nhanh')).width;
  x.fillStyle = C.red;
  x.font = `700 34px ${FONT}`;
  x.fillText('7 × 8 = 56', L + brandW + 24, 150);

  // NQ: con dấu bút dạ quang nghiêng ở góc phải, ngang hàng với tên game (nằm trên vùng danh hiệu, không đè lên)
  if (d.nq) {
    const bw = 310, bh = 116, bx = W - L - bw, by = 166;
    x.save();
    x.translate(bx + bw / 2, by + bh / 2);
    x.rotate((3 * Math.PI) / 180);
    x.fillStyle = C.hi;
    roundRect(x, -bw / 2, -bh / 2, bw, bh, 20);
    x.fill();
    x.strokeStyle = C.ink;
    x.lineWidth = 6;
    x.stroke();
    x.fillStyle = C.inkSoft;
    x.font = `800 22px ${FONT}`;
    x.fillText(t('NQ · CHỈ SỐ NHẨM'), -bw / 2 + 22, -bh / 2 + 34);
    x.fillStyle = C.ink;
    x.font = `900 68px ${FONT}`;
    x.fillText(String(d.nq.value), -bw / 2 + 22, -bh / 2 + 98);
    // Dòng phụ ("Top 6%", "Hơn 16% người chơi"…) bên phải con số; dài quá thì xuống hai dòng
    x.fillStyle = C.red;
    x.font = `800 26px ${FONT}`;
    const lineX = -bw / 2 + 168, maxW = bw - 168 - 16;
    if (x.measureText(d.nq.line).width <= maxW) x.fillText(d.nq.line, lineX, -bh / 2 + 90);
    else {
      const words = d.nq.line.split(' ');
      const cut = Math.max(1, Math.ceil(words.length / 2));
      x.fillText(words.slice(0, cut).join(' '), lineX, -bh / 2 + 76);
      x.fillText(words.slice(cut).join(' '), lineX, -bh / 2 + 104);
    }
    x.restore();
  }

  // Danh hiệu: bậc thường viết chữ lớn gạch chân bút dạ quang; bậc cao đóng dấu đỏ
  x.fillStyle = C.inkSoft;
  x.font = `700 36px ${FONT}`;
  x.fillText(t('DANH HIỆU'), L, 250);

  const titleFont = fitFont(x, d.title, 900, 128, W - 2 * L);
  x.font = `900 ${titleFont}px ${FONT}`;
  const tw = x.measureText(d.title).width;
  if (d.elite) {
    x.save();
    x.translate(L + 10, 450);
    x.rotate((-3 * Math.PI) / 180);
    x.strokeStyle = C.red;
    x.lineWidth = 10;
    roundRect(x, -24, -titleFont + 4, tw + 48, titleFont + 44, 18);
    x.stroke();
    x.fillStyle = C.red;
    x.fillText(d.title, 0, 0);
    x.restore();
  } else {
    x.fillStyle = C.hi;
    x.fillRect(L - 10, 440 - titleFont * 0.36, tw + 20, titleFont * 0.42);
    x.fillStyle = C.ink;
    x.fillText(d.title, L, 440);
  }

  // Kết quả chính
  x.fillStyle = C.ink;
  x.font = `900 ${fitFont(x, d.headline, 900, 210, W - 2 * L)}px ${FONT}`;
  x.fillText(d.headline, L - 6, 720);
  x.fillStyle = C.inkSoft;
  x.font = `700 44px ${FONT}`;
  x.fillText(d.subline, L, 790);

  // Các chỉ số
  let y = 890;
  x.fillStyle = C.ink;
  x.fillRect(L, y - 50, W - 2 * L, 5);
  for (const [k, v] of d.stats) {
    x.fillStyle = C.inkSoft;
    x.font = `500 40px ${FONT}`;
    x.fillText(k, L, y + 20);
    x.fillStyle = C.ink;
    x.font = `800 44px ${FONT}`;
    const vw = x.measureText(v).width;
    x.fillText(v, W - L - vw, y + 20);
    x.fillStyle = C.gridMajor;
    x.fillRect(L, y + 48, W - 2 * L, 2);
    y += 84;
  }

  // Lời thách đấu
  x.fillStyle = C.ink;
  roundRect(x, L, H - 215, W - 2 * L, 150, 28);
  x.fill();
  x.fillStyle = C.paper;
  x.font = `800 ${fitFont(x, d.dare, 800, 46, W - 2 * L - 80)}px ${FONT}`;
  x.fillText(d.dare, L + 40, H - 150);
  x.fillStyle = C.gridMajor;
  x.font = `600 34px ${FONT}`;
  x.fillText(t(`Nhận thách đấu tại ${d.site}`), L + 40, H - 97);

  return cv;
}

function fitFont(x: CanvasRenderingContext2D, text: string, weight: number, max: number, width: number) {
  let size = max;
  x.font = `${weight} ${size}px ${FONT}`;
  while (size > 24 && x.measureText(text).width > width) {
    size -= 4;
    x.font = `${weight} ${size}px ${FONT}`;
  }
  return size;
}

function roundRect(x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) {
  x.beginPath();
  x.moveTo(a + r, b);
  x.arcTo(a + w, b, a + w, b + h, r);
  x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r);
  x.arcTo(a, b, a + w, b, r);
  x.closePath();
}

function canvasToFile(cv: HTMLCanvasElement, name: string): Promise<File | null> {
  return new Promise((res) => cv.toBlob((b) => res(b ? new File([b], name, { type: 'image/png' }) : null), 'image/png'));
}

export type ShareOutcome = 'shared' | 'downloaded' | 'copied' | 'cancelled' | 'failed' | 'opened';

/** Chia sẻ kết quả. Trả về điều đã xảy ra để màn hình báo cho người chơi. */
export async function shareResult(card: CardData, text: string, url: string, renderImage?:()=>Promise<string>): Promise<ShareOutcome> {
  text=t(text);
  if (Platform.OS !== 'web') {
    try {
      if(renderImage)return await shareNativeResultImage(await renderImage(),text,url);
      const r = await Share.share({ message: `${text}\n${url}` });
      return r.action === Share.dismissedAction ? 'cancelled' : 'shared';
    } catch {
      return 'failed';
    }
  }

  let file: File | null = null;
  try {
    file = await canvasToFile(drawCard(card), 'nham-nhanh.png');
  } catch {
    file = null;
  }

  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  // Điện thoại: bảng chia sẻ của hệ thống, kèm ảnh nếu được
  if (typeof nav.share === 'function' && isTouchDevice()) {
    try {
      const withFile: ShareData = file ? { files: [file], text: `${text}\n${url}` } : { text, url };
      if (file && nav.canShare && !nav.canShare(withFile)) await nav.share({ text, url });
      else await nav.share(withFile);
      return 'shared';
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return 'cancelled';
    }
  }

  // Máy tính: tải ảnh về + sao chép chữ kèm link
  let copied = false;
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    copied = true;
  } catch {
    copied = false;
  }
  if (file) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = 'nham-nhanh.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return 'downloaded';
  }
  return copied ? 'copied' : 'failed';
}

function isTouchDevice() {
  return typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
}

export function headlineFor(mode: ModeId, value: number) {
  return formatRecord(mode, value);
}

export function sublineFor(mode: ModeId, tier?: number) {
  if (mode === 'sprint' && tier !== undefined) return t(`Nước Rút · Bậc ${tier}`);
  return `${t(String(MODES[mode].name))} · ${t(modeLengthLabel(mode))}`;
}

export { formatTime };

import { t } from '../../i18n/core';
import { useId } from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, Path, G, Text as SvgText, Defs, TextPath } from 'react-native-svg';
import { SvgXml } from 'react-native-svg';
import { RANKED_TIERS } from '../../engine/ranked';
const scenes: string[][] = require('./sceneArtwork.json');
// Bảng màu từng nhóm bậc lấy đúng mockup (data-g p/m/h/uni/doc/gen): night, surface, edge, line, text, muted, gold, parch.
export const RANKED_PALETTES = [
  { bg: '#0C2526', panel: '#123638', edge: '#2F5C5D', line: '#22484A', text: '#ECF6F1', muted: '#A6C8C0', accent: '#FFD08A', parch: '#FFF2DF' },
  { bg: '#07112A', panel: '#0F2149', edge: '#2D4B86', line: '#213B6C', text: '#E7EDF8', muted: '#A3B5D6', accent: '#A9D0FF', parch: '#EEF4FF' },
  { bg: '#110A23', panel: '#1D1338', edge: '#4A3479', line: '#372762', text: '#F0E8F8', muted: '#BCAAD8', accent: '#E8BDFF', parch: '#F8EEFF' },
  { bg: '#070F22', panel: '#111D38', edge: '#3A4C78', line: '#2A3A60', text: '#EEF1F8', muted: '#A8B3CC', accent: '#E6C887', parch: '#F3EEE2' },
  { bg: '#18070A', panel: '#290E13', edge: '#6A2A31', line: '#4A1C22', text: '#F8EAE5', muted: '#D3AAA4', accent: '#F2C46D', parch: '#FFF1E2' },
  { bg: '#05041A', panel: '#120E33', edge: '#3D3480', line: '#2A2463', text: '#F2EFFF', muted: '#B7ADE7', accent: '#FFE27A', parch: '#FFF8DD' }
];
const INKS = ['#2E7D4F', '#2556C4', '#6E36C2', '#B3261E', '#A31B1B', '#A87A0A'];
function scallop() { let d = ''; for (let i = 0; i <= 288; i++) {
    const a = i / 288 * Math.PI * 2, r = 43 + 1.6 * Math.cos(36 * a);
    d += (i ? 'L' : 'M') + (60 + r * Math.cos(a)).toFixed(2) + ' ' + (56 + r * Math.sin(a)).toFixed(2);
} return d + 'Z'; }
const edge = scallop();
export function RankedBadge({ tier, size = 100 }: {
    tier: number | null;
    size?: number;
}) {
    const tierInfo = tier === null ? null : RANKED_TIERS[tier], ink = tierInfo ? INKS[tierInfo.group] : '#6B7790', mini = size < 50, id = 'ring' + useId().replace(/:/g, ''), label = tierInfo?.label ?? '?';
    return <Svg width={size} height={size} viewBox="0 0 120 112" accessibilityLabel={t(tierInfo?.name ?? 'Đang xếp lớp')}>
 <Defs><Path id={id} d="M60 56 m-33 0 a33 33 0 1 1 66 0 a33 33 0 1 1 -66 0"/></Defs><Circle cx={60} cy={56} r={47} fill="#F4EBD6"/>
 <G rotation={-8} origin="60,56" opacity={0.92}><Path d={edge} fill="none" stroke={ink} strokeWidth={2}/><Circle cx={60} cy={56} r={39} fill="none" stroke={ink} strokeWidth={1.6}/><Circle cx={60} cy={56} r={27.5} fill="none" stroke={ink} strokeWidth={1.2}/>
 {!mini && <SvgText fontSize={6.8} fontWeight="700" letterSpacing={1.1} fill={ink}><TextPath href={'#' + id}>{t('NHẨM NHANH ★ ĐẤU HẠNG ★')}</TextPath></SvgText>}
 {tier !== null && tier < 12 && !mini && <SvgText x={60} y={45} textAnchor="middle" fontSize={7.5} letterSpacing={2} fill={ink}>{t('LỚP')}</SvgText>}
 <SvgText x={60} y={label.length > 4 ? 60 : label.length > 2 ? 62 : 66} textAnchor="middle" fontSize={label.length > 4 ? 9 : label.length > 2 ? 16 : 24} fontWeight="700" fill={ink}>{t(label)}</SvgText>
 {!mini && tierInfo && Array.from({ length: tierInfo.stars }, (_, i) => { const x = 60 + (i - (tierInfo.stars - 1) / 2) * 7; return <SvgText key={i} x={x} y={76} textAnchor="middle" fontSize={7} fill={ink}>★</SvgText>; })}</G></Svg>;
}
export function RankedScene({ tier, wide }: {
    tier: number | null;
    wide: boolean;
}) { return <View pointerEvents="none" style={StyleSheet.absoluteFill}><SvgXml xml={scenes[tier ?? 6][wide ? 1 : 0]} width="100%" height="100%"/></View>; }

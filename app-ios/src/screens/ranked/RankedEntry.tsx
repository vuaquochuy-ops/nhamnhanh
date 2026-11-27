import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text, Pressable } from '../../i18n/ui';
import { api } from '../../account/api';
import { useAccount } from '../../account/AccountProvider';
import { type RankedProfile, RANKED_TIERS } from '../../engine/ranked';
import { RankedBadge } from './RankedArtwork';
import { t } from '../../i18n/core';
// Ghép câu từ các mảnh đã dịch (không để bộ dịch đoán câu lồng câu).
const tierName = (p: RankedProfile) => p.tier === null ? t('Đang xếp lớp · {0}/3 trận', { 0: p.placement }) : t(RANKED_TIERS[p.tier].name);
export function RankedEntry({ onPress, compact = false, hero = false }: {
    onPress: () => void;
    compact?: boolean;
    /** Thẻ lớn ở cột trái Home máy tính (sắp lại 16/11): rộng hết cột, bóng lệch vàng. */
    hero?: boolean;
}) {
    const account = useAccount(), [profile, setProfile] = useState<RankedProfile | null>(null);
    useEffect(() => { let live = true; api<RankedProfile>('ranked/profile').then(p => { if (live)
        setProfile(p); }).catch(() => { }); return () => { live = false; }; }, [account.user?.id]);
    return <Pressable accessibilityRole="button" accessibilityLabel="Vào Đấu hạng" onPress={onPress} style={({ pressed }) => [s.entry, compact && s.compact, hero && s.hero, pressed && { opacity: .8 }]}>
 <View style={{ flex: 1 }}><Text style={[s.entryTitle,hero&&{fontSize:32,letterSpacing:-1}]}>Đấu hạng</Text><Text style={[s.entryDesc,compact&&s.compactDesc]}>{profile ? [t('{0} điểm', { 0: Math.round(profile.rating) }), tierName(profile), profile.rank ? t('hạng #{0}', { 0: profile.rank }) : ''].filter(Boolean).join(' · ') : 'Ghép đối thủ gần trình độ · thắng để lên lớp'}</Text>{!compact && !hero && <Text style={[s.entryDesc, { marginTop: 8 }]}>Vào đấu hạng →</Text>}</View><RankedBadge tier={profile?.tier ?? null} size={hero?68:compact?52:64}/></Pressable>;
}
const s = StyleSheet.create({ entry: { backgroundColor: '#122442', borderRadius: 14, padding: 18, marginBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }, hero: { marginBottom: 0, paddingVertical: 20, paddingHorizontal: 22, gap: 16, shadowColor: '#FFE45C', shadowOffset: { width: 6, height: 6 }, shadowOpacity: 1, shadowRadius: 0 }, entryTitle: { color: '#F3F5FC', fontSize: 30, fontWeight: '900' }, entryDesc: { color: '#C4CEE1', fontSize: 14, lineHeight: 21, marginTop: 4 },
    /** Home điện thoại: cùng cỡ với thẻ Đấu 1v1/Đua nhóm (MenuScreen styles.versus): bo 16, đệm 16/18, cách 24, tiêu đề 30, mô tả 15. */
    compact: { borderRadius: 16, paddingVertical: 16, paddingHorizontal: 18, marginBottom: 24, minHeight: 112, alignItems: 'center' }, compactDesc: { fontSize: 15, marginTop: 2 } });

import {nativeReturn} from '../../native/formReturn';
import {KeyboardScroll} from '../../native/KeyboardScroll';
import {Pressable, View, KeyboardAvoidingView, Platform, ScrollView, StyleSheet} from 'react-native';
import {Text, TextInput} from '../../i18n/ui';
import {useState} from 'react';

import {NativeButton, NativeField, NativeTopBar, nativeCard} from '../../native/NativeChrome';
import {HowToPlay1v1} from '../../components/HowToPlay1v1';
import {colors, num} from '../../theme';

interface Props {
  name: string;
  code?:string;
  onCodeChange?:(value:string)=>void;
  status?:'connecting'|'online'|'offline';
  entering?:boolean;
  onCancel?:()=>void;
  onRetry?:()=>void;
  onNameChange: (n: string) => void;
  onCreate: () => void;
  onJoin: (code: string) => void;
  onBack: () => void;
  error: string | null;
}

export function LobbyView({ name, onNameChange, onCreate, onJoin, onBack, error, code:providedCode, onCodeChange, status='online', entering=false, onCancel, onRetry }: Props) {
  const [showRules, setShowRules] = useState(false);
  const [localCode,setLocalCode]=useState('');
  const code=providedCode??localCode;
  const setCode=onCodeChange??setLocalCode;
  const cleanCode = code.replace(/[^0-9]/g, '').slice(0,6);

  const canJoin=!entering&&cleanCode.length===6&&name.trim()!=='';
  return (
    <View style={{ flex: 1 }}>
      <KeyboardScroll bottomOffset={100} contentContainerStyle={styles.root} keyboardShouldPersistTaps="handled">
      <NativeTopBar title="Đấu 1v1" onBack={onBack}/>
      <Text style={styles.title}>ĐẤU TAY{`\n`}ĐÔI.</Text>
      <Text style={styles.rules}>Tạo phòng hoặc nhập mã bạn bè gửi để đối đầu.</Text>

      <View style={styles.card}>
        <NativeField label="Tên của bạn" accessibilityLabel="Tên của bạn" editable={!entering} value={name} onChangeText={onNameChange} placeholder="Ví dụ: Huy" maxLength={16} autoCorrect={false} returnKeyType="done" {...nativeReturn('go',()=>{if(!entering&&name.trim())onCreate();})}/>
        <NativeButton onPress={onCreate} disabled={entering || name.trim() === ''}>Tạo phòng mới</NativeButton>
        <View style={styles.divider}/>
        <Text style={styles.label}>Đã có mã phòng?</Text>
        <TextInput
          editable={!entering}
          value={cleanCode}
          onChangeText={value=>{if(Platform.OS==='web'){setCode(value);return;}const next=value.replace(/[^0-9]/g,'').slice(0,6);setCode(next);if(next.length===6&&next!==cleanCode&&!entering&&name.trim())onJoin(next);}}
          placeholder="000 000"
          accessibilityLabel="Mã phòng 1v1"
          keyboardType="number-pad"
          inputMode="numeric"
          placeholderTextColor={colors.gridMajor}
          maxLength={6}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.codeInput}
          onSubmitEditing={() => canJoin && onJoin(cleanCode)}
          {...nativeReturn('go',()=>{if(canJoin)onJoin(cleanCode);})}
        />
        <NativeButton light onPress={() => onJoin(cleanCode)} disabled={!canJoin}>Vào phòng</NativeButton>
        {entering&&<Pressable accessibilityRole="button" onPress={()=>onCancel?.()} style={styles.quiet}><Text style={styles.quietText}>Hủy</Text></Pressable>}
      </View>

      {entering?<Text accessibilityLiveRegion="polite" style={styles.rules}>Đang kết nối và vào phòng…</Text>:status==='connecting'?<Text accessibilityLiveRegion="polite" style={styles.rules}>Đang kết nối… Bạn có thể nhập mã và bấm Vào phòng ngay.</Text>:null}
      {status==='offline'&&<Pressable accessibilityRole="button" onPress={()=>onRetry?.()} style={styles.quiet}><Text style={styles.quietText}>Thử lại</Text></Pressable>}
      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable accessibilityRole="button" onPress={() => setShowRules(v => !v)} style={styles.quiet}><Text style={styles.quietText}>{showRules ? 'Ẩn cách chơi −' : 'Xem cách chơi +'}</Text></Pressable>
      {showRules && <HowToPlay1v1 compact legacy />}
      </KeyboardScroll>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 20, gap: 12, width: '100%', maxWidth: 640, alignSelf: 'center' },
  // Dòng cao hơn cỡ chữ để dấu chồng của chữ in hoa (Ấ, Ẩ, Ộ) không bị iOS cắt.
  title: { fontSize: 38, lineHeight: 50, paddingTop: 6, fontWeight: '900', color: colors.ink, letterSpacing: -1 },
  rules: { fontSize: 14, lineHeight: 21, color: colors.inkSoft },
  card: { ...nativeCard, padding: 16, gap: 12 },
  label: { fontSize: 15, fontWeight: '800', color: colors.ink },
  divider: { height: 1, backgroundColor: colors.gridMajor, marginVertical: 4 },
  codeInput: { minHeight: 64, borderWidth: 1.5, borderColor: colors.ink, borderRadius: 12, backgroundColor: colors.key, fontSize: 30, fontWeight: '800', letterSpacing: 5, textAlign: 'center', color: colors.ink, ...num },
  quiet: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  quietText: { fontSize: 14, fontWeight: '700', color: colors.inkSoft },
  error: { fontSize: 15, fontWeight: '600', color: colors.redPen },
});

import {Pressable, View, Platform, StyleSheet, useWindowDimensions} from 'react-native';
import {Pressable as CopyPressable, Text} from '../i18n/ui';
export {isTabletWindow} from './practiceGeometry';
import {ReactNode} from 'react';

import {GridPaper} from './GridPaper';
import {isSoundOn, setSoundOn} from '../audio/sounds';
import {isMusicOn, setMusicOn} from '../audio/music';
import {useMusicOn, useSoundOn} from '../audio/useAudioSettings';
import {colors, num} from '../theme';

/** Từ độ rộng này trở lên (trình duyệt trên máy tính) thì dùng bố cục web riêng. */
export const DESKTOP_MIN_WIDTH = 768;
export const CONTENT_MAX_WIDTH = 1120;

/** Cửa sổ rộng (≥ 1100) thì hiện thêm cột phụ; hẹp hơn thì gọn lại */
export function useDesktopSize() {
  const { width } = useWindowDimensions();
  return {
    roomy: width >= 1100,
    side: width >= 1200 ? 240 : width >= 1000 ? 210 : 190,
    width,
  };
}

export function useIsDesktop() {
  const { width } = useWindowDimensions();
  const touch = Platform.OS === 'web' && typeof window !== 'undefined' &&
    (window.matchMedia?.('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && !window.matchMedia?.('(hover: hover)').matches));
  return Platform.OS === "web" && !touch && width >= DESKTOP_MIN_WIDTH;
}

export {useIsTablet} from './tabletLayout';

/** Trên web, Pressable còn báo trạng thái di chuột (hovered) — kiểu của React Native chưa khai báo */
export function isHovered(state: object): boolean {
  return !!(state as { hovered?: boolean }).hovered;
}

export type NavTarget = "hoc-hanh" | "solo" | "versus" | "group" | "account" | "leaderboard";

interface ShellProps {
  hocHanh?:boolean;
  children: ReactNode;
  fullWidth?:boolean;
  enabled?: boolean;
  accountLabel?: string;
  active: NavTarget | null;
  onNavigate: (t: NavTarget) => void;
}

/**
 * Khung trang web trên máy tính: thanh điều hướng trên cùng + vùng nội dung rộng.
 * Trên điện thoại không dùng khung này — game chiếm trọn màn hình như app.
 */
export function DesktopShell({
  children,
  fullWidth,
  hocHanh=false,
  enabled = true,
  active,
  onNavigate,
  accountLabel = "Đăng nhập",
}: ShellProps) {
  const sound = useSoundOn();
  const music = useMusicOn();

  return (
    <View style={styles.root}>
      {enabled && <GridPaper always />}
      {enabled && <View style={styles.bar}>
        <View style={styles.barInner}>
          <Pressable
            onPress={() => onNavigate("solo")}
            accessibilityRole="link"
            style={styles.brand}
          >
            <Text style={styles.brandText}>Nhẩm Nhanh</Text>
            <Text style={styles.brandSum}>7×8=56</Text>
          </Pressable>

          <View style={styles.nav}>
            {hocHanh&&<NavLink label="Học Hành" active={active==="hoc-hanh"} onPress={()=>onNavigate("hoc-hanh")}/>}
            <NavLink
              label="Chơi đơn"
              active={active === "solo"}
              onPress={() => onNavigate("solo")}
            />
            <NavLink
              label="Đấu 1v1"
              active={active === "versus"}
              onPress={() => onNavigate("versus")}
            />
            <NavLink
              label="Đua nhóm"
              active={active === "group"}
              onPress={() => onNavigate("group")}
            />
            <NavLink
              label="Bảng xếp hạng"
              active={active === "leaderboard"}
              onPress={() => onNavigate("leaderboard")}
            />
            <NavLink
              label={accountLabel}
              active={active === "account"}
              onPress={() => onNavigate("account")}
            />
          </View>

          <CopyPressable
            onPress={() => {
              const next = !isMusicOn();
              void setMusicOn(next);
            }}
            accessibilityRole="switch"
            accessibilityLabel="Bật/tắt nhạc"
            accessibilityState={{ checked: music }}
            style={(st) => [styles.soundBtn, isHovered(st) && styles.hover]}
          >
            <Text style={styles.soundText}>{music ? "♫" : "♫ tắt"}</Text>
          </CopyPressable>
          <CopyPressable
            onPress={() => {
              const next = !isSoundOn();
              void setSoundOn(next);
            }}
            accessibilityRole="switch"
            accessibilityLabel="Bật/tắt âm thanh"
            accessibilityState={{ checked: sound }}
            style={(st) => [styles.soundBtn, isHovered(st) && styles.hover]}
          >
            <Text style={styles.soundText}>{sound ? "♪" : "♪ tắt"}</Text>
          </CopyPressable>
        </View>
      </View>}
      <View style={enabled ? [styles.content,fullWidth&&{maxWidth:"100%",paddingHorizontal:0,width:"100%"}] : styles.mobileContent}>{children}</View>
    </View>
  );
}

function NavLink({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      style={(st) => [styles.link, isHovered(st) && !active && styles.hover]}
    >
      {active && <View style={styles.linkMark} />}
      <Text style={[styles.linkText, active && styles.linkTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Cột nội dung hẹp ở giữa (dùng cho form, phòng chờ, kết quả trên máy tính) */
export function Narrow({ children }: { children: ReactNode }) {
  const desktop = useIsDesktop();
  if (!desktop) return <>{children}</>;
  return <View style={styles.narrow}>{children}</View>;
}

/** Ô phím nhỏ để hướng dẫn phím tắt, ví dụ [1] Sprint */
export function Kbd({
  children,
  dark,
}: {
  children: ReactNode;
  dark?: boolean;
}) {
  return (
    <View style={[styles.kbd, dark && styles.kbdDark]}>
      <Text style={[styles.kbdText, dark && styles.kbdTextDark]}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  bar: {
    minHeight: 64,
    borderBottomWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.paper,
    alignItems: "center",
  },
  barInner: {
    width: "100%",
    maxWidth: CONTENT_MAX_WIDTH,
    paddingHorizontal: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  brand: { flexDirection: "row", alignItems: "baseline", gap: 10 },
  brandText: {
    fontSize: 20,
    fontWeight: "900",
    color: colors.ink,
    letterSpacing: -0.5,
  },
  brandSum: {
    display: "none",
    fontSize: 14,
    fontWeight: "700",
    color: colors.redPen,
    ...num,
  },
  nav: { flexDirection: "row", gap: 0, flex: 1, flexWrap: "wrap" },
  link: { height: 60, justifyContent: "center", paddingHorizontal: 10 },
  linkText: { fontSize: 14, fontWeight: "600", color: colors.inkSoft },
  linkTextActive: { color: colors.ink, fontWeight: "800" },
  linkMark: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 14,
    height: 8,
    backgroundColor: colors.highlighter,
  },
  hover: { backgroundColor: "rgba(28,42,74,0.06)", borderRadius: 8 },
  soundBtn: { paddingHorizontal: 8, paddingVertical: 8 },
  soundText: { fontSize: 15, fontWeight: "600", color: colors.inkSoft },
  mobileContent: { flex: 1, minHeight: 0 },
  content: {
    flex: 1,
    width: "100%",
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: "center",
    paddingHorizontal: 32,
  },
  narrow: {
    flex: 1,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingTop: 24,
  },
  kbd: {
    minWidth: 26,
    height: 26,
    paddingHorizontal: 7,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderBottomWidth: 3,
    backgroundColor: colors.key,
    alignItems: "center",
    justifyContent: "center",
  },
  kbdDark: { backgroundColor: "transparent", borderColor: colors.gridMajor },
  kbdText: { fontSize: 13, fontWeight: "800", color: colors.ink, ...num },
  kbdTextDark: { color: colors.paper },
});

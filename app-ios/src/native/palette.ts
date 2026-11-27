import { colors } from '../theme';

/** Native builds on the web's blue paper and ink, including Home and play. */
export const nativeColors={paper:colors.paper,surface:colors.key,line:colors.gridMajor,edge:colors.ink,night:'#090F20',nightSurface:'#121D32',gold:'#E6C887',stone:'#A7B4C8',muted:'#A8B3C7'};

/** Thẻ trắng viền mực bóng lệch 3, như Home và Cùng bạn. Để ở đây cho màn dùng chung web/native import nhẹ. */
export const nativeCard={borderWidth:1.5,borderColor:nativeColors.edge,borderRadius:18,backgroundColor:nativeColors.surface,shadowColor:nativeColors.edge,shadowOffset:{width:3,height:3},shadowOpacity:1,shadowRadius:0} as const;

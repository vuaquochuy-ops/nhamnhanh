import {forwardRef} from 'react';
import {View,useWindowDimensions,type ViewProps} from 'react-native';
import {Text as CopyText} from '../i18n/ui';
import {usePracticeTextStyle} from './tabletLayout';

export {practiceTabletGeometry} from './tabletLayout';
import {practiceTabletGeometry,useIsTablet} from './tabletLayout';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
export function usePracticeTablet(){const {width,height}=useWindowDimensions(),insets=useSafeAreaInsets();return practiceTabletGeometry(width,height,useIsTablet(),insets.top+insets.bottom);}
export const PracticeText=forwardRef<import('react-native').Text,React.ComponentProps<typeof CopyText>>(function PracticeText({style,...props},ref){
 return <CopyText {...props} ref={ref} style={usePracticeTextStyle(style)}/>;
});
export function PracticeColumn({style,contentsWhenDisabled=false,...props}:ViewProps&{contentsWhenDisabled?:boolean}){const tablet=usePracticeTablet();if(contentsWhenDisabled&&!tablet.enabled)return <>{props.children}</>;return <View {...props} style={[style,tablet.enabled&&{width:'100%',maxWidth:tablet.width,alignSelf:'center'}]}/>;}

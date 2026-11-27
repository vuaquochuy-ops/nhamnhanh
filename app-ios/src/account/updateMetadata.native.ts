import {Platform} from 'react-native';
import * as Updates from 'expo-updates';
import {cleanUpdateLaunch} from '../engine/updateLaunch';
/** Snapshot the running launch only; never fetch, reload or interrupt a game here. */
export function visitUpdateMetadata(){
 return Platform.OS!=='web'&&Updates.isEnabled?cleanUpdateLaunch({updateId:Updates.updateId,runtimeVersion:Updates.runtimeVersion,channel:Updates.channel,isEmbeddedLaunch:Updates.isEmbeddedLaunch}):{};
}

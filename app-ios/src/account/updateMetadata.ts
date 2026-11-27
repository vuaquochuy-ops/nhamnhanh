import type {UpdateLaunchMetadata} from '../engine/updateLaunch';
/** The native updates SDK is excluded from web tracking. */
export function visitUpdateMetadata():UpdateLaunchMetadata{return {};}

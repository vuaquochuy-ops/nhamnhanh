import {useSyncExternalStore} from 'react';
import {analyticsConsentState,subscribeAnalyticsConsent} from './analyticsConsent';
export function useAnalyticsConsent(){
  return useSyncExternalStore(subscribeAnalyticsConsent,analyticsConsentState,analyticsConsentState);
}

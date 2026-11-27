import {trackingSession,trackEngagement} from '../account/track';
import {escapeArrivalSession} from '../account/browserEscape';
import {standaloneFirstSession} from '../account/homescreen';

type Invite = 'escape_prompt' | 'homescreen_sheet' | 'return_survey' | 'survey_a';
type Reason = 'budget' | 'escape_arrival' | 'standalone_first' | 'invite_same_screen' | 'seen_today_source';

let usedSession: string | undefined;
let reservation: Exclude<Invite,'survey_a'|'return_survey'> | null = null;
export const reserveResultPrompt = (invite: typeof reservation) => { reservation = invite; };
export const popupUsed = () => usedSession === trackingSession() || escapeArrivalSession === trackingSession();
export function chooseResultPrompt(escape:boolean,homescreen:boolean){
  if(popupUsed())return null;
  return escape?'escape_prompt':homescreen?'homescreen_sheet':null;
}
export const popupShown = () => { usedSession = trackingSession(); };
export function returnSuppression(): Reason | null {
  const session = trackingSession();
  if (escapeArrivalSession === session) return 'escape_arrival';
  if (standaloneFirstSession === session) return 'standalone_first';
  if (popupUsed()) return 'budget';
  if (reservation) return 'invite_same_screen';
  return null;
}
export function promptSuppressed(invite: Invite, reason: Reason, mode?: string) {
  trackEngagement('prompt_suppressed', mode, {promptSuppressed:invite,suppressReason:reason});
}

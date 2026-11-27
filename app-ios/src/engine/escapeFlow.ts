/** Web browser escape primitives. Never change the historical browserGroup buckets. */
export const IN_APP_BROWSERS = ['threads','instagram','facebook','zalo','tiktok','line','android-webview','ios-webview'] as const;
export type InAppBrowser = typeof IN_APP_BROWSERS[number];
export function inAppBrowser(ua: string, platform = '', touchPoints = 0): InAppBrowser | null {
  if (/Barcelona/i.test(ua)) return 'threads';
  if (/Instagram/i.test(ua)) return 'instagram';
  if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return 'facebook';
  if (/Zalo/i.test(ua)) return 'zalo';
  if (/musical_ly|BytedanceWebview|TikTok/i.test(ua)) return 'tiktok';
  if (/Line\//i.test(ua)) return 'line';
  if (/Android/i.test(ua) && /;\s*wv\)/i.test(ua)) return 'android-webview';
  const ios = /iPhone|iPad|iPod/i.test(ua) || platform === 'MacIntel' && touchPoints > 1;
  // CriOS/FxiOS/EdgiOS are full browsers even on UA variants without Safari/.
  if (ios && !/Safari\/|CriOS\/|FxiOS\/|EdgiOS\//i.test(ua)) return 'ios-webview';
  return null;
}
export const ESCAPE_ACTIONS = ['auto_attempt','auto_fallback','prompt_shown','prompt_copy','prompt_later','chip_click','chip_shown','arrival_error_shown','arrival_retry','arrival_continue','handoff_created','handoff_redeemed','handoff_failed','handoff_expired'] as const;
export const autoEligible = (ua: string, inApp: InAppBrowser | null, href: string) => !!inApp && /Android/i.test(ua) && new URL(href).searchParams.get('ac') !== '1';
export class EscapeVisit {
  completed=0;
  prompted=false;
  private results=new Set<string>();
  private deferred=false;
  complete(key:string){if(!this.results.has(key)){this.results.add(key);this.completed++;}return this.completed;}
  defer(){if(this.deferred)return false;this.deferred=true;return true;}
}
export const shouldPrompt = (completed: number, dismissCount: number) => completed === 1 && dismissCount < 1;
/** Only change owned parameters, preserving all attribution, entry and challenge parameters. */
export function escapeUrl(href: string, extra: Record<string, string | null>) {
  const url = new URL(href);
  for (const [key, value] of Object.entries(extra)) value === null ? url.searchParams.delete(key) : url.searchParams.set(key, value);
  return url.href;
}
export function chromeIntent(href: string) {
  const dest = new URL(escapeUrl(href, { from: 'inapp', ac: '1' }));
  // ac also accompanies Chrome: UA-identical fallback/reloads cannot bounce back into intent.
  return `intent://${dest.host}${dest.pathname}${dest.search}#Intent;scheme=${dest.protocol.slice(0,-1)};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(dest.href)};end`;
}
export type EscapeSnapshot = Record<string, string>;
export const MAX_ESCAPE_BYTES = 1200000;
export type EscapeSurface = 'solo'|'group'|'versus';
export function transferableKey(key: string, surface:EscapeSurface='solo') {
  if(key==='profile:name')return surface==='group'||surface==='versus';
  if(key==='group:credential:v1'||key==='group:room:v1')return surface==='group';
  return /^(pb:(?:[\w-]+:)?(?:sprint|blitz|zen)|ghost:[\w-]+:(?:sprint|blitz|zen)|best-title:[\w-]+:(?:sprint|blitz|zen)|mastery-best:[\w-]+:guest:[1-5]|nq-local:[\w-]+|zen-journey:v1|practice:v1:guest|sprint-history:v1:guest|solo-history:v1:[\w:-]+:guest|pending-run:v2:[\w-]+)$/.test(key);
}
export function cleanSnapshot(value: unknown, surface:EscapeSurface='solo'): EscapeSnapshot {
  if (!value || typeof value !== 'object' || Array.isArray(value) || new TextEncoder().encode(JSON.stringify(value)).byteLength > MAX_ESCAPE_BYTES) throw new Error('handoff_payload');
  const out: EscapeSnapshot = {};
  for (const [key, raw] of Object.entries(value)) {
    if (!transferableKey(key,surface) || typeof raw !== 'string') throw new Error('handoff_payload');
    if (key.startsWith('pending-run:')) {
      const row = JSON.parse(raw);
      if (!row || row.userId !== null || !row.result) throw new Error('handoff_payload');
    }
    out[key] = raw;
  }
  return out;
}
/** Pure merge: PBs retain the better result; histories union by ID; estimates never add twice. */
export function mergeSnapshot(target: EscapeSnapshot, source: EscapeSnapshot): EscapeSnapshot {
  const out = {...target};
  for (const [key, raw] of Object.entries(source).sort(([a],[b])=>Number(a.startsWith('ghost:'))-Number(b.startsWith('ghost:')))) {
    if(key==='profile:name'||key==='group:credential:v1'||key==='group:room:v1'){out[key]=raw;continue;}
    if (!(key in out)) { out[key] = raw; continue; }
    const a = out[key];
    try {
      if (/^(pb:|mastery-best:)/.test(key)) {
        const values = [Number(a), Number(raw)].filter(n=>Number.isFinite(n)&&n>=0);
        const lower=/:sprint$|^mastery-best:/.test(key),valid=lower?values.filter(n=>n>0):values;
        if(valid.length)out[key]=String(lower?Math.min(...valid):Math.max(...valid));
      } else if (key.startsWith('best-title:')) out[key] = String(Math.max(Number(a),Number(raw)));
      else if (key.startsWith('ghost:')) {
        const pbKey=key.replace(/^ghost:/,'pb:');
        if (source[pbKey] !== undefined && out[pbKey] === source[pbKey]) out[key]=raw;
      } else if (key === 'practice:v1:guest') {
        const t=JSON.parse(a),s=JSON.parse(raw);
        const union=(x:any[],y:any[])=>[...new Map([...y,...x].map(row=>[row.id,row])).values()];
        out[key]=JSON.stringify({...s,...t,attempts:union(t.attempts??[],s.attempts??[]),matches:union(t.matches??[],s.matches??[])});
      } else if (/^(sprint-history:|solo-history:)/.test(key)) {
        const t=JSON.parse(a),s=JSON.parse(raw);
        out[key]=JSON.stringify({...s,...t,plays:Math.max(t.plays??0,s.plays??0),bestTitle:Math.max(t.bestTitle??0,s.bestTitle??0),last:{...s.last,...t.last},stale:{...s.stale,...t.stale}});
      } else if (key === 'zen-journey:v1') {
        if ((JSON.parse(raw).totalCorrect??0) > (JSON.parse(a).totalCorrect??0)) out[key]=raw;
      } else if (key.startsWith('nq-local:')) {
        if ((JSON.parse(raw).n??0) > (JSON.parse(a).n??0)) out[key]=raw;
      }
    } catch { /* Preserve the destination when either optional local cache is malformed. */ }
  }
  return out;
}

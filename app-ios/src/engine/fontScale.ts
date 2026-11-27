/** A single system setting, rounded to two decimals; no identity or display content. */
export function systemFontScaleMeta(platform:string,scale:number):{fontScale?:number}{
  return platform!=='web'&&Number.isFinite(scale)&&scale>=.5&&scale<=5
    ?{fontScale:Math.round(scale*100)/100}:{};
}

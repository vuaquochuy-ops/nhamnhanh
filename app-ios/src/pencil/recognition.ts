/** Read text without access to the expected answer. No O→0, l→1, answer matching, or truncation. */
export function numericInk(text:string):string|null {
  const value=text.normalize('NFKC').replace(/\s/g,'');
  return /^[0-9]{1,12}$/.test(value)?value:null;
}
export function completeWrittenAnswer(text:string,answerLength:number):string|null {
  const value=numericInk(text);
  return value!==null&&(answerLength>=3||value.length>=answerLength)?value:null;
}
/** Initial recognition pause. Native holds incomplete 3+ digit answers until 1500ms pen-up. */
export function writtenSettleMs(answerLength:number):number { return answerLength>=3?450:240; }

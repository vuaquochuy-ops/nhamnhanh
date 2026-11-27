/** Hai phép đo riêng: màn hình ván đang hiện và cửa sổ 30 giây sau thao tác được nhận. */
export const PLAY_TIME_MEASURE = 'play-time-v1';
export class PlayClock {
 visibleMs=0;inputMs=0;
 private last:number;private wasVisible:boolean;private activeUntil:number;
 constructor(now:number,shown:boolean){this.last=now;this.wasVisible=shown;this.activeUntil=now;}
 sample(now:number,shown:boolean){
  now=Math.max(this.last,now);
  if(this.wasVisible){this.visibleMs+=now-this.last;this.inputMs+=Math.max(0,Math.min(now,this.activeUntil)-this.last);}
  this.last=now;this.wasVisible=shown;
  if(!shown)this.activeUntil=now;
 }
 interact(now:number,shown:boolean){this.sample(now,shown);if(shown)this.activeUntil=now+30000;}
}

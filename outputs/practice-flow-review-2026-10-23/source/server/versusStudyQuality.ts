/** Kiểm định nhị thức hai phía, H0 p=0,5; mẫu lớn dùng xấp xỉ chuẩn có hiệu chỉnh liên tục. */
export function sampleRatio(a:number,b:number){
 const n=a+b;if(!n)return {a,b,n,p:null,failed:false};
 let p:number;
 if(n<=1000){let term=2**(-n),sum=term;for(let k=1;k<=Math.min(a,b);k++){term*= (n-k+1)/k;sum+=term;}p=Math.min(1,2*sum);}
 else{const z=Math.max(0,(Math.abs(a-b)-1)/Math.sqrt(n)),t=1/(1+0.2316419*z),density=Math.exp(-z*z/2)/Math.sqrt(2*Math.PI);p=Math.min(1,2*density*t*(0.319381530+t*(-0.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429)))));}
 return {a,b,n,p,failed:p<0.0005};
}

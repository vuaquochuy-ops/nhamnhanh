import{usesReviewedLayout}from'./review-scope.js';
import{usesMeaningfulProducts}from'./meaningful-products.js';
import{question,level,task,program}from'./engine.js';
import{batchTwoState,BATCH_TWO_IDS,batchTwoKind}from'./batch-two-models.js';
import{otherFamily}from'./progressive-families.js';
import{usesAddSubSequence,usesBridgeSequence}from'./sequence-scope.js';
export const RATE_IDS=['P1-10','P1-50','P2-25','P2-75','P2-20','P3','P4-5','P4-15','P5','P6-up','P6-down','P7'];
export{BATCH_TWO_IDS};
export const ADDITIVE_IDS=['C2','C5','C5a','C5b','C6','C7','C8','C9','C9a','C10','C11','C12-add','C13','C14'];
export const PRODUCT_IDS=['M3','M4','M4a','M6','M7','M9','M10','M11','M12'];
export const BATCH_ONE_IDS=[...ADDITIVE_IDS,...PRODUCT_IDS];
export function modelKind(id){return id==='C2'?'units':ADDITIVE_IDS.includes(id)?'accumulate':PRODUCT_IDS.includes(id)?'products':batchTwoKind(id)??otherFamily(id);}
export const modelBatch=id=>BATCH_ONE_IDS.includes(id)?'1':BATCH_TWO_IDS.includes(id)?'2':null;
export const batchIds=batch=>batch==='1'?BATCH_ONE_IDS:batch==='2'?BATCH_TWO_IDS:batch==='ready'?[...BATCH_ONE_IDS,...BATCH_TWO_IDS]:null;
export function modelStatus(c){return modelKind(c.id)?'progressive':'pending';}
export const MODEL_STATUS_LABELS={progressive:'Hiện dần · Chờ review',pending:'Chờ mô hình'};
// The model reads committed answers only. It never reads input, expected intermediate
// values, or feedback. The exception is an explicitly given ×1 part at support level1.
export function modelState(data,s){const kind=modelKind(s.courseId);if(!kind)return null;const q=question(data,s),l=level(data,s);if(l===3)return null;
 const nodes=program(data,s),last=nodes.at(-1),t=task(data,s),values=s.values;
 const active=t?.id==='final'?last.id:t?.id;
 const slot=node=>{
  const directFinal=node.id===last.id&&Object.hasOwn(values,'final');const has=directFinal||Object.hasOwn(values,node.id),given=l===1&&node.trivial;
  return {id:node.id,value:has?(directFinal?values.final:values[node.id]):given?node.value:null,status:given?'given':has?'done':active===node.id?'active':'waiting',label:node.label};
 };
 const common={kind,level:l,compact:l===2,solved:s.solved,active,final:slot(last)};
 if(modelBatch(s.courseId)==='2')return batchTwoState(s.courseId,q,nodes,slot,common);
 if(kind==='units'){
  const [a,b]=q.prompt.match(/\d+/g).map(Number);return {...common,start:a,added:b,tens:a-a%10,units:a%10,unitResult:slot(nodes[0])};
 }
 if(kind==='accumulate'||s.courseId==='C12-chain'){
  return {...common,mixed:s.courseId==='C12-chain',start:q.nodes[0].args[0],operand:q.nodes.reduce((sum,n)=>sum+n.args[1],0),sign:q.nodes[0].op==='sub'?'−':'+',steps:q.nodes.map(node=>({id:node.id,part:node.args[1],sign:node.op==='sub'?'−':'+',result:slot(node)}))};
 }
 if(kind!=='products')return {...common,nodes:nodes.map(node=>({id:node.id,expression:node.expression,label:node.label,result:slot(node)}))};
 const products=q.nodes.filter(n=>n.op==='mul'&&n.args.every(x=>typeof x==='number'));
 const split=s.courseId==='M4'?11:products.reduce((sum,n)=>sum+n.args[0],0),factor=s.courseId==='M4'?products[0].args[0]:products[0].args[1];
 const parts=products.map(node=>({id:node.id,part:s.courseId==='M4'?node.args[1]:node.args[0],factor,expression:node.expression,result:slot(node)}));
 const merges=q.nodes.filter(n=>n.op==='add'&&nodes.some(x=>x.id===n.id)).map(source=>{const node=nodes.find(n=>n.id===source.id);return {id:node.id,inputs:node.args.map(a=>typeof a==='number'?{value:a,status:'given'}:slot(nodes.find(n=>n.id===a))),result:slot(node)};});
 return {...common,split,factor,parts,merges};
}
export function previewModelState(data,s){
 const seed={...s,phase:'learn',index:0,values:{},solved:true,expanded:false},q=question(data,seed);
 const values=Object.fromEntries(program(data,seed,0).map(n=>[n.id,n.value]));
 if(q.kind==='division')values.factor=values.chunk/q.config.b;
 return {...seed,values};
}

export const visualReviewVersion=id=>id==='C6'?'visual-c6-sequence-v2':['X5a-add','X5a-sub','T1-times25-root','T1-square-product'].includes(id)?'visual-coordinated-stages-v3':['SQ13-19','SQ20-29','SQ30-39','SQ40-50','S9-square'].includes(id)?'visual-square-four-parts-v3':id==='S1'?'visual-square-array-v3':id==='S3'?'visual-doubling-trail-v3':id==='S5'?'visual-cube-two-steps-v3':id==='D3'?'visual-remainder-multiple-bar-v3':['D4','D4a','D5','D6','D7'].includes(id)?'visual-division-near-anchor-v4':['D1','D2'].includes(id)?'visual-division-color-clusters-v4':usesMeaningfulProducts(id)?'visual-meaningful-products-v3':id==='M6'?'visual-m6-branches-v3':id==='M7'?'visual-m7-branches-v3':id==='M5-5'?'visual-m5-5-divide-v5':id==='M5-25'?'visual-m5-25-divide-v4':id==='M4a'?'visual-m4a-branches-v3':id==='M4'?'visual-m4-ten-plus-one-v3':id==='M3'?'visual-m3-branches-v3':id==='M2'?'visual-m2-array-v4':id==='M1'?'visual-m1-array-v4':id==='C12-chain'?'visual-c12-stages-v3':id==='C1'?'visual-c1-counters-v3':usesReviewedLayout(id)?'visual-feedback-v2':id==='C2'?'visual-c2-progressive-v2':usesBridgeSequence(id)?'visual-bridge-sequence-v1':usesAddSubSequence(id)?'visual-add-sub-sequence-v1':RATE_IDS.includes(id)?'visual-rate-example-v2':modelKind(id)?'visual-library-progressive-v1':'library-v1';
export const visualReviewStatus=(id,n)=>n?.status==='approved'&&modelKind(id)&&n.reviewVersion!==visualReviewVersion(id)?'reviewing':n?.status??'unreviewed';

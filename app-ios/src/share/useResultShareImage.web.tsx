import type {CardData} from './shareCard';
export function useResultShareImage():{exportImage:((card:CardData)=>Promise<string>)|undefined;element:null}{return {exportImage:undefined,element:null};}

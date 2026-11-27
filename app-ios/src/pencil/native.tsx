import type {PencilCanvasProps} from './types';
// Web, Android, and test builds never load or require an iOS native view.
export const pencilAvailable=false;
export async function preparePencil():Promise<void>{throw new Error('Pencil unavailable');}
export function PencilCanvas(_props:PencilCanvasProps){return null;}

export const ADD_SUB_SEQUENCE_IDS=['C6','C5','C5a','C5b','C7','C8','C9','C9a','C10','C11','C12-add','C12-chain','C13','C14'];
export const usesAddSubSequence=id=>ADD_SUB_SEQUENCE_IDS.includes(id);

export const BRIDGE_SEQUENCE_IDS=['C3','C4'];
export const usesBridgeSequence=id=>BRIDGE_SEQUENCE_IDS.includes(id);
export const usesStepSequence=id=>usesAddSubSequence(id)||usesBridgeSequence(id);

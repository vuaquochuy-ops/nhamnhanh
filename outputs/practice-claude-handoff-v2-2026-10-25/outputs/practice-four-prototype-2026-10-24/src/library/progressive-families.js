// Explicit families for the 50 scopes outside the first two visual batches.
export const OTHER_FAMILIES={
 recall:['C1','M1','M2','D1','D2','S1','S3','S5'],
 division:['D4','D4a','D5','D6','D7'],
 remainder:['D3'],
 rate:['P4-5','P4-15','P3','P5','P6-up','P6-down','P7'],
 square:['SQ13-19','SQ20-29','SQ30-39','SQ40-50','S9-square'],
 root:['ROOT6-12','ROOT13-19','ROOT20-25','ROOT26-35','ROOT36-50','S9-root'],
 inverse:['X1','X3','X4'],
 expression:['C12-chain','X2-add','X2-sub','X5-add','X5-sub','X5a-add','X5a-sub','X6-add','X6-sub','X8-square-root','X8-root-square','X9','T1-times25-root','T1-square-product'],
 symmetric:['X7']
};
export const OTHER_IDS=Object.values(OTHER_FAMILIES).flat();
export const otherFamily=id=>Object.entries(OTHER_FAMILIES).find(([,ids])=>ids.includes(id))?.[0]??null;

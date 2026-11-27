export const SMALL_DOMAIN_POLICY:string;
export const SMALL_DOMAIN_MIN:Readonly<Record<string,number>>;
export function isSmallDomain(id:string):boolean;
export function applyAssessmentPolicy(data:any):any;
export function legacyAssessment(course:any):any;

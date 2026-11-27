// Approved 26/10: finite domains use every fact once and ceil(90% N).
// Keep the imported question/lesson bank immutable; assessment policy is separate.
export const SMALL_DOMAIN_POLICY='small-domains-20261026-v1';
export const SMALL_DOMAIN_MIN=Object.freeze({S1:9,S3:5,S5:8,'SQ13-19':7,'SQ20-29':9,'SQ30-39':9,'SQ40-50':10,'ROOT6-12':7,'ROOT13-19':7,'ROOT20-25':6,'ROOT26-35':9,'ROOT36-50':14});
export const isSmallDomain=id=>Object.hasOwn(SMALL_DOMAIN_MIN,id);
export function applyAssessmentPolicy(data){return {...data,courses:data.courses.map(c=>isSmallDomain(c.id)?{...c,assessment:{...c.assessment,minQualified:SMALL_DOMAIN_MIN[c.id],pending:false,policyVersion:SMALL_DOMAIN_POLICY}}:c)}};
// Old assessments had no policy snapshot. They remain pending, including results,
// until a fresh START takes the current rule; no historical master is invented.
export function legacyAssessment(c){return isSmallDomain(c.id)?{count:c.assessment.count,minQualified:null,pending:true,policyVersion:'small-domains-pending-v0'}:null;}

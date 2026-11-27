// Read-only audit scoped to Nhẩm Nhanh. Existing EAS-managed key stays in memory.
const {createRequire}=require('node:module'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
// Resolve the installed CLI or an explicit temporary installation; never pin a user's npm cache.
let root=process.env.NHAM_EAS_CLI_ROOT;
if(!root){try{root=path.dirname(require.resolve('eas-cli/package.json'));}catch{
 console.error('Install eas-cli locally, or set NHAM_EAS_CLI_ROOT to its package directory. This audit only reads EAS/Apple.');process.exit(1);
}}
if(!fs.existsSync(path.join(root,'build/commandUtils/EasCommand.js')))throw Error('NHAM_EAS_CLI_ROOT is not a valid eas-cli package directory');
const r=createRequire(path.join(root,'package.json'));
const EasCommand=r('./build/commandUtils/EasCommand').default;
const {CredentialsContext}=r('./build/credentials/context');
const {getAppLookupParamsFromContextAsync}=r('./build/credentials/ios/actions/BuildCredentialsUtils');
const {resolveAscApiKeyForAppCredentialsAsync}=r('./build/credentials/ios/actions/AscApiKeyUtils');
class Audit extends EasCommand{
 static contextDefinition={...this.ContextOptions.LoggedIn,...this.ContextOptions.ProjectConfig,...this.ContextOptions.Analytics,...this.ContextOptions.Vcs};
 async runAsync(){
 const c=await this.getContextAsync(Audit,{nonInteractive:true,withServerSideEnvironment:null});
 const {exp,projectId,projectDir}=c.privateProjectConfig;
 if(projectId!=='2f1fb67a-2ffb-4863-a9b3-3919b9f3a6d0'||exp.ios.bundleIdentifier!=='com.nhamnhanh.app')throw Error('Unexpected project');
 const ctx=new CredentialsContext({projectDir,projectInfo:{exp,projectId},user:c.loggedIn.actor,graphqlClient:c.loggedIn.graphqlClient,analytics:c.analytics,vcsClient:c.vcsClient,nonInteractive:true});
 const app=await getAppLookupParamsFromContextAsync(ctx,{bundleIdentifier:exp.ios.bundleIdentifier});
 const key=(await resolveAscApiKeyForAppCredentialsAsync({graphqlClient:ctx.graphqlClient,app}))?.ascApiKey;
 if(!key?.issuerId)throw Error('Existing team key unavailable');
 const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
 const token=()=>{const now=Math.floor(Date.now()/1000);const unsigned=enc({alg:'ES256',kid:key.keyId,typ:'JWT'})+'.'+enc({iss:key.issuerId,iat:now,exp:now+300,aud:'appstoreconnect-v1'});return unsigned+'.'+crypto.sign('sha256',Buffer.from(unsigned),{key:key.keyP8,dsaEncoding:'ieee-p1363'}).toString('base64url');};
 const errors=[];
 async function get(path){
  if(!/^\/v[12]\//.test(path))throw Error('Only Apple API paths allowed');
  const response=await fetch('https://api.appstoreconnect.apple.com'+path,{method:'GET',headers:{Authorization:'Bearer '+token()}});
  const j=await response.json();
  if(!response.ok){errors.push({path,status:response.status,errors:(j.errors||[]).map(e=>({code:e.code,detail:e.detail}))});return null;}
  return j;
 }
 const id='6823474910';
 const [appRecord,versions,infos,price,availability,builds]=await Promise.all([
  get('/v1/apps/'+id),get('/v1/apps/'+id+'/appStoreVersions?limit=20'),get('/v1/apps/'+id+'/appInfos'),get('/v1/apps/'+id+'/appPriceSchedule'),get('/v1/apps/'+id+'/appAvailabilityV2'),get('/v1/builds?filter[app]='+id+'&sort=-uploadedDate&limit=10&include=preReleaseVersion')]);
 const betaDetails=await Promise.all((builds?.data||[]).map(b=>get('/v1/builds/'+b.id+'/buildBetaDetail')));
 const result={betaDetails,checkedAt:new Date().toISOString(),app:appRecord?.data,versions:[],appInfos:[],price:price?.data,availability:availability?.data,recentBuilds:builds?.data,preReleaseVersions:builds?.included,errors};
 // Apps contain no user credentials; trim optional IDs / SKU we don't need in the audit.
 if(result.app){const a=result.app.attributes;result.app={id:result.app.id,attributes:Object.fromEntries(['name','bundleId','primaryLocale','contentRightsDeclaration','isOrEverWasMadeForKids'].map(k=>[k,a[k]]))};}
 for(const v of versions?.data||[]){
  if(v.attributes.platform!=='IOS')continue;
  const [localizations,review,selectedBuild]=await Promise.all([get('/v1/appStoreVersions/'+v.id+'/appStoreVersionLocalizations'),get('/v1/appStoreVersions/'+v.id+'/appStoreReviewDetail'),get('/v1/appStoreVersions/'+v.id+'/build')]);
  const record={id:v.id,attributes:v.attributes,selectedBuild:selectedBuild?.data?{id:selectedBuild.data.id,attributes:selectedBuild.data.attributes}:null,localizations:[]};
  if(review?.data){const a=review.data.attributes;record.review={id:review.data.id,demoAccountRequired:a.demoAccountRequired,hasDemoUsername:!!a.demoAccountName,hasDemoPassword:!!a.demoAccountPassword,hasNotes:!!a.notes,contactFields:Object.fromEntries(['contactFirstName','contactLastName','contactPhone','contactEmail'].map(k=>[k,!!a[k]]))};}else record.review=null;
  for(const loc of localizations?.data||[]){const sets=await get('/v1/appStoreVersionLocalizations/'+loc.id+'/appScreenshotSets?limit=100');const lr={id:loc.id,attributes:loc.attributes,screenshotSets:[]};for(const set of sets?.data||[]){const imgs=await get('/v1/appScreenshotSets/'+set.id+'/appScreenshots?limit=50');lr.screenshotSets.push({id:set.id,attributes:set.attributes,screenshots:(imgs?.data||[]).map(x=>({id:x.id,fileName:x.attributes.fileName,state:x.attributes.assetDeliveryState,imageAsset:x.attributes.imageAsset}))});}record.localizations.push(lr);}
  result.versions.push(record);
 }
 for(const info of infos?.data||[]){const [loc,age]=await Promise.all([get('/v1/appInfos/'+info.id+'/appInfoLocalizations'),get('/v1/appInfos/'+info.id+'/ageRatingDeclaration')]);result.appInfos.push({id:info.id,attributes:info.attributes,relationships:info.relationships,categories:await Promise.all(['primaryCategory','primarySubcategoryOne','secondaryCategory'].map(k=>get('/v1/appInfos/'+info.id+'/'+k))),localizations:loc?.data,ageRating:age?.data});}
 if(availability?.data){const av=await get('/v2/appAvailabilities/'+availability.data.id+'/territoryAvailabilities?limit=200');result.availability.territorySummary=av?.data?.reduce((a,x)=>{a.total++;if(x.attributes?.available)a.available++;return a;},{total:0,available:0});}
 result.pricingDetail={baseTerritory:price?.data ? await get('/v1/appPriceSchedules/'+price.data.id+'/baseTerritory') : null,manualPrices:price?.data ? await get('/v1/appPriceSchedules/'+price.data.id+'/manualPrices?include=appPricePoint,territory&limit=200') : null};
 console.log(JSON.stringify({checkedAt:result.checkedAt,app:result.app,recentBuilds:(result.recentBuilds||[]).map(b=>({id:b.id,number:b.attributes.version,uploadedDate:b.attributes.uploadedDate,processingState:b.attributes.processingState,expired:b.attributes.expired})),versions:result.versions.map(v=>({version:v.attributes.versionString,state:v.attributes.appStoreState,selectedBuild:v.selectedBuild?.attributes?.version,localizations:v.localizations.map(l=>({locale:l.attributes.locale,description:!!l.attributes.description,supportUrl:l.attributes.supportUrl,screenshots:l.screenshotSets.reduce((n,s)=>n+s.screenshots.length,0)})),review:v.review})),appInfoCount:result.appInfos.length,availability:result.availability?.territorySummary,pricing:result.pricingDetail,errors},null,2));
 }
}
Audit.run([],root).catch(e=>{console.error('Read-only audit failed:',e.message);process.exitCode=1;});

export interface UpdateLaunchMetadata {
 updateId?:string|null;runtimeVersion?:string|null;channel?:string|null;isEmbeddedLaunch?:boolean;
}
/** Only deployed runtime identifiers, not arbitrary manifests, paths or URLs. */
export function cleanUpdateLaunch(input:UpdateLaunchMetadata):UpdateLaunchMetadata{
 const output:UpdateLaunchMetadata={};
 if(input.updateId===null||typeof input.updateId==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(input.updateId))output.updateId=input.updateId;
 if(input.runtimeVersion===null||typeof input.runtimeVersion==='string'&&/^[a-f0-9]{40,64}$/i.test(input.runtimeVersion))output.runtimeVersion=input.runtimeVersion;
 if(input.channel===null||input.channel==='production'||input.channel==='preview')output.channel=input.channel;
 if(typeof input.isEmbeddedLaunch==='boolean')output.isEmbeddedLaunch=input.isEmbeddedLaunch;
 return output;
}

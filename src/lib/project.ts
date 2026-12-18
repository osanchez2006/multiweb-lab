import { parseSettings,parseStock,parseParts,type Unit,type Objective } from './cut.ts';
export const PROJECT_MAX_BYTES=512*1024;
export const PROJECT_FIELDS=['unit','objective','kerf','trimStart','trimEnd','minRemnant','stock','parts'] as const;
export type ProjectInputs={unit:Unit;objective:Objective;kerf:string;trimStart:string;trimEnd:string;minRemnant:string;stock:string;parts:string};
export type CutProject={format:'cut-toolkit-project';version:1;name:string;inputs:ProjectInputs};
function object(value:unknown):Record<string,unknown>{if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid project object.');return value as Record<string,unknown>;}
export function readProject(value:unknown):CutProject{
 const root=object(value);if(root.format!=='cut-toolkit-project'||root.version!==1)throw Error('Unsupported cut project format or version.');
 if(typeof root.name!=='string'||!root.name.trim()||root.name.length>80||/[\u0000-\u001f]/.test(root.name))throw Error('Enter a project name of 1–80 printable characters.');
 const source=object(root.inputs);
 for(const key of PROJECT_FIELDS)if(typeof source[key]!=='string'||(source[key] as string).length>(key==='stock'||key==='parts'?60000:12))throw Error('Invalid project input: '+key);
 const inputs=Object.fromEntries(PROJECT_FIELDS.map(k=>[k,source[k]])) as ProjectInputs;
 if(inputs.unit!=='mm'&&inputs.unit!=='in'||inputs.objective!=='purchase'&&inputs.objective!=='material')throw Error('Unsupported project unit or objective.');
 const s=parseSettings(inputs);parseStock(inputs.stock,s.unit);parseParts(inputs.parts,s.unit);
 return {format:'cut-toolkit-project',version:1,name:root.name.trim(),inputs};
}
export function encodeProject(name:string,inputs:ProjectInputs):string{
 const text=JSON.stringify(readProject({format:'cut-toolkit-project',version:1,name,inputs}),null,2)+'\n';
 if(new TextEncoder().encode(text).byteLength>PROJECT_MAX_BYTES)throw Error('Project exceeds 512 KiB.');
 return text;
}
export function decodeProject(text:string):CutProject{
 if(text.length>PROJECT_MAX_BYTES||new TextEncoder().encode(text).byteLength>PROJECT_MAX_BYTES)throw Error('Project exceeds 512 KiB.');
 let raw:unknown;try{raw=JSON.parse(text.replace(/^\uFEFF/,''));}catch{throw Error('Project is not valid JSON.');}
 return readProject(raw);
}

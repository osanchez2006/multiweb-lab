import {PDFDocument,PDFDict,PDFArray,PDFStream,PDFName,degrees,type PDFObject} from 'pdf-lib';
import {checkFiles,checkSources,parsePlan,MAX_FILE_BYTES,MAX_TOTAL_BYTES,type InspectedSource} from './packet.ts';
const blocked=new Set(['/AcroForm','/XFA','/AA','/OpenAction','/JavaScript','/JS','/Launch','/EmbeddedFiles','/RichMedia','/Annots','/Collection','/AF','/Perms','/Sig','/Movie','/Sound','/GoToR','/SubmitForm','/ImportData']);
/** Conservative feature gate, not a sanitizer or a proof that a document is safe. */
export function rejectInteractive(doc:PDFDocument){
 const seen=new Set<PDFObject>();let visited=0;
 const walk=(o:PDFObject,depth:number)=>{
  if(seen.has(o))return;seen.add(o);
  if(++visited>200000||depth>80)throw Error('PDF structure exceeds inspection limits.');
  if(o instanceof PDFName&&blocked.has(o.toString()))throw Error('Interactive, attached or signed PDF features are not supported.');
  if(o instanceof PDFStream){walk(o.dict,depth+1);return;}
  if(o instanceof PDFDict){for(const [k,v] of o.entries()){
   if(blocked.has(k.toString())){if(k.toString()==='/Annots'&&v instanceof PDFArray&&v.size()===0)continue;throw Error('Interactive, attached or signed PDF features are not supported.');}
   walk(v,depth+1);
  }}else if(o instanceof PDFArray){for(let i=0;i<o.size();i++)walk(o.get(i),depth+1);}
 };
 for(const [,o] of doc.context.enumerateIndirectObjects())walk(o,0);
}
export async function sha256(bytes:Uint8Array<ArrayBuffer>){const digest=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('');}
export type InputFile={name:string;size:number;arrayBuffer():Promise<ArrayBuffer>};
export async function inspectFiles(files:InputFile[]){
 checkFiles(files);const docs:PDFDocument[]=[],sources:InspectedSource[]=[];
 for(const [i,file] of files.entries()){
  try{
   const bytes=new Uint8Array(await file.arrayBuffer());if(bytes.length!==file.size||bytes.length>MAX_FILE_BYTES)throw Error('Unexpected input size.');
   if(new TextDecoder().decode(bytes.subarray(0,5))!=='%PDF-')throw Error('File does not start with a PDF header.');
   const d=await PDFDocument.load(bytes,{ignoreEncryption:false,throwOnInvalidObject:true,updateMetadata:false});rejectInteractive(d);
   const count=d.getPageCount();sources.push({name:file.name,pages:count,bytes:bytes.length,sha256:await sha256(bytes)});checkSources(sources);docs.push(d);
  }catch(e){throw Error('Source '+(i+1)+': '+(e instanceof Error?e.message:'Unable to read PDF.'));}
 }
 return {docs,sources};
}
export async function buildPacket(files:InputFile[],plan:string,packetName:string){
 const {docs,sources}=await inspectFiles(files);const packet=parsePlan(plan,sources).find(p=>p.name===packetName);if(!packet)throw Error('Unknown packet.');
 const out=await PDFDocument.create();out.setTitle(packet.name);
 for(const p of packet.pages){
  // Separate copies allow repeated source pages with different rotations.
  const [copy]=await out.copyPages(docs[p.source-1],[p.page-1]);
  copy.setRotation(degrees(((copy.getRotation().angle+p.rotation)%360+360)%360));out.addPage(copy);
 }
 const bytes=await out.save({useObjectStreams:true,addDefaultPage:false});
 if(bytes.byteLength>MAX_TOTAL_BYTES)throw Error('Output exceeds 24 MiB; use smaller packets.');
 const reread=await PDFDocument.load(bytes,{throwOnInvalidObject:true,updateMetadata:false});
 if(reread.getPageCount()!==packet.pages.length)throw Error('Output page count did not match the reviewed plan.');
 return {bytes,packet,sources,sha256:await sha256(new Uint8Array(bytes))};
}

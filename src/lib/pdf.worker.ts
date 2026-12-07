import {inspectFiles,buildPacket} from './pdf-engine';
type Job={kind:'inspect'|'build';files:File[];plan?:string;name?:string};
self.addEventListener('message',async(event:MessageEvent<Job>)=>{
 try{const j=event.data;if(j.kind==='inspect'){const {sources}=await inspectFiles(j.files);self.postMessage({kind:'inspect',sources});}
 else if(j.kind==='build'){const r=await buildPacket(j.files,j.plan??'',j.name??'');self.postMessage({kind:'build',...r});}
 else throw Error('Unknown job.');}catch(e){self.postMessage({error:e instanceof Error?e.message:'PDF processing failed.'});}
});

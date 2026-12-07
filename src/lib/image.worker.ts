import {zipSync,strToU8} from 'fflate';
import {checkFiles,parseProfiles,inspectHeader,geometry,qualitySteps,sourcePath,MAX_OUTPUT_BYTES,type Profile} from './variants';
type Job={files:File[];profiles:string};
self.addEventListener('message',async(event:MessageEvent<Job>)=>{
 try{
  const {files,profiles:raw}=event.data;checkFiles(files);const profiles=parseProfiles(raw,files.length);
  const entries:Record<string,Uint8Array>=Object.create(null),report:{version:number;profiles:Profile[];sources:unknown[];outputs:unknown[];passed:number;failed:number}={version:1,profiles,sources:[],outputs:[],passed:0,failed:0};let totalBytes=0;
  for(const [index,file] of files.entries()){
   let bitmap:ImageBitmap|undefined;
   try{
    const bytes=new Uint8Array(await file.arrayBuffer());if(bytes.length!==file.size)throw Error('Unexpected file size.');
    const header=inspectHeader(bytes);bitmap=await createImageBitmap(new Blob([bytes],{type:'image/'+header.format}),{imageOrientation:'from-image'});
    const w=bitmap.width,h=bitmap.height;if(!((w===header.width&&h===header.height)||(w===header.height&&h===header.width)))throw Error('Decoded dimensions do not match source header.');
    report.sources.push({index:index+1,name:file.name,bytes:file.size,width:w,height:h,header});
    for(const p of profiles){
     try{
      const g=geometry(w,h,p),canvas=new OffscreenCanvas(p.width,p.height),ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable.');
      if(p.background!=='transparent'){ctx.fillStyle=p.background;ctx.fillRect(0,0,p.width,p.height);}
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,g.x,g.y,g.width,g.height);
      let result:Blob|undefined,lastBytes=0,usedQuality:number|null=null;
      for(const q of qualitySteps(p)){const blob=await canvas.convertToBlob({type:'image/'+p.format,...(q===null?{}:{quality:q})});if(blob.type!=='image/'+p.format)throw Error('Requested output format is not supported by this browser.');lastBytes=blob.size;if(!p.maxKiB||blob.size<=p.maxKiB*1024){result=blob;usedQuality=q;break;}}
      if(!result)throw Error('Byte budget not met; last attempt '+lastBytes+' bytes.');
      if(totalBytes+result.size>MAX_OUTPUT_BYTES)throw Error('Batch output exceeds 40 MiB.');
      const path=sourcePath(file.name,index,p);entries[path]=new Uint8Array(await result.arrayBuffer());totalBytes+=result.size;
      report.outputs.push({source:index+1,profile:p.name,status:'passed',path,width:p.width,height:p.height,bytes:result.size,quality:usedQuality,geometry:g});report.passed++;
     }catch(e){report.outputs.push({source:index+1,profile:p.name,status:'failed',error:e instanceof Error?e.message:'Variant failed.'});report.failed++;}
     self.postMessage({kind:'progress',done:report.passed+report.failed,total:files.length*profiles.length});
    }
   }catch(e){report.sources.push({index:index+1,name:file.name,error:e instanceof Error?e.message:'Source failed.'});for(const p of profiles){report.outputs.push({source:index+1,profile:p.name,status:'failed',error:'Source could not be decoded.'});report.failed++;}self.postMessage({kind:'progress',done:report.passed+report.failed,total:files.length*profiles.length});}
   finally{bitmap?.close();}
  }
  entries['manifest.json']=strToU8(JSON.stringify(report,null,2));const zip=zipSync(entries,{level:0});(self as unknown as {postMessage(message:unknown,transfer:Transferable[]):void}).postMessage({kind:'complete',report,zip},[zip.buffer]);
 }catch(e){self.postMessage({kind:'error',error:e instanceof Error?e.message:'Batch failed.'});}
});

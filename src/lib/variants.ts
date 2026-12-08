export const MAX_INPUT=8*1024*1024,MAX_TOTAL_INPUT=24*1024*1024,MAX_SOURCE_PIXELS=16_000_000,MAX_BATCH_PIXELS=48_000_000,MAX_OUTPUT_BYTES=40*1024*1024;
export const HEADER='name\twidth\theight\tfit\tformat\tquality\tmax_kib\tbackground\tupscale';
export const SAMPLE=HEADER+'\nsquare\t800\t800\tcontain\tjpeg\t85\t200\t#ffffff\tno\nwide\t1200\t630\tcover\twebp\t85\t300\t#ffffff\tyes';
export type Profile={name:string;width:number;height:number;fit:'contain'|'cover';format:'jpeg'|'png'|'webp';quality:number;maxKiB:number;background:string;upscale:boolean};
export type Dimensions={width:number;height:number;format:'png'|'jpeg'};
function int(s:string,min:number,max:number,name:string){if(!/^[0-9]{1,6}$/.test(s)||Number(s)<min||Number(s)>max)throw Error(name+' must be '+min+'–'+max+'.');return Number(s);}
export function checkFiles(files:{size:number}[]){if(!files.length||files.length>12)throw Error('Choose 1–12 images.');if(files.some(f=>!Number.isSafeInteger(f.size)||f.size<1||f.size>MAX_INPUT))throw Error('Each source must be 1 byte–8 MiB.');if(files.reduce((a,f)=>a+f.size,0)>MAX_TOTAL_INPUT)throw Error('Total input exceeds 24 MiB.');}
export function parseProfiles(text:string,count:number){
 if(text.length>10000||!Number.isInteger(count)||count<1||count>12)throw Error('Invalid batch or profile input.');
 const rows=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(s=>s.trim()!=='');if(rows.shift()!==HEADER||!rows.length||rows.length>4)throw Error('Use the exact TSV header and 1–4 profiles.');
 const names=new Set<string>();let pixels=0;
 const profiles=rows.map((row,i):Profile=>{try{
  const c=row.split('\t');if(c.length!==9)throw Error('Expected nine columns.');
  const [name,w,h,fit,format,q,cap,background,upscale]=c;
  if(!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,39}$/.test(name)||/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i.test(name)||names.has(name.toLowerCase()))throw Error('Profile names must be safe, unique and not reserved device names.');names.add(name.toLowerCase());
  if(!['contain','cover'].includes(fit)||!['jpeg','png','webp'].includes(format)||!['yes','no'].includes(upscale))throw Error('Invalid fit, format or upscale setting.');
  if(!/^#[0-9a-fA-F]{6}$/.test(background)&&background!=='transparent')throw Error('Use #RRGGBB or transparent.');if(format==='jpeg'&&background==='transparent')throw Error('JPEG needs an opaque background.');
  const width=int(w,1,2048,'Width'),height=int(h,1,2048,'Height'),quality=int(q,30,100,'Quality'),maxKiB=int(cap,0,8192,'Budget');pixels+=width*height*count;
  return {name,width,height,fit:fit as Profile['fit'],format:format as Profile['format'],quality,maxKiB,background,upscale:upscale==='yes'};
 }catch(e){throw Error('Profile '+(i+1)+': '+(e instanceof Error?e.message:'Invalid settings.'));}});
 if(pixels>MAX_BATCH_PIXELS)throw Error('Batch exceeds 48 million output pixels; reduce sources or sizes.');return profiles;
}
export function geometry(w:number,h:number,p:Profile){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>MAX_SOURCE_PIXELS)throw Error('Invalid or oversized decoded image.');
 let scale=p.fit==='contain'?Math.min(p.width/w,p.height/h):Math.max(p.width/w,p.height/h);
 if(!p.upscale&&scale>1){if(p.fit==='cover')throw Error('Cover needs upscaling but it is disabled.');scale=1;}
 const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale));
 return {width,height,x:(p.width-width)/2,y:(p.height-height)/2,scale,cropped:width>p.width||height>p.height};
}
export function qualitySteps(p:Profile){if(p.format==='png')return [null];const q=[p.quality];if(p.maxKiB)for(let next=p.quality-10;next>30;next-=10)q.push(next);if(p.maxKiB&&q.at(-1)!==30)q.push(30);return q.map(n=>n/100);}
function bounds(width:number,height:number,format:Dimensions['format']):Dimensions{if(width<1||height<1||width*height>MAX_SOURCE_PIXELS||width>8192||height>8192)throw Error('Source exceeds 16 million pixels or 8192 pixels per side.');return {width,height,format};}
export function inspectHeader(b:Uint8Array):Dimensions{
 const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 if(b.length>=33&&[137,80,78,71,13,10,26,10].every((x,i)=>b[i]===x)){
  if(v.getUint32(8)!==13||String.fromCharCode(...b.subarray(12,16))!=='IHDR')throw Error('Invalid PNG header.');
  const d=bounds(v.getUint32(16),v.getUint32(20),'png');let pos=8,ended=false;
  while(pos+12<=b.length){const size=v.getUint32(pos),end=pos+12+size;if(end>b.length)throw Error('Invalid PNG chunk.');const type=String.fromCharCode(...b.subarray(pos+4,pos+8));if(['acTL','fcTL','fdAT'].includes(type))throw Error('Animated PNG is not supported.');pos=end;if(type==='IEND'){ended=true;break;}}
  if(!ended||pos!==b.length)throw Error('Invalid PNG ending.');return d;
 }
 if(b.length>=4&&b[0]===255&&b[1]===216){
  let pos=2;while(pos<b.length){if(b[pos++]!==255)throw Error('Invalid JPEG marker.');while(b[pos]===255)pos++;const marker=b[pos++];if(marker===217||marker===218)break;if(marker===1||marker>=208&&marker<=215)continue;if(pos+2>b.length)break;const len=v.getUint16(pos);if(len<2||pos+len>b.length)throw Error('Invalid JPEG segment.');
   if([192,193,194].includes(marker)){if(len<8)throw Error('Invalid JPEG dimensions.');return bounds(v.getUint16(pos+5),v.getUint16(pos+3),'jpeg');}
   pos+=len;
  }throw Error('Unsupported or invalid JPEG frame.');
 }
 throw Error('Only static PNG and JPEG sources are supported.');
}
export function sourcePath(name:string,index:number,p:Profile){const safe=name.replace(/\.[^.]*$/,'').replace(/[^A-Za-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)||'image';return p.name+'/'+String(index+1).padStart(2,'0')+'-'+safe+'.'+(p.format==='jpeg'?'jpg':p.format);}

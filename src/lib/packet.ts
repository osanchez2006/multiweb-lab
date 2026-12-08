export const MAX_FILES=8,MAX_FILE_BYTES=12*1024*1024,MAX_TOTAL_BYTES=24*1024*1024,MAX_SOURCE_PAGES=500,MAX_PACKET_PAGES=300,MAX_PLAN_PAGES=600,MAX_PACKETS=10;
export const HEADER='packet\tsource\tpages\trotation';
export type Source={name:string;pages:number};
export type InspectedSource=Source&{bytes:number;sha256:string};
export type PageRef={source:number;page:number;rotation:0|90|180|270};
export type Packet={name:string;pages:PageRef[]};
export function checkFiles(files:{size:number;name:string}[]){
 if(!files.length||files.length>MAX_FILES)throw Error('Choose 1–8 PDF files.');
 if(files.some(f=>!Number.isSafeInteger(f.size)||f.size<=0||f.size>MAX_FILE_BYTES))throw Error('Each PDF must be nonempty and at most 12 MiB.');
 if(files.reduce((a,f)=>a+f.size,0)>MAX_TOTAL_BYTES)throw Error('Total input exceeds 24 MiB.');
}
export function checkSources(sources:Source[]){
 if(!sources.length||sources.length>MAX_FILES||sources.some(s=>!Number.isInteger(s.pages)||s.pages<1||s.pages>MAX_SOURCE_PAGES)||sources.reduce((a,s)=>a+s.pages,0)>MAX_SOURCE_PAGES)throw Error('Source files must contain 1–500 pages in total.');
}
export function pageRange(value:string,count:number){
 if(!Number.isInteger(count)||count<1||count>MAX_SOURCE_PAGES)throw Error('Invalid source page count.');
 if(value==='all')return Array.from({length:count},(_,i)=>i+1);
 if(value.length>6000)throw Error('Page expression too long.');
 const output:number[]=[];
 for(const raw of value.split(',')){
  const match=raw.trim().match(/^([1-9][0-9]{0,2})(?:\s*-\s*([1-9][0-9]{0,2}))?$/);
  if(!match)throw Error('Use page numbers, ranges or all.');
  const start=Number(match[1]),end=Number(match[2]??match[1]);
  if(start>count||end>count)throw Error('Page outside source document.');
  const step=start<=end?1:-1;for(let p=start;;p+=step){output.push(p);if(output.length>MAX_PACKET_PAGES)throw Error('A packet cannot exceed 300 pages.');if(p===end)break;}
 }
 return output;
}
export function parsePlan(raw:string,sources:Source[]):Packet[]{
 checkSources(sources);if(raw.length>60000)throw Error('Plan exceeds 60,000 characters.');
 const lines=raw.replace(/^\uFEFF/,'').split(/\r\n|\n|\r/).filter(s=>s.trim()!=='');
 if(lines.shift()!==HEADER||!lines.length||lines.length>500)throw Error('Use the exact TSV header and 1–500 rows.');
 const packets=new Map<string,Packet>(),names=new Map<string,string>();let total=0;
 for(const [index,line] of lines.entries()){
  try{
   const cells=line.split('\t');if(cells.length!==4)throw Error('Expected four tab-separated columns.');
   const [name,sourceRaw,range,rotationRaw]=cells;
   if(!/^[A-Za-z0-9][A-Za-z0-9_-]{0,59}$/.test(name)||/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$/i.test(name))throw Error('Use a safe packet name, 1–60 letters, digits, hyphens or underscores.');
   const low=name.toLowerCase();if(names.has(low)&&names.get(low)!==name)throw Error('Packet names cannot differ only by letter case.');
   if(!/^[1-8]$/.test(sourceRaw)||Number(sourceRaw)>sources.length)throw Error('Choose a listed source number.');
   if(!['0','90','180','270'].includes(rotationRaw))throw Error('Rotation must be 0, 90, 180 or 270.');
   const source=Number(sourceRaw),rotation=Number(rotationRaw) as PageRef['rotation'];
   const pages=pageRange(range,sources[source-1].pages);
   if(!packets.has(name)){if(packets.size>=MAX_PACKETS)throw Error('At most 10 packets.');packets.set(name,{name,pages:[]});names.set(low,name);}
   const packet=packets.get(name)!;
   if(packet.pages.length+pages.length>MAX_PACKET_PAGES||total+pages.length>MAX_PLAN_PAGES)throw Error('Output exceeds 300 pages per packet or 600 total.');
   for(const page of pages)packet.pages.push({source,page,rotation});total+=pages.length;
  }catch(e){throw Error('Plan row '+(index+2)+': '+(e instanceof Error?e.message:'Invalid row.'));}
 }
 return [...packets.values()];
}
export function templatePlan(sources:Source[]){
 checkSources(sources);
 return HEADER+'\n'+sources.map((s,i)=>'packet-'+(i+1)+'\t'+(i+1)+'\t'+(s.pages>MAX_PACKET_PAGES?'1-'+MAX_PACKET_PAGES:'all')+'\t0').join('\n');
}

export function appendPlanRow(raw:string,row:{name:string;source:number;pages:string;rotation:number},sources:Source[]){const candidate=raw.trimEnd()+'\n'+[row.name,row.source,row.pages,row.rotation].join('\t');parsePlan(candidate,sources);return candidate;}

import { Parser } from 'saxen';

export const MAX_XLSX_BYTES=8_000_000;
const MAX_INFLATED=24_000_000, MAX_ENTRY=12_000_000;
function fail(message:string):never{throw new Error(message);}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function xmlGuard(xml:string){
 if(/<!\s*(DOCTYPE|ENTITY)\b/i.test(xml))fail('XML DTDs and entities are not supported.');
 const parser=new Parser();
 let root='',count=0,rows=0,cols=0;
 parser.on('error',()=>fail('Invalid workbook XML.'));
 parser.on('warn',()=>fail('Malformed workbook XML.'));
 parser.on('openTag',(qualified:string,attrs:()=>Record<string,string>)=>{
  const name=qualified.split(':').at(-1)!;
  if(!root)root=name;
  if(root==='Relationships'&&name==='Relationship'&&attrs().TargetMode?.toLowerCase()==='external')fail('External relationships are not supported.');
  if(root!=='worksheet')return;
  if(name==='mergeCell')fail('Merged cells are not supported. Use an unmerged values-only table.');
  if(name==='f')fail('Formula cells are not supported. Save a values-only copy first.');
  if(name==='row'){
   const r=attrs().r;
   if(!r||!/^\d{1,6}$/.test(r)||Number(r)<1||Number(r)>100001)fail('Worksheet row exceeds the supported range.');
   rows=Math.max(rows,Number(r));
  }
  if(name==='c'){
   const a=attrs(),match=/^([A-Z]{1,3})([1-9]\d{0,5})$/.exec(a.r??'');
   if(!match)fail('Unsupported worksheet cell address.');
   const column=[...match[1]].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0),row=Number(match[2]);
   if(a.t==='e'||column>100||row>100001||++count>1_000_000)fail('Worksheet contains unsupported cells or exceeds its limits.');
   rows=Math.max(rows,row);cols=Math.max(cols,column);
  }
  if(rows*cols>1_000_000)fail('Worksheet grid exceeds one million cells.');
 });
 parser.parse(xml);
}
/** Inspect central/local ZIP records and actually inflate bounded entry streams before handing the file to the XLSX parser. */
export async function validateXlsxArchive(buffer:ArrayBuffer){
 if(buffer.byteLength<22||buffer.byteLength>MAX_XLSX_BYTES)fail('XLSX must be between 22 bytes and 8 MB.');
 const bytes=new Uint8Array(buffer),v=new DataView(buffer);
 const u16=(p:number)=>v.getUint16(p,true),u32=(p:number)=>v.getUint32(p,true);
 let end=-1;
 for(let p=bytes.length-22;p>=Math.max(0,bytes.length-65557);p--)if(u32(p)===0x06054b50&&p+22+u16(p+20)===bytes.length){end=p;break;}
 if(end<0||u16(end+4)||u16(end+6))fail('Invalid or multi-disk ZIP workbook.');
 const count=u16(end+10),size=u32(end+12),start=u32(end+16);
 if(!count||count>1000||u16(end+8)!==count||start+size!==end)fail('Unsupported ZIP64 or invalid archive directory.');
 let p=start,total=0;
 const names=new Set<string>(),ranges:{from:number;to:number}[]=[];
 const decoder=new TextDecoder('utf-8',{fatal:true});
 for(let i=0;i<count;i++){
  if(p+46>end||u32(p)!==0x02014b50)fail('Invalid ZIP directory entry.');
  const flags=u16(p+8),method=u16(p+10),crc=u32(p+16),compressed=u32(p+20),inflated=u32(p+24),nameLength=u16(p+28),extraLength=u16(p+30),commentLength=u16(p+32),offset=u32(p+42);
  if(p+46+nameLength+extraLength+commentLength>end||u16(p+34)||flags&~0x080e||![0,8].includes(method))fail('Unsupported ZIP entry.');
  if(inflated>MAX_ENTRY||(total+=inflated)>MAX_INFLATED||compressed>MAX_XLSX_BYTES)fail('Workbook expands beyond the supported size.');
  const name=decoder.decode(bytes.subarray(p+46,p+46+nameLength));
  if(!name||name.includes('\\')||name.startsWith('/')||name.split('/').includes('..')||names.has(name))fail('Invalid or duplicate archive paths.');
  if(/vbaProject|externalLinks|oleObjects|embeddings/i.test(name))fail('Macros, external workbook links and embedded objects are not supported.');
  names.add(name);
  if(offset+30>start||u32(offset)!==0x04034b50||u16(offset+6)!==flags||u16(offset+8)!==method)fail('Invalid ZIP local header.');
  const localName=u16(offset+26),localExtra=u16(offset+28),dataStart=offset+30+localName+localExtra,dataEnd=dataStart+compressed;
  if(dataEnd>start||decoder.decode(bytes.subarray(offset+30,offset+30+localName))!==name)fail('ZIP entry bounds or names do not match.');
  let rangeEnd=dataEnd;
  if(flags&8){
   let d=dataEnd;if(d+4<=start&&u32(d)===0x08074b50)d+=4;
   if(d+12>start||u32(d)!==crc||u32(d+4)!==compressed||u32(d+8)!==inflated)fail('Invalid ZIP data descriptor.');
   rangeEnd=d+12;
  }else if(u32(offset+14)!==crc||u32(offset+18)!==compressed||u32(offset+22)!==inflated)fail('ZIP size metadata does not match.');
  ranges.push({from:offset,to:rangeEnd});
  if(method===0&&compressed!==inflated)fail('Invalid stored ZIP size.');
  const xml=/\.(xml|rels)$/i.test(name);
  const stream=new Blob([buffer.slice(dataStart,dataEnd)]).stream();
  const reader=(method===8?stream.pipeThrough(new DecompressionStream('deflate-raw')):stream).getReader();
  let actual=0,source='',actualCrc=0xffffffff;
  const textDecoder=new TextDecoder('utf-8',{fatal:true});
  try{while(true){const {done,value}=await reader.read();if(done)break;actual+=value.byteLength;if(actual>inflated||actual>MAX_ENTRY)fail('Decompressed data exceeds its declared size.');for(const byte of value)actualCrc=crcTable[(actualCrc^byte)&255]^(actualCrc>>>8);if(xml)source+=textDecoder.decode(value,{stream:true});}}
  finally{await reader.cancel().catch(()=>{});}
  if(actual!==inflated)fail('Decompressed size does not match its directory.');
  if(((actualCrc^0xffffffff)>>>0)!==crc)fail('Workbook archive checksum does not match.');
  if(xml){source+=textDecoder.decode();xmlGuard(source);}
  p+=46+nameLength+extraLength+commentLength;
 }
 if(p!==end||!names.has('xl/workbook.xml')||!names.has('[Content_Types].xml'))fail('Not a supported XLSX workbook.');
 ranges.sort((a,b)=>a.from-b.from);
 for(let i=1;i<ranges.length;i++)if(ranges[i].from<ranges[i-1].to)fail('Overlapping ZIP entries are not supported.');
}

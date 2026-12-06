import { readSheet } from 'read-excel-file/universal-single-thread';
import { validateXlsxArchive } from './xlsx-guard';
import { parseCsv, MAX_CHARS, MAX_ROWS } from './csv';
self.addEventListener('message',async(event:MessageEvent<{file:File;sheet:number}>)=>{
 try{
  const {file,sheet}=event.data;
  if(!Number.isInteger(sheet)||sheet<1||sheet>100)throw new Error('Choose a sheet number from 1 to 100.');
  const buffer=await file.arrayBuffer();
  await validateXlsxArchive(buffer);
  const rows=await readSheet(buffer,sheet,{trim:false,parseNumber:(value:string)=>value});
  if(!Array.isArray(rows)||!rows.length||rows.length>MAX_ROWS+1)throw new Error('Worksheet is empty or exceeds the row limit.');
  const width=rows[0].length;
  if(!width||width>100||width*rows.length>1_000_000)throw new Error('Worksheet exceeds its supported grid.');
  const quote=(value:unknown)=>{let text:string;if(value===null||value===undefined)text='';else if(value instanceof Date){if(!Number.isFinite(value.getTime()))throw new Error('Invalid date in workbook.');text=value.toISOString();}else if(typeof value==='number'||typeof value==='boolean'||typeof value==='string')text=String(value);else throw new Error('Unsupported cell type.');return '"'+text.replaceAll('"','""')+'"';};
  let length=0;const lines:string[]=[];
  for(const row of rows){if(row.length>width)throw new Error('Data extends beyond the header columns.');const line=Array.from({length:width},(_,i)=>quote(row[i])).join(',');length+=line.length+1;if(length>MAX_CHARS)throw new Error('Worksheet text exceeds the character limit.');lines.push(line);}
  const text=lines.join('\n');parseCsv(text);
  self.postMessage({text,rows:rows.length-1});
 }catch(e){self.postMessage({error:e instanceof Error?e.message:'Could not read workbook.'});}
});

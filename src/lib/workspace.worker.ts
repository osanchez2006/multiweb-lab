import { parseCsv, inspect, compare, profile, deduplicate, spreadsheetCsv } from './csv';
type Request={mode:'inspect'|'compare'|'profile'|'deduplicate';before:string;after:string;key:string;separator:string;beforeExcel:boolean;afterExcel:boolean;keep:'first'|'last'};
const MAX_REPORT=32_000_000;
self.addEventListener('message',(event:MessageEvent<Request>)=>{
 try{
  const {mode,before,after,key,separator,beforeExcel,afterExcel,keep}=event.data;
  const a=parseCsv(before,beforeExcel?',':separator);
  let output:unknown,csv:string|undefined,summary:string;
  if(mode==='inspect'){output=inspect(a,key);summary='Duplicate review complete.';}
  else if(mode==='compare'){output=compare(a,parseCsv(after,afterExcel?',':separator),key);summary='Comparison complete.';}
  else if(mode==='profile'){output=profile(a);summary='Column profile complete.';}
  else if(mode==='deduplicate'){
   const cleaned=deduplicate(a,key,keep),safe=spreadsheetCsv(cleaned.table);
   output={removed:cleaned.removed,kept:cleaned.kept,policy:keep,protectedCsvCells:safe.protectedCells,...cleaned.table};csv=safe.text;
   summary='Cleanup preview complete. '+cleaned.removed+' duplicates removed in the export; original unchanged. '+safe.protectedCells+' potentially formula-like cells protected in CSV.';
  }else throw new Error('Unknown operation.');
  const report=JSON.stringify(output);
  if(report.length>MAX_REPORT||(csv?.length??0)>MAX_REPORT)throw new Error('Report exceeds 32 million characters. Use a smaller input.');
  // A bounded display prevents a large report from creating a huge DOM text node.
  const display=report.length<=80_000?JSON.stringify(output,null,2):report.slice(0,20_000)+'\n… Display truncated. Download the complete JSON report.';
  self.postMessage({report,csv,display,summary});
 }catch(e){self.postMessage({error:e instanceof Error?e.message:'Unable to process input.'});}
});

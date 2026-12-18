import { parseCsv, inspect, compare, profile, deduplicate, spreadsheetCsv } from './csv';
import {presentation,compareRows,optionalReportCsv,type Presentation} from './report';
type Request={mode:'inspect'|'compare'|'profile'|'deduplicate';before:string;after:string;key:string[];separator:string;afterSeparator:string;beforeExcel:boolean;afterExcel:boolean;keep:'first'|'last'};
const MAX_REPORT=32_000_000;
self.addEventListener('message',(event:MessageEvent<Request>)=>{
 try{
  const {mode,before,after,key,separator,afterSeparator,beforeExcel,afterExcel,keep}=event.data;
  const a=parseCsv(before,beforeExcel?',':separator);
  let output:unknown,csv:string|undefined,summary:string,view:Presentation;
  if(mode==='inspect'){
   const o=inspect(a,key);output=o;summary='Duplicate review complete.';
   const table={columns:['Identifier','Data record numbers'],rows:[...o.duplicates.map(d=>[d.key,d.rows.join(', ')]),...(o.blank.length?[['(Blank identifier)',o.blank.join(', ')]]:[])]};
   view=presentation([{label:'Records',value:o.rows},{label:'Duplicate groups',value:o.duplicates.length},{label:'Blank identifiers',value:o.blank.length}],table);
  }else if(mode==='compare'){
   const o=compare(a,parseCsv(after,afterExcel?',':afterSeparator),key);output=o;summary='Comparison complete.';
   const table=compareRows(o);
   view=presentation([{label:'Added',value:o.added.length},{label:'Removed',value:o.removed.length},{label:'Changed records',value:o.changed.length},{label:'Unchanged',value:o.unchanged}],table);
   const safe=optionalReportCsv(table);
   if(safe){csv=safe.text;summary+=' CSV report: '+safe.protectedCells+' potentially formula-like cells protected.';}
   else summary+=' CSV report exceeds its export budget; use JSON.';
  }else if(mode==='profile'){
   const o=profile(a);output=o;summary='Column profile complete.';
   const table={columns:['Column','Blank records','Distinct nonblank values'],rows:o.columns.map(c=>[c.name,String(c.empty),String(c.distinctNonblank)])};
   view=presentation([{label:'Records',value:o.rows},{label:'Columns',value:o.columns.length}],table);
  }else if(mode==='deduplicate'){
   const cleaned=deduplicate(a,key,keep),safe=spreadsheetCsv(cleaned.table);
   output={removed:cleaned.removed,kept:cleaned.kept,policy:keep,protectedCsvCells:safe.protectedCells,...cleaned.table};csv=safe.text;
   summary='Cleanup preview complete. '+cleaned.removed+' duplicates removed in the export; original unchanged. '+safe.protectedCells+' potentially formula-like cells protected in CSV.';
   view=presentation([{label:'Original records',value:a.rows.length},{label:'Kept',value:cleaned.kept},{label:'Removed',value:cleaned.removed}],cleaned.table);
  }else throw new Error('Unknown operation.');
  if(key.length>1&&mode!=='profile')output={...output as object,identifierColumns:key,identifierEncoding:'JSON array string in column order'};
  const report=JSON.stringify(output);
  if(report.length>MAX_REPORT||(csv?.length??0)>MAX_REPORT)throw new Error('Report exceeds 32 million characters. Use a smaller input.');
  const display=report.length<=80_000?JSON.stringify(output,null,2):report.slice(0,20_000)+'\n… Display truncated. Download the complete JSON report.';
  self.postMessage({report,csv,display,summary,view});
 }catch(e){self.postMessage({error:e instanceof Error?e.message:'Unable to process input.'});}
});

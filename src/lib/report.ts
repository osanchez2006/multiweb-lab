import type {Table} from './csv.ts';
import {spreadsheetCsv} from './csv.ts';
export type Presentation={stats:{label:string;value:number}[];columns:string[];rows:string[][];note:string};
const MAX_PREVIEW_ROWS=50,MAX_PREVIEW_COLUMNS=8;
const short=(s:string)=>s.length>240?s.slice(0,240)+'…':s;
export function presentation(stats:Presentation['stats'],table:Table):Presentation{
 const columns=table.columns.slice(0,MAX_PREVIEW_COLUMNS).map(short);
 const rows=table.rows.slice(0,MAX_PREVIEW_ROWS).map(r=>r.slice(0,MAX_PREVIEW_COLUMNS).map(short));
 return {stats,columns,rows,note:table.rows.length>MAX_PREVIEW_ROWS||table.columns.length>MAX_PREVIEW_COLUMNS?'Showing the first '+rows.length+' of '+table.rows.length+' rows and '+columns.length+' of '+table.columns.length+' columns. Download the full report.':'Showing '+rows.length+' report rows. Long displayed values may be shortened; downloads are complete.'};
}
export function compareRows(output:{added:string[];removed:string[];changed:{key:string;cells:{column:string;before:string;after:string}[]}[]}):Table{
 const rows:string[][]=[];
 for(const id of output.added)rows.push(['Added',id,'','','']);
 for(const id of output.removed)rows.push(['Removed',id,'','','']);
 for(const item of output.changed)for(const cell of item.cells)rows.push(['Changed',item.key,cell.column,cell.before,cell.after]);
 return {columns:['Change','Identifier','Column','Original value','Updated value'],rows};
}
export function optionalReportCsv(table:Table){
 if(table.rows.length>200_000)return undefined;
 let chars=0;for(const row of [table.columns,...table.rows])for(const value of row){chars+=value.length*2+5;if(chars>32_000_000)return undefined;}
 return spreadsheetCsv(table);
}

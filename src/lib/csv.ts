export type Table = { columns: string[]; rows: string[][] };
export const MAX_CHARS = 8_000_000;
export const MAX_ROWS = 100_000;
const MAX_CELLS = 1_000_000;
const MAX_COLUMNS = 100;
export function parseCsv(input: string, separator = ','): Table {
  if (![',',';','\t'].includes(separator)) throw new Error('Unsupported delimiter.');
  if (input.length > MAX_CHARS) throw new Error('Input exceeds 8,000,000 characters.');
  const source = input.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let cells = 0;
  let row: string[] = [], cell = '', state: 'plain'|'quoted'|'closed' = 'plain';
  const field = () => { if(++cells > MAX_CELLS) throw new Error('Too many cells (limit 1,000,000 including headers).'); row.push(cell); cell = ''; state = 'plain'; if(row.length > MAX_COLUMNS) throw new Error('Too many columns.'); };
  const record = () => { field(); rows.push(row); row = []; if(rows.length > MAX_ROWS+1) throw new Error('Too many rows.'); };
  for (let i=0;i<source.length;i++) {
    const ch=source[i];
    if(state==='quoted'){
      if(ch==='"'){ if(source[i+1]==='"'){cell+='"';i++;} else state='closed'; } else cell+=ch;
      continue;
    }
    if(ch===separator){field();continue;}
    if(ch==='\r'||ch==='\n'){if(ch==='\r'&&source[i+1]==='\n')i++;record();continue;}
    if(state==='closed') throw new Error('Unexpected text after a closing quote.');
    if(ch==='"'){if(cell.length)throw new Error('Unexpected quote in unquoted field.');state='quoted';continue;}
    cell+=ch;
  }
  if(state==='quoted')throw new Error('Unclosed quoted field.');
  if(cell.length||row.length||state==='closed')record();
  const columns=rows.shift();
  if(!columns||columns.some(c=>!c.trim())||new Set(columns).size!==columns.length)throw new Error('Headers must be nonempty and unique.');
  if(rows.some(r=>r.length!==columns.length))throw new Error('Every row must have the same number of columns as the header.');
  return {columns,rows};
}
export function inspect(table: Table,key:string){
  const at=table.columns.indexOf(key);
  if(at<0)throw new Error('Key column not found: '+key);
  const groups=new Map<string,number[]>(), blank:number[]=[];
  table.rows.forEach((row,i)=>{const k=row[at];if(!k.trim()){blank.push(i+1);return;}const group=groups.get(k)??[];group.push(i+1);groups.set(k,group);});
  return {rows:table.rows.length,blank,duplicates:Array.from(groups,([key,rows])=>({key,rows})).filter(g=>g.rows.length>1)};
}
export function compare(before:Table,after:Table,key:string){
  const a=inspect(before,key),b=inspect(after,key);
  if(a.blank.length||b.blank.length||a.duplicates.length||b.duplicates.length)throw new Error('Resolve duplicate or blank identifiers before comparison.');
  if(before.columns.length!==after.columns.length||before.columns.some(c=>!after.columns.includes(c)))throw new Error('Both files must have the same column names; order may differ.');
  const idx=before.columns.indexOf(key),jdx=after.columns.indexOf(key);
  const positions=before.columns.map(c=>after.columns.indexOf(c));
  const A=new Map(before.rows.map(r=>[r[idx],r])),B=new Map(after.rows.map(r=>[r[jdx],r]));
  const added:string[]=[],removed:string[]=[],changed:{key:string;cells:{column:string;before:string;after:string}[]}[]=[];
  for(const [id,r] of A){const next=B.get(id);if(!next){removed.push(id);continue;}const cells=before.columns.flatMap((column,i)=>r[i]!==next[positions[i]]?[{column,before:r[i],after:next[positions[i]]}]:[]);if(cells.length)changed.push({key:id,cells});}
  for(const id of B.keys())if(!A.has(id))added.push(id);
  return {added,removed,changed,unchanged:A.size-removed.length-changed.length};
}

export function profile(table:Table){
 return {rows:table.rows.length,columns:table.columns.map((name,i)=>{
  let empty=0;const values=new Set<string>();
  for(const row of table.rows){const v=row[i];if(!v.trim())empty++;else values.add(v);}
  return {name,empty,distinctNonblank:values.size};
 })};
}
export function deduplicate(table:Table,key:string,keep:'first'|'last'){
 if(keep!=='first'&&keep!=='last')throw new Error('Choose a duplicate retention policy.');
 const review=inspect(table,key);
 if(review.blank.length)throw new Error('Resolve blank identifiers before removing duplicates.');
 const idx=table.columns.indexOf(key),positions=new Map<string,number>();
 table.rows.forEach((row,i)=>{if(keep==='last'||!positions.has(row[idx]))positions.set(row[idx],i);});
 const rows=table.rows.filter((row,i)=>positions.get(row[idx])===i);
 return {table:{columns:table.columns,rows},removed:table.rows.length-rows.length,kept:rows.length};
}
// CSV for opening in spreadsheet apps: prefix potentially formula-like text.
// JSON remains the exact original representation, including leading zeroes.
export function spreadsheetCsv(table:Table){
 let protectedCells=0;
 const quote=(value:string)=>{
  // Covers ASCII and compatibility-normalized formula initiators, including leading whitespace.
  if(/^[\s\uFEFF]*[=+\-@]/u.test(value.normalize('NFKC'))||/^[\t\r\n]/.test(value)){value="'"+value;protectedCells++;}
  return '"'+value.replaceAll('"','""')+'"';
 };
 const text=[table.columns,...table.rows].map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
 return {text,protectedCells};
}

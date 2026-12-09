/** Bounded RFC-style CSV parser for the three-column label schema. */
export function csvRows(source:string,separator:string):string[][]{
 if(![',',';','\t'].includes(separator))throw Error('Choose a supported delimiter.');
 if(source.length>100_000)throw Error('Batch exceeds 100,000 characters.');
 const text=source.replace(/^\uFEFF/,'');let state:'plain'|'quoted'|'closed'='plain',cell='',row:string[]=[],rows:string[][]=[];
 const field=()=>{row.push(cell);if(row.length>3)throw Error('Expected three columns.');cell='';state='plain';};
 const record=()=>{field();if(row.length!==1||row[0].trim()!=='')rows.push(row);row=[];if(rows.length>1001)throw Error('Batch exceeds 1,000 data records.');};
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(state==='quoted'){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else state='closed';}else cell+=c;continue;}
  if(c===separator){field();continue;}
  if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;record();continue;}
  if(state==='closed')throw Error('Unexpected text after a closing quote.');
  if(c==='"'){if(cell.length)throw Error('Unexpected quote in an unquoted field.');state='quoted';continue;}
  cell+=c;
 }
 if(state==='quoted')throw Error('Unclosed quoted field.');
 if(cell.length||row.length||state==='closed')record();
 return rows;
}

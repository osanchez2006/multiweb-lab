import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCsv,inspect,compare,profile,deduplicate,spreadsheetCsv,MAX_CHARS,MAX_ROWS} from '../src/lib/csv.ts';
test('quotes, CRLF, BOM and multiline fields',()=>assert.deepEqual(parseCsv('\uFEFFid,name\r\n001,"a, b"\r\n002,"line\n""quoted"""\r\n'),{columns:['id','name'],rows:[['001','a, b'],['002','line\n"quoted"']]}));
test('semicolons and tabs',()=>{assert.equal(parseCsv('id;x\n01;2',';').rows[0][0],'01');assert.equal(parseCsv('id\tx\na\tb','\t').rows[0][1],'b');});
for(const input of ['','id,id\n1,2','id,x\n1','id\n"bad','id\na"b','id\n"a"x','id,\n1,2'])test('rejects malformed '+JSON.stringify(input),()=>assert.throws(()=>parseCsv(input)));
test('blank keys and duplicates',()=>assert.deepEqual(inspect(parseCsv('id,x\n1,a\n1,b\n ,c'),'id'),{rows:3,blank:[3],duplicates:[{key:'1',rows:[1,2]}]}));
test('compare reordered headers and rows, additions, removals and changed cells',()=>assert.deepEqual(compare(parseCsv('id,x\n001,a\n002,b\n004,d'),parseCsv('x,id\nd,004\nc,003\nz,001'),'id'),{added:['003'],removed:['002'],changed:[{key:'001',cells:[{column:'x',before:'a',after:'z'}]}],unchanged:1}));
test('rejects ambiguous key and mismatched schema',()=>{assert.throws(()=>compare(parseCsv('id\na\na'),parseCsv('id\na'),'id'));assert.throws(()=>compare(parseCsv('id,x\na,1'),parseCsv('id,y\na,1'),'id'));});
test('prototype-like keys are data',()=>assert.equal(compare(parseCsv('id\n__proto__'),parseCsv('id\n__proto__'),'id').unchanged,1));
test('limits',()=>{assert.throws(()=>parseCsv('x'.repeat(MAX_CHARS+1)));assert.throws(()=>parseCsv('id\n'+'a\n'.repeat(MAX_ROWS+1)));assert.throws(()=>parseCsv(Array.from({length:101},(_,i)=>'c'+i).join(',')));});

test('50,000 records, reordered versions, exact identifiers',()=>{const rows=Array.from({length:50000},(_,i)=>String(i).padStart(6,'0')+',a');const a=parseCsv('id,x\n'+rows.join('\n')),b=parseCsv('id,x\n'+rows.reverse().join('\n'));assert.equal(compare(a,b,'id').unchanged,50000);});
test('cell budget is independent of character and row budgets',()=>{const header=Array.from({length:100},(_,i)=>'c'+i).join(',');assert.throws(()=>parseCsv(header+'\n'+(','.repeat(99)+'\n').repeat(10000)),/Too many cells/);});
test('profile counts blank and exact distinct nonblank cells',()=>assert.deepEqual(profile(parseCsv('id,x\n1,a\n2, \n3,a')).columns,[{name:'id',empty:0,distinctNonblank:3},{name:'x',empty:1,distinctNonblank:1}]));
test('cleanup retains selected occurrence in original order',()=>{const a=parseCsv('id,x\na,1\nb,2\na,3');assert.deepEqual(deduplicate(a,'id','first').table.rows,[['a','1'],['b','2']]);assert.deepEqual(deduplicate(a,'id','last').table.rows,[['b','2'],['a','3']]);assert.equal(a.rows.length,3);});
test('blank identifiers block cleanup',()=>assert.throws(()=>deduplicate(parseCsv('id,x\n ,a'),'id','first'),/blank/));
test('protected CSV quotes fields and neutralizes formula-like values',()=>{const x=spreadsheetCsv({columns:['id','x'],rows:[['001','=1+1'],['2','  ＠x'],['3','a,"b"']]});assert.equal(x.protectedCells,2);assert.deepEqual(parseCsv(x.text).rows,[['001',"'=1+1"],['2',"'  ＠x"],['3','a,"b"']]);});


test('CSV protects compatibility prefixes without normalizing original values',()=>{const values=['﹦1+1','﹢2','﹣3','﹫name','  ＠x','normal ﹦ text'];const table={columns:['id'],rows:values.map(v=>[v])};const out=spreadsheetCsv(table);assert.equal(out.protectedCells,5);assert.deepEqual(parseCsv(out.text).rows,values.map((v,i)=>[i<5?"'"+v:v]));assert.deepEqual(table.rows,values.map(v=>[v]));});

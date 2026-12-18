import test from 'node:test';
import assert from 'node:assert/strict';
import {presentation,compareRows,optionalReportCsv} from '../src/lib/report.ts';
import {parseCsv} from '../src/lib/csv.ts';
test('report preview bounds rows, columns and individual display text',()=>{const table={columns:Array.from({length:10},(_,i)=>'c'+i),rows:Array.from({length:75},()=>Array(10).fill('x'.repeat(300)))};const p=presentation([],table);assert.equal(p.rows.length,50);assert.equal(p.columns.length,8);assert.equal(p.rows[0][0].length,241);assert.match(p.note,/Download the full/);});
test('compare rows and protected CSV preserve report types',()=>{const table=compareRows({added:['001'],removed:['002'],changed:[{key:'003',cells:[{column:'x',before:'a',after:'=1+1'}]}]});const csv=optionalReportCsv(table)!;assert.equal(csv.protectedCells,1);assert.deepEqual(parseCsv(csv.text).rows,[['Added','001','','',''],['Removed','002','','',''],['Changed','003','x','a',"'=1+1"]]);});
test('large CSV reports decline secondary export',()=>assert.equal(optionalReportCsv({columns:['x'],rows:Array(200001).fill(['a'])}),undefined));

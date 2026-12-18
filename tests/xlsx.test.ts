import test from 'node:test';
import assert from 'node:assert/strict';
import { validateXlsxArchive } from '../src/lib/xlsx-guard.ts';
import { workbook } from './fixtures/xlsx.ts';
import { zipSync,strToU8 } from 'fflate';
const buffer=(data:Uint8Array)=>Uint8Array.from(data).buffer;
test('bounded two-sheet XLSX archive passes preflight',async()=>validateXlsxArchive(buffer(workbook())));
test('formula and extreme column are rejected before spreadsheet parsing',async()=>{await assert.rejects(validateXlsxArchive(buffer(workbook({formula:true}))),/Formula/);await assert.rejects(validateXlsxArchive(buffer(workbook({farCell:true}))),/unsupported cells/);});
test('invalid file and unsafe archive paths are rejected',async()=>{await assert.rejects(validateXlsxArchive(new ArrayBuffer(40)));await assert.rejects(validateXlsxArchive(buffer(zipSync({'../evil.xml':strToU8('<a/>')}))),/paths/);});
test('declared expansion exceeding entry budget is rejected',async()=>{const data=workbook();const view=new DataView(data.buffer,data.byteOffset,data.byteLength);const end=data.length-22,start=view.getUint32(end+16,true);view.setUint32(start+24,13_000_000,true);await assert.rejects(validateXlsxArchive(buffer(data)),/expands/);});

import { unzipSync, strFromU8 } from 'fflate';
test('archive CRC mismatch is rejected even when central and local headers agree',async()=>{
 const data=workbook(),view=new DataView(data.buffer,data.byteOffset,data.byteLength),start=view.getUint32(data.length-22+16,true),offset=view.getUint32(start+42,true);
 const wrong=(view.getUint32(start+16,true)^1)>>>0;view.setUint32(start+16,wrong,true);view.setUint32(offset+14,wrong,true);
 await assert.rejects(validateXlsxArchive(buffer(data)),/checksum/);
});
test('merged cells and external relationships are rejected',async()=>{
 const merged=unzipSync(workbook());const path='xl/worksheets/sheet1.xml';merged[path]=strToU8(strFromU8(merged[path]).replace('</worksheet>','<mergeCells count="1"><mergeCell ref="A2:B2"/></mergeCells></worksheet>'));
 await assert.rejects(validateXlsxArchive(buffer(zipSync(merged))),/Merged cells/);
 const external=unzipSync(workbook());const rel='xl/_rels/workbook.xml.rels';external[rel]=strToU8(strFromU8(external[rel]).replace('</Relationships>','<Relationship Id="rId3" Type="https://example.test/link" Target="https://example.test" TargetMode="External"/></Relationships>'));
 await assert.rejects(validateXlsxArchive(buffer(zipSync(external))),/External relationships/);
});

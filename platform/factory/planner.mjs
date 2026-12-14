import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const kinds = ['calculator','improvement','guide'];
const states = ['research','candidate','validated','deployed','hold'];
const evidenceTypes = ['historical-keyword','public-reference','idea'];
const pathPattern = /^\/(?:[a-z0-9-]+\/)*$/;
const nonnegative = n => Number.isSafeInteger(n) && n >= 0;
const date = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !Number.isNaN(Date.parse(x)) && new Date(x).toISOString().slice(0,10)===x;
function fail(msg){throw new Error(msg)}
export function validateBacklog(b) {
 if(b?.version!==1 || !/^[a-z0-9-]+$/.test(b.site||'') || !date(b.asOf) || typeof b.origin!=='string' || !/^https:\/\/[a-z0-9.-]+$/.test(b.origin)) fail('Invalid backlog header');
 if(!Array.isArray(b.existingPaths)||b.existingPaths.some(p=>!pathPattern.test(p))||new Set(b.existingPaths).size!==b.existingPaths.length)fail('Invalid canonical paths');
 if(!Array.isArray(b.candidates)) fail('Missing candidate list');
 const ids=new Set(),newPaths=new Set(),intents=new Set();
 for(const c of b.candidates){
  if(!/^[a-z0-9-]+$/.test(c.id||'')||ids.has(c.id)||!kinds.includes(c.kind)||!states.includes(c.status)||!evidenceTypes.includes(c.evidence)||!pathPattern.test(c.path)||!b.existingPaths.includes(c.parent)||typeof c.intent!=='string'||!c.intent.trim()||typeof c.distinct!=='boolean'||!['low','medium','high'].includes(c.safety)||!Number.isInteger(c.complexity)||c.complexity<1||c.complexity>5||!Array.isArray(c.sources)||c.sources.some(u=>typeof u!=='string'||!u.startsWith('https://'))||typeof c.seed!=='string'||!c.seed.trim()||typeof c.notes!=='string')fail('Invalid candidate: '+c.id);
  if(c.evidence==='historical-keyword'? !nonnegative(c.bucket):c.bucket!==null)fail('Invalid demand provenance: '+c.id);
  const intent=c.intent.trim().toLowerCase();
  if(intents.has(intent))fail('Duplicate intent: '+c.id);
  intents.add(intent);ids.add(c.id);
  if(c.kind!=='improvement'){
   if(!c.distinct||newPaths.has(c.path)|| (b.existingPaths.includes(c.path)&&c.status!=='deployed') || (c.status==='deployed'&&!b.existingPaths.includes(c.path)))fail('Duplicate or mismatched route: '+c.id);
   newPaths.add(c.path);
  } else if(!b.existingPaths.includes(c.path))fail('Improvement must target existing page');
  if(['candidate','validated'].includes(c.status) && (!c.sources.length||c.safety==='high'))fail('Candidate lacks source or safety gate: '+c.id);
  if(c.status==='validated'&&(!c.validation||!/^https:\/\/github\.com\/.+\/actions\/runs\/\d+$/.test(c.validation)))fail('Missing CI evidence: '+c.id);
 }
 return b;
}
export function csvRows(text){
 // Strict RFC4180-style input; reject broken quote structure instead of silently shifting columns.
 const rows=[];let row=[],field='',quoted=false,closed=false;
 text=text.replace(/^\uFEFF/,'');
 for(let i=0;i<text.length;i++){
  const ch=text[i];
  if(quoted){if(ch==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=ch;continue;}
  if(ch===','||ch==='\n'||ch==='\r'){
   row.push(field);field='';closed=false;
   if(ch!==','){if(ch==='\r'&&text[i+1]==='\n')i++;rows.push(row);row=[];}
  }else if(ch==='"'&&!field&&!closed){quoted=true;}
  else{if(closed||ch==='"')fail('Invalid CSV quotation');field+=ch;}
 }
 if(quoted)fail('Unterminated CSV quotation');
 if(field||row.length||closed){row.push(field);rows.push(row);}
 return rows.filter(r=>r.some(x=>x!==''));
}
const aliases={page:['page','pages','top pages','pagina','paginas','paginas principales','url'],clicks:['clicks','clics'],impressions:['impressions','impresiones']};
const norm=x=>x.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
export function parsePageCsv(text,b,meta){
 validateBacklog(b);
 if(!meta||!['google','bing'].includes(meta.source)||!date(meta.from)||!date(meta.to)||meta.from>meta.to||!['all','usa','gbr','can','aus'].includes(meta.market)||meta.dimension!=='page')fail('Explicit nonoverlapping page-level report metadata required');
 const [header,...rows]=csvRows(text);
 if(!header)fail('Empty CSV');
 const columns=Object.fromEntries(Object.entries(aliases).map(([k,a])=>[k,header.findIndex(x=>a.includes(norm(x)))]));
 if(Object.values(columns).some(x=>x<0))fail('Page/click/impression columns required; query and totals reports are not page data');
 const seen=new Set(),data=[],ignored=[];
 for(const row of rows){
  if(row.length!==header.length)fail('Malformed CSV row');
  const url=row[columns.page].trim();let u;
  try{u=new URL(url,b.origin);}catch{fail('Invalid URL');}
  const numbers=['clicks','impressions'].map(k=>{const x=row[columns[k]].trim();if(!/^\d+$/.test(x)||!nonnegative(Number(x)))fail('Expected plain nonnegative count');return Number(x)});
  if(numbers[0]>numbers[1])fail('Clicks exceed impressions');
  if(u.origin!==b.origin||u.search||u.hash||!b.existingPaths.includes(u.pathname)){ignored.push('noncanonical/out-of-scope');continue;}
  if(seen.has(u.pathname))fail('Duplicate page rows; export page dimension without grouping');
  seen.add(u.pathname);data.push({path:u.pathname,clicks:numbers[0],impressions:numbers[1]});
 }
 return {...meta,rows:data,ignored:ignored.length};
}
export function plan(b,report=null){
 validateBacklog(b);
 if(report){
  if(!['google','bing'].includes(report.source)||report.dimension!=='page'||!date(report.from)||!date(report.to)||report.from>report.to||!['all','usa','gbr','can','aus'].includes(report.market)||!Array.isArray(report.rows))fail('Invalid page report');
  const seen=new Set();for(const r of report.rows){if(!b.existingPaths.includes(r.path)||seen.has(r.path)||!nonnegative(r.impressions)||!nonnegative(r.clicks)||r.clicks>r.impressions)fail('Invalid page metric');seen.add(r.path);}
 }
 const byPage=new Map((report?.rows??[]).map(r=>[r.path,r]));
 return b.candidates.filter(c=>!['deployed','hold'].includes(c.status)).map(c=>{
  const observed=byPage.get(c.parent);
  // Ordinal triage heuristic, NOT SEO difficulty, search volume, forecast or guarantee.
  const historical=c.evidence==='historical-keyword'?(c.bucket>=50000?4:c.bucket>=5000?3:c.bucket>=500?2:1):0;
  const signal=observed&&observed.impressions>=100?Math.min(4,Math.floor(Math.log10(observed.impressions))):0;
  const score=historical+signal+(c.distinct?3:0)+(c.sources.length?2:0)+(6-c.complexity)-(c.safety==='medium'?2:c.safety==='high'?10:0);
  const action=c.safety==='high'?'HOLD':c.status==='validated'?'RELEASE_REVIEW':c.status==='candidate'?'RUN_CI':!c.sources.length?'RESEARCH_SOURCES':c.kind==='improvement'?'REVIEW_EXISTING_PAGE':'REVIEW_SCOPE_AND_BUILD';
  return {id:c.id,path:c.path,score,action,evidence:c.evidence,storedBucket:c.bucket,observedParent:observed??null,notes:c.notes};
 }).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [backlogFile,reportFile,metaFile,...extra]=process.argv.slice(2);
 if(!backlogFile||extra.length||Boolean(reportFile)!==Boolean(metaFile))fail('Usage: node planner.mjs backlog.json [page-report.csv metadata.json]');
 const b=JSON.parse(readFileSync(backlogFile,'utf8'));
 const report=reportFile?parsePageCsv(readFileSync(reportFile,'utf8'),b,JSON.parse(readFileSync(metaFile,'utf8'))):null;
 console.log(JSON.stringify({site:b.site,report:report?{source:report.source,from:report.from,to:report.to,market:report.market,rows:report.rows.length,ignored:report.ignored}:null,note:'Read-only queue. No inferred traffic, automated deployment or paid requests.',queue:plan(b,report)},null,2));
}

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { parsePageCsv } from './planner.mjs';

const days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/86400000)+1;
const ctr=(c,i)=>i===0?null:100*c/i;
const totals=rows=>{const clicks=rows.reduce((s,r)=>s+r.clicks,0),impressions=rows.reduce((s,r)=>s+r.impressions,0);if(!Number.isSafeInteger(clicks)||!Number.isSafeInteger(impressions))throw Error('Count overflow');return {reportedPages:rows.length,clicks,impressions,ctrPercent:ctr(clicks,impressions),pagesWithImpressions:rows.filter(r=>r.impressions>0).length};};
export function buildReport(backlog,manifest,currentText,currentMeta,previousText=null,previousMeta=null){
 if(manifest.origin!==backlog.origin||new Set(manifest.canonical).size!==manifest.canonical.length||manifest.canonical.length!==backlog.existingPaths.length||!manifest.canonical.every(p=>backlog.existingPaths.includes(p)))throw Error('Manifest/backlog mismatch');
 const old=new Set(manifest.existing),fresh=new Set(manifest.new);
 if(old.size+fresh.size!==manifest.canonical.length||[...old].some(p=>fresh.has(p))||manifest.canonical.some(p=>!old.has(p)&&!fresh.has(p)))throw Error('Invalid cohorts');
 if((previousText===null)!==(previousMeta===null))throw Error('Previous export and metadata must be paired');
 const current=parsePageCsv(currentText,backlog,currentMeta);
 const previous=previousText===null?null:parsePageCsv(previousText,backlog,previousMeta);
 if(previous&&(previous.source!==current.source||previous.market!==current.market||previous.to>=current.from||days(previous.from,previous.to)!==days(current.from,current.to)))throw Error('Compare equal-length nonoverlapping periods, same source and market');
 const summarize=r=>{const cohorts={};for(const [name,set] of [['existingV102',old],['newV104',fresh]]){const t=totals(r.rows.filter(x=>set.has(x.path)));cohorts[name]={canonicalPages:set.size,...t,unreportedPages:set.size-t.reportedPages};}return {from:r.from,to:r.to,days:days(r.from,r.to),ignored:r.ignored,exportedTotals:totals(r.rows),cohorts};};
 const prevBy=new Map((previous?.rows??[]).map(r=>[r.path,r]));
 const ranked=current.rows.map(r=>{const p=prevBy.get(r.path);return {...r,cohort:old.has(r.path)?'existingV102':'newV104',ctrPercent:ctr(r.clicks,r.impressions),previous:p??null,clickDelta:p?r.clicks-p.clicks:null,impressionDelta:p?r.impressions-p.impressions:null,review:r.impressions>=100&&r.clicks===0?'REVIEW_QUERY_INTENT_AND_SNIPPET':r.impressions>=20?'MONITOR':'INSUFFICIENT_SIGNAL'};}).sort((a,b)=>b.impressions-a.impressions||b.clicks-a.clicks||a.path.localeCompare(b.path));
 return {site:backlog.site,source:current.source,market:current.market,current:summarize(current),previous:previous?summarize(previous):null,ranked,notes:['Totals describe only exported canonical page rows, not property totals or human visitors.','Missing rows are unreported, never assumed zero or unindexed.','Google and Bing reports stay separate. CTR is weighted by impressions.','Review thresholds are triage heuristics, not ranking or traffic forecasts.','Compare only complete reporting windows; exclude the partial deployment day from post-release periods. No automatic changes.']};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const [backlog,manifest,cur,meta,prev,prevMeta,...extra]=process.argv.slice(2);
 if(!backlog||!manifest||!cur||!meta||Boolean(prev)!==Boolean(prevMeta)||extra.length)throw Error('Usage: node seo-cohorts.mjs backlog.json manifest.json pages.csv metadata.json [previous.csv previous-metadata.json]');
 const j=p=>JSON.parse(readFileSync(p,'utf8')),s=p=>readFileSync(p,'utf8');
 console.log(JSON.stringify(buildReport(j(backlog),j(manifest),s(cur),j(meta),prev?s(prev):null,prevMeta?j(prevMeta):null),null,2));
}

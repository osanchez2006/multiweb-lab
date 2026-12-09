export type Unit='mm'|'in';
export type Objective='purchase'|'material';
type Stock={id:string;kind:'onhand'|'buy';length:number;cost:number};
type Part={id:string;name:string;length:number};
type Bin={stock:Stock;parts:Part[];remaining:number};
export type Settings={unit:Unit;objective:Objective;kerf:number;trimStart:number;trimEnd:number;minRemnant:number};
export const MAX_ITEMS=500;
export const EXACT_NODE_LIMIT=120_000;
const scale=(u:Unit)=>u==='mm'?10:1000;
export function lengthTicks(raw:string,unit:Unit,allowZero=false){
 if(unit!=='mm'&&unit!=='in')throw Error('Choose a supported unit.');
 const places=unit==='mm'?1:3,pattern=new RegExp('^\\d{1,6}(?:\\.\\d{1,'+places+'})?$');
 if(!pattern.test(raw))throw Error('Use plain decimal '+unit+' values with at most '+places+' decimal places.');
 const [whole,fraction='']=raw.split('.');const value=Number(whole)*scale(unit)+Number(fraction.padEnd(places,'0'));
 if(!Number.isSafeInteger(value)||value>(unit==='mm'?100_000:4000)*scale(unit)||value<(allowZero?0:1))throw Error('Length is outside the supported range.');
 return value;
}
export function displayLength(ticks:number,unit:Unit){return ticks/scale(unit);}
function quantity(raw:string){if(!/^[1-9]\d{0,2}$/.test(raw)||Number(raw)>MAX_ITEMS)throw Error('Quantity must be 1–500.');return Number(raw);}
function cents(raw:string){if(!/^\d{1,6}(?:\.\d{1,2})?$/.test(raw))throw Error('Use a nonnegative price with up to two decimals.');const [w,f='']=raw.split('.');return Number(w)*100+Number(f.padEnd(2,'0'));}
function rows(raw:string,header:string,columns:number){
 if(raw.length>60_000)throw Error('Input exceeds 60,000 characters.');
 const all=raw.replace(/^\uFEFF/,'').split(/\r\n|\n|\r/).filter(s=>s.trim()!=='');
 if(all.shift()!==header||!all.length||all.length>MAX_ITEMS)throw Error('Use the exact tab-separated header and 1–500 rows.');
 return all.map((line,i)=>{const cells=line.split('\t');if(cells.length!==columns)throw Error('Invalid column count in record '+(i+1)+'.');return cells;});
}
export function parseStock(raw:string,unit:Unit):Stock[]{
 const all:Stock[]=[];
 rows(raw,'kind\tlength\tqty\tprice',4).forEach(([kind,length,q,price],i)=>{
  if(kind!=='onhand'&&kind!=='buy')throw Error('Stock kind must be onhand or buy.');
  const l=lengthTicks(length,unit),n=quantity(q),cost=cents(price);
  if(kind==='onhand'&&cost!==0)throw Error('Use price 0 for onhand stock; purchase cost is incremental.');
  if(all.length+n>MAX_ITEMS)throw Error('Stock exceeds 500 lengths.');
  for(let j=1;j<=n;j++)all.push({id:'S'+(i+1)+'-'+j,kind,length:l,cost});
 });return all;
}
export function parseParts(raw:string,unit:Unit):Part[]{
 const all:Part[]=[];
 rows(raw,'part\tlength\tqty',3).forEach(([name,length,q],i)=>{
  if(!name.trim()||[...name].length>60||/[\u0000-\u001f\u007f-\u009f]/.test(name))throw Error('Part name must contain 1–60 printable characters.');
  const l=lengthTicks(length,unit),n=quantity(q);
  if(all.length+n>MAX_ITEMS)throw Error('Demand exceeds 500 parts.');
  for(let j=1;j<=n;j++)all.push({id:'P'+(i+1)+'-'+j,name,length:l});
 });return all;
}
function validateSettings(s:Settings){
 if(!['mm','in'].includes(s.unit)||!['purchase','material'].includes(s.objective))throw Error('Invalid settings.');
 for(const v of [s.kerf,s.trimStart,s.trimEnd,s.minRemnant])if(!Number.isSafeInteger(v)||v<0||v>100_000*scale(s.unit))throw Error('Invalid allowance.');
}
const sum=(values:number[])=>values.reduce((a,b)=>a+b,0);
function capacity(stock:Stock,s:Settings){return stock.length-s.trimStart-s.trimEnd;}
const required=(p:Part,s:Settings)=>p.length+s.kerf;
function compareKey(a:number[],b:number[]){for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]-b[i];}return 0;}
function heuristic(stocks:Stock[],parts:Part[],s:Settings,method:number){
 const bins:Bin[]=[],used=new Set<string>(),missing:Part[]=[];
 for(const p of parts){
  const need=required(p,s),fit=bins.filter(b=>b.remaining>=need);
  if(fit.length){const b=method===1?fit[0]:fit.reduce((best,next)=>next.remaining<best.remaining?next:best);b.parts.push(p);b.remaining-=need;continue;}
  let best:Stock|undefined,bestKey:number[]=[];
  for(const stock of stocks){
   if(used.has(stock.id)||capacity(stock,s)<need)continue;
   const rest=capacity(stock,s)-need;
   const k=method===0?[rest,stock.cost,stock.length]:method===1?[stock.cost,rest,stock.length]:method===2?[stock.cost/capacity(stock,s),rest,stock.cost]:[stock.kind==='onhand'?0:1,rest,stock.cost];
   if(!best||compareKey(k,bestKey)<0){best=stock;bestKey=k;}
  }
  if(best){used.add(best.id);bins.push({stock:best,parts:[p],remaining:capacity(best,s)-need});}else missing.push(p);
 }
 return {bins,missing};
}
function summary(bins:Bin[],missing:Part[],stocks:Stock[],parts:Part[],s:Settings){
 const stockMap=new Map(stocks.map(v=>[v.id,v])),partMap=new Map(parts.map(v=>[v.id,v]));
 const seenStock=new Set<string>(),seenPart=new Set<string>();
 const checkPart=(p:Part)=>{if(partMap.get(p.id)!==p||seenPart.has(p.id))throw Error('Internal plan validation failed: part identity.');seenPart.add(p.id);};
 const bars=bins.map(b=>{
  if(stockMap.get(b.stock.id)!==b.stock||seenStock.has(b.stock.id)||!b.parts.length)throw Error('Internal plan validation failed: stock identity.');
  seenStock.add(b.stock.id);b.parts.forEach(checkPart);
  const finished=sum(b.parts.map(p=>p.length)),kerf=b.parts.length*s.kerf,trim=s.trimStart+s.trimEnd,remaining=b.stock.length-finished-kerf-trim;
  if(remaining!==b.remaining||remaining<0)throw Error('Internal plan validation failed: length conservation.');
  const reusable=remaining>0&&remaining>=s.minRemnant;
  return {stock:b.stock,parts:b.parts,finished,kerf,trim,remaining,reusable};
 });
 missing.forEach(checkPart);if(seenPart.size!==parts.length)throw Error('Internal plan validation failed: missing demand.');
 const length=sum(bars.map(b=>b.stock.length)),finished=sum(bars.map(b=>b.finished)),kerf=sum(bars.map(b=>b.kerf)),trim=sum(bars.map(b=>b.trim)),reusable=sum(bars.map(b=>b.reusable?b.remaining:0)),scrap=sum(bars.map(b=>b.reusable?0:b.remaining)),purchaseCost=sum(bars.map(b=>b.stock.cost));
 if(length!==finished+kerf+trim+reusable+scrap)throw Error('Internal plan validation failed: totals.');
 return {bars,missing,requested:parts.length,assigned:parts.length-missing.length,purchaseCost,length,finished,kerf,trim,reusable,scrap,unusedStock:stocks.filter(x=>!seenStock.has(x.id))};
}
type Summary=ReturnType<typeof summary>;
function score(plan:Summary,s:Settings){
 return [plan.missing.length,sum(plan.missing.map(p=>p.length)),...(s.objective==='purchase'?[plan.purchaseCost,plan.length]:[plan.length,plan.purchaseCost]),plan.kerf+plan.trim+plan.scrap,plan.bars.length];
}
function exactUniform(stocks:Stock[],parts:Part[],s:Settings,upper:number,lower:number){
 let nodes=0;
 const cap=capacity(stocks[0],s),needs=parts.map(p=>required(p,s));
 if(parts.length>20||lower>upper||needs.some(v=>v>cap))return {bins:null as Bin[]|null,nodes,stopped:true};
 for(let k=lower;k<=upper;k++){
  const remaining=Array(k).fill(cap) as number[],assignments=Array.from({length:k},()=>[] as Part[]);
  const visit=(index:number):boolean=>{
   if(++nodes>EXACT_NODE_LIMIT)throw Error('budget');
   if(index===parts.length)return true;
   const tried=new Set<number>(),need=needs[index];
   for(let b=0;b<k;b++){
    const r=remaining[b];if(r<need||tried.has(r))continue;tried.add(r);remaining[b]-=need;assignments[b].push(parts[index]);
    if(visit(index+1))return true;
    assignments[b].pop();remaining[b]=r;if(r===cap)break;
   }return false;
  };
  try{if(visit(0))return {bins:assignments.map((p,i)=>({stock:stocks[i],parts:p,remaining:remaining[i]})).filter(b=>b.parts.length),nodes,stopped:false};}
  catch(e){if(e instanceof Error&&e.message==='budget')return {bins:null,nodes,stopped:true};throw e;}
 }
 return {bins:null,nodes,stopped:false};
}
export function optimize(stocks:Stock[],parts:Part[],s:Settings){
 validateSettings(s);
 if(!stocks.length||!parts.length||stocks.length>MAX_ITEMS||parts.length>MAX_ITEMS)throw Error('Provide 1–500 stock lengths and required parts.');
 if(new Set(stocks.map(x=>x.id)).size!==stocks.length||new Set(parts.map(x=>x.id)).size!==parts.length)throw Error('Duplicate internal identifiers.');
 if(stocks.some(x=>!Number.isSafeInteger(x.length)||x.length<1||!Number.isSafeInteger(x.cost)||x.cost<0||!['onhand','buy'].includes(x.kind))||parts.some(x=>!Number.isSafeInteger(x.length)||x.length<1))throw Error('Invalid stock or demand.');
 const sorted=[...parts].sort((a,b)=>b.length-a.length||a.id.localeCompare(b.id));
 const plans=Array.from({length:4},(_,i)=>{const p=heuristic(stocks,sorted,s,i);return summary(p.bins,p.missing,stocks,parts,s);});
 let best=plans.reduce((a,b)=>compareKey(score(b,s),score(a,s))<0?b:a),proof:'none'|'uniform-lower-bound'|'uniform-exact'='none',nodes=0,lowerBound:number|null=null;
 const first=stocks[0],uniform=stocks.every(x=>x.length===first.length&&x.cost===first.cost&&x.kind===first.kind);
 if(uniform&&capacity(first,s)>0){
  lowerBound=Math.ceil(sum(sorted.map(x=>required(x,s)))/capacity(first,s));
  if(!best.missing.length&&best.bars.length===lowerBound)proof='uniform-lower-bound';
  else if(sorted.length<=20&&lowerBound<=stocks.length){
   const exact=exactUniform(stocks,sorted,s,best.missing.length?stocks.length:best.bars.length,lowerBound);nodes=exact.nodes;
   if(exact.bins&&!exact.stopped){const candidate=summary(exact.bins,[],stocks,parts,s);if(compareKey(score(candidate,s),score(best,s))<=0)best=candidate;if(!best.missing.length&&best.bars.length===candidate.bars.length)proof='uniform-exact';}
  }
 }
 return {...best,settings:s,proof,lowerBound,searchNodes:nodes,methodCount:4};
}
export type Plan=ReturnType<typeof optimize>;
/** Summaries of the selected plan, not additional recommendations or purchases. */
export function stockSummary(plan:Plan){
 const purchases=new Map<string,{length:number;unitCost:number;quantity:number;totalCost:number}>();
 const remnants=new Map<number,{length:number;quantity:number}>();
 for(const bar of plan.bars){
  if(bar.stock.kind==='buy'){
   const key=bar.stock.length+':'+bar.stock.cost;
   const item=purchases.get(key)??{length:bar.stock.length,unitCost:bar.stock.cost,quantity:0,totalCost:0};
   item.quantity++;item.totalCost+=bar.stock.cost;purchases.set(key,item);
  }
  if(bar.reusable){
   const item=remnants.get(bar.remaining)??{length:bar.remaining,quantity:0};
   item.quantity++;remnants.set(bar.remaining,item);
  }
 }
 return {purchases:[...purchases.values()].sort((a,b)=>a.length-b.length||a.unitCost-b.unitCost),
 reusableRemnants:[...remnants.values()].sort((a,b)=>b.length-a.length)};
}
export function parseSettings(raw:{unit:Unit;objective:Objective;kerf:string;trimStart:string;trimEnd:string;minRemnant:string}):Settings{
 return {unit:raw.unit,objective:raw.objective,kerf:lengthTicks(raw.kerf,raw.unit,true),trimStart:lengthTicks(raw.trimStart,raw.unit,true),trimEnd:lengthTicks(raw.trimEnd,raw.unit,true),minRemnant:lengthTicks(raw.minRemnant,raw.unit,true)};
}
export function exportCsv(plan:Plan){
 let protectedCells=0;
 const escape=(value:string)=>{if(/^[\s\uFEFF]*[=+\-@]/u.test(value.normalize('NFKC'))||/^[\t\r\n]/.test(value)){value="'"+value;protectedCells++;}return '"'+value.replaceAll('"','""')+'"';};
 const u=plan.settings.unit,d=(v:number)=>String(displayLength(v,u));
 const rows=[['status','stock_id','stock_kind','stock_length_'+u,'part_id','part','part_length_'+u,'kerf_'+u,'stock_remaining_'+u,'stock_cost']];
 for(const b of plan.bars)b.parts.forEach((p,i)=>rows.push(['assigned',b.stock.id,b.stock.kind,d(b.stock.length),p.id,p.name,d(p.length),d(plan.settings.kerf),i===0?d(b.remaining):'',i===0?(b.stock.cost/100).toFixed(2):'']));
 for(const p of plan.missing)rows.push(['unassigned','','','',p.id,p.name,d(p.length),'','','']);
 return {text:rows.map(r=>r.map(escape).join(',')).join('\r\n')+'\r\n',protectedCells};
}

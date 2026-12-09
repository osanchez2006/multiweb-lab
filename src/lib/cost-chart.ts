/** Presentation only: use calculated totals, never feed rounded display values back into the model. */
export type CostRow={name:string;total:number;detail:string;segments:{kind:'capital'|'running'|'energy';value:number}[]};
export function costChart(title:string,rows:CostRow[],money:(n:number)=>string,legend:string[]){
 const section=document.createElement('section');section.className='cost-comparison';section.setAttribute('aria-label',title);
 const heading=document.createElement('h3');heading.textContent=title;section.append(heading);
 const max=Math.max(0,...rows.map(r=>r.total));
 for(const row of rows){
  const block=document.createElement('div');block.className='cost-row';
  const label=document.createElement('div');label.className='bar-label';const name=document.createElement('span'),value=document.createElement('strong');name.textContent=row.name;value.textContent=money(row.total);label.append(name,value);
  const track=document.createElement('div');track.className='cost-track';track.setAttribute('aria-hidden','true');
  const stack=document.createElement('div');stack.className='cost-stack';stack.style.width=(max>0?row.total/max*100:0)+'%';
  for(const s of row.segments){const part=document.createElement('span');part.className=s.kind;part.style.width=(row.total>0?s.value/row.total*100:0)+'%';stack.append(part);}track.append(stack);
  const detail=document.createElement('p');detail.className='monthly-caption';detail.textContent=row.detail;block.append(label,track,detail);section.append(block);
 }
 const key=document.createElement('div');key.className='cost-legend';
 for(const [i,label] of legend.entries()){if(!label)continue;const item=document.createElement('span'),swatch=document.createElement('i');swatch.className=['capital','running','energy'][i];swatch.setAttribute('aria-hidden','true');item.append(swatch,document.createTextNode(label));key.append(item);}section.append(key);
 const note=document.createElement('p');note.className='chart-note';note.textContent=max===0?'All estimated totals are zero.':'Bar lengths share a zero baseline and the same maximum within this comparison. Exact amounts are in the table below.';section.append(note);return section;
}

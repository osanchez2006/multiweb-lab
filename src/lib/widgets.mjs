// Standalone, sandboxed widgets; no external resource, network, storage or ad requests.
export const widgets = {
 'square-footage': {name:'Rectangle area',description:'Measure a rectangular surface. Full calculator also handles other shapes.',fields:[['length','Length','m','ft',4,12],['width','Width','m','ft',3,10]]},
 'cubic-yard': {name:'Bulk volume',description:'Uniform rectangular layer volume in cubic yards and cubic metres.',fields:[['length','Length','m','ft',4,12],['width','Width','m','ft',3,10],['depth','Layer depth','mm','in',100,3]]},
 'pool-volume': {name:'Rectangular pool volume',description:'Approximate water volume only, not chemical dosage or pool design.',fields:[['length','Inside water length','m','ft',6,20],['width','Inside water width','m','ft',3,10],['depth','Average water depth','m','ft',1.2,4]]},
 'mulch': {name:'Mulch bags',description:'Additional uniform layer and actual labelled bag volume.',fields:[['length','Bed length','m','ft',4,12],['width','Bed width','m','ft',3,10],['depth','Additional layer','mm','in',75,3],['pack','Volume per bag','L','ft³',50,2]]},
 'flooring': {name:'Flooring boxes',description:'Net rectangular room, optional cutting allowance and label coverage.',fields:[['length','Room length','m','ft',5,15],['width','Room width','m','ft',4,12],['pack','Coverage per box','m²','ft²',2,20],['waste','Extra allowance','%','%',10,10]]},
 'sand': {name:'Sand bags',description:'Specified depth, supplier density and actual bag weight. No compaction assumption.',fields:[['length','Length','m','ft',4,10],['width','Width','m','ft',3,12],['depth','Specified depth','mm','in',50,2],['density','Supplier bulk density','kg/m³','lb/ft³',1600,100],['pack','Bag weight','kg','lb',25,50]]}
};
/** Pure compact-widget math. Parameters are explicitly in displayed units, not main-form SI values. */
export function widgetResult(id, system, v) {
 if(!Object.hasOwn(widgets,id)||!['metric','imperial'].includes(system))throw Error('Unknown calculator.');
 for(const [key] of widgets[id].fields) {
  const x=v[key];
  if(typeof x!=='number'||!Number.isFinite(x)||x>1e6||(key==='waste'?(x<0||x>100):x<=0))throw Error('Enter valid positive measurements and an allowance from 0 to 100%.');
 }
 const imperial=system==='imperial',ft=.3048,cf=ft**3,lb=.45359237;
 const a=v.length*v.width*(imperial?ft**2:1);
 const depth=v.depth*(imperial?(id==='pool-volume'?ft:.0254):id==='pool-volume'?1:.001);
 const volume=a*depth;
 const ceil=x=>{const nearest=Math.round(x);return Math.ceil(nearest>0&&Math.abs(x-nearest)<=Math.min(1e-5,Number.EPSILON*Math.max(1,x)*8)?nearest:x)};
 let result;
 if(id==='square-footage')result=[['Square metres',a],['Square feet',a/(ft**2)]];
 if(id==='cubic-yard')result=[['Cubic metres',volume],['Cubic yards',volume/(.9144**3)],['Cubic feet',volume/cf]];
 if(id==='pool-volume')result=[['Litres',volume*1000],['US gallons',volume*1000/3.785411784]];
 if(id==='mulch')result=[['Full bags',ceil(volume/(v.pack*(imperial?cf:.001)))],['Cubic metres',volume]];
 if(id==='flooring')result=[['Full boxes',ceil(a*(1+v.waste/100)/(v.pack*(imperial?ft**2:1)))],['Area including allowance (m²)',a*(1+v.waste/100)]];
 if(id==='sand'){const mass=volume*v.density*(imperial?lb/cf:1);result=[['Full bags',ceil(mass/(v.pack*(imperial?lb:1)))],['Weight (kg)',mass]];}
 if(!result||result.some(([,x])=>!Number.isFinite(x)||x<=0||x>Number.MAX_SAFE_INTEGER))throw Error('The result exceeds the supported range.');
 return result;
}
const escape = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export function widgetDocument(id){
 if(!Object.hasOwn(widgets,id))throw Error('Unknown calculator.');
 const w=widgets[id];
 const inputs=w.fields.map(([key,label,unit,,initial])=>'<label for="'+key+'">'+escape(label)+' <span id="'+key+'-unit">('+escape(unit)+')</span></label><input id="'+key+'" name="'+key+'" type="number" step="any" min="0" max="1000000" required value="'+initial+'">').join('');
 // Use the same pure function in the downloadable document and Node parity tests.
 const data=JSON.stringify({[id]:w}).replaceAll('<','\\u003c');
 const script='const widgets='+data+';const id='+JSON.stringify(id)+';const widgetResult='+widgetResult.toString()+';'+
 'const form=document.querySelector("form"),units=document.querySelector("#units"),out=document.querySelector("#result");'+
 'function update(){try{const v=Object.fromEntries(widgets[id].fields.map(([k])=>[k,form.elements.namedItem(k).valueAsNumber]));const r=widgetResult(id,units.value,v);out.textContent=r.map(([k,n])=>k+": "+n.toLocaleString("en",n<.001?{maximumSignificantDigits:3}:{maximumFractionDigits:3})).join(" · ");}catch(e){out.textContent=e.message;}}'+
 'form.addEventListener("submit",e=>{e.preventDefault();update()});form.querySelector("button").addEventListener("click",update);form.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"){e.preventDefault();update()}});units.addEventListener("change",()=>{const us=units.value==="imperial";for(const [k,,m,i,a,b] of widgets[id].fields){form.elements.namedItem(k).value=us?b:a;document.getElementById(k+"-unit").textContent="("+(us?i:m)+")";}update()});update();';
 return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'"><title>'+escape(w.name)+'</title><style>*,*::before,*::after{box-sizing:border-box}body{font:15px/1.45 system-ui,sans-serif;background:#f2f4f6;color:#242b33;margin:0;padding:16px}h1{font-size:20px;margin:0 0 8px}p{margin:0 0 12px}form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:center}label{font-weight:600;overflow-wrap:anywhere}input,select,button{font:inherit;width:100%;min-width:0;padding:8px;border:1px solid #59636d;border-radius:4px;background:white;color:#242b33}button{grid-column:1/-1;background:#242b33;color:white;cursor:pointer}output{display:block;border:1px solid #59636d;background:white;padding:10px;margin-top:12px;overflow-wrap:anywhere}small{display:block;margin-top:8px}@media(max-width:280px){form{grid-template-columns:1fr}}</style><h1>'+escape(w.name)+'</h1><p>'+escape(w.description)+'</p><form novalidate><label for="units">Units (switch resets example)</label><select id="units"><option value="metric">Metric</option><option value="imperial">US imperial</option></select>'+inputs+'<button type="button">Calculate</button></form><output id="result" aria-live="polite"></output><noscript>Enable JavaScript to calculate.</noscript><small>Illustrative material estimate. Verify actual measurements and supplier specifications.</small><script>'+script+'</'+'script></html>';
}
export function widgetSnippet(id, attribution=true){
 if(!Object.hasOwn(widgets,id))throw Error('Unknown calculator.');
 const w=widgets[id];
 const link=attribution?'<p><a href="https://buildprepkit.com/calculators/'+id+'/" rel="nofollow">Full '+escape(w.name.toLowerCase())+' calculator at Build Prep Kit</a></p>':'';
 return '<iframe title="'+escape(w.name)+'" sandbox="allow-scripts" referrerpolicy="no-referrer" loading="lazy" width="100%" height="580" style="border:1px solid #b6bec6;max-width:100%;" srcdoc="'+escape(widgetDocument(id))+'"></iframe>'+link;
}

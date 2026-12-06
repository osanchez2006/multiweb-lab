import JsBarcode from 'jsbarcode';
import {csvRows} from './batch-csv.ts';
export type Format='text'|'ean13'|'upca'|'code128';
type BarcodeFormat=Exclude<Format,'text'>;
export type Paper='a4'|'letter';
export const papers={a4:{width:210,height:297},letter:{width:215.9,height:279.4}} as const;
export type LayoutInput={paper:Paper;width:number;height:number;marginX:number;marginY:number;gapX:number;gapY:number;offsetX:number;offsetY:number;skip:number};
export type Layout=LayoutInput&{pageWidth:number;pageHeight:number;columns:number;rows:number;capacity:number};
export type Label={code:string;title:string;quantity:number};
export const MAX_LABELS=1000,MAX_PAGES=40;
const round=(n:number)=>Math.round(n*1000)/1000;
const tenths=(n:number)=>Math.round(n*10);
function dimension(n:number,min:number,max:number,name:string){if(!Number.isFinite(n)||n<min||n>max||Math.abs(n*10-tenths(n))>1e-6)throw Error(name+' must be between '+min+' and '+max+' mm, with at most one decimal place.');}
export function planLayout(input:LayoutInput):Layout{
 const page=papers[input.paper];if(!page)throw Error('Choose a supported paper size.');
 dimension(input.width,15,200,'Label width');dimension(input.height,10,280,'Label height');
 for(const [name,value] of [['Margin X',input.marginX],['Margin Y',input.marginY],['Gap X',input.gapX],['Gap Y',input.gapY]] as const)dimension(value,0,50,name);
 dimension(input.offsetX,-10,10,'Offset X');dimension(input.offsetY,-10,10,'Offset Y');
 const count=(size:number,margin:number,gap:number,label:number)=>Math.floor((tenths(size)-2*tenths(margin)+tenths(gap))/(tenths(label)+tenths(gap)));
 const columns=count(page.width,input.marginX,input.gapX,input.width),rows=count(page.height,input.marginY,input.gapY,input.height);
 if(columns<1||rows<1)throw Error('No label fits on this sheet.');
 const startX=input.marginX+input.offsetX,startY=input.marginY+input.offsetY;
 const endX=startX+columns*input.width+(columns-1)*input.gapX,endY=startY+rows*input.height+(rows-1)*input.gapY;
 if(round(startX)<0||round(startY)<0||round(endX)>page.width||round(endY)>page.height)throw Error('Alignment offset would move a label outside the paper.');
 const capacity=rows*columns;
 if(!Number.isInteger(input.skip)||input.skip<0||input.skip>=capacity)throw Error('Already used positions must be from 0 to '+(capacity-1)+'.');
 return {...input,pageWidth:page.width,pageHeight:page.height,columns,rows,capacity};
}
export function gtinDigit(body:string):string{
 if(!/^[0-9]+$/.test(body)||![7,11,12,13].includes(body.length))throw Error('Enter 7, 11, 12 or 13 digits without spaces.');
 let sum=0;for(let i=body.length-1;i>=0;i--)sum+=Number(body[i])*((body.length-1-i)%2===0?3:1);
 return String((10-sum%10)%10);
}
export function validateGtin(code:string){if(!/^[0-9]+$/.test(code)||![8,12,13,14].includes(code.length))throw Error('Enter a complete 8, 12, 13 or 14 digit GTIN.');const expected=gtinDigit(code.slice(0,-1));return {valid:code.at(-1)===expected,expected,corrected:code.slice(0,-1)+expected};}
// EAN/UPC decimal symbol patterns: odd parity, reversed complement for even parity, complement for right.
const odd=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
const parity=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
const complement=(bits:string)=>[...bits].map(b=>b==='1'?'0':'1').join('');
export function barcodeBits(code:string,format:BarcodeFormat){
 if(format==='code128'){
  if(!/^[\x20-\x7e]{1,24}$/.test(code)||!code.trim())throw Error('Code 128 requires 1–24 printable ASCII characters.');
  const result:{encodings?:{data:string}[]}={};
  JsBarcode(result as Parameters<typeof JsBarcode>[0],code,{format:'CODE128',displayValue:false});
  const bits=result.encodings?.map(e=>e.data).join('')??'';
  if(!/^[01]+$/.test(bits)||bits.length>400)throw Error('Unsupported Code 128 symbol.');
  return bits;
 }
 if(code.length!==(format==='ean13'?13:12)||!validateGtin(code).valid)throw Error('Invalid '+format.toUpperCase()+' check digit or length.');
 if(format==='ean13'&&code.startsWith('0'))throw Error('For a leading-zero EAN-13, use the equivalent 12-digit UPC-A value.');
 const data=format==='upca'?'0'+code:code;
 const left=[...data.slice(1,7)].map((d,i)=>parity[Number(data[0])][i]==='L'?odd[Number(d)]:[...complement(odd[Number(d)])].reverse().join('')).join('');
 const right=[...data.slice(7)].map(d=>complement(odd[Number(d)])).join('');
 return '101'+left+'01010'+right+'101';
}
function validText(s:string,max:number,name:string){if(!s||[...s].length>max||/[\u0000-\u001f\u007f-\u009f\uD800-\uDFFF\uFFFE\uFFFF]/u.test(s))throw Error(name+' is empty, too long or contains unsupported control characters.');}
export function parseBatch(source:string,format:Format,separator='\t'):Label[]{
 if(!['text','ean13','upca','code128'].includes(format))throw Error('Unsupported label format.');
 if(source.length>100_000)throw Error('Batch exceeds 100,000 characters.');
 const lines=csvRows(source,separator);
 const header=lines.shift();if(!header||header.length!==3||header.join('|')!=='code|title|qty')throw Error('Use the exact header: code, title, qty, with the selected delimiter.');
 if(!lines.length||lines.length>1000)throw Error('Enter between 1 and 1,000 data records.');
 let total=0;return lines.map((line,i)=>{
  if(line.length!==3)throw Error('Record '+(i+1)+': expected three fields.');
  const [code,title,qty]=line;
  try{validText(code,40,'Code');validText(title,60,'Title');if(!/^[1-9][0-9]{0,3}$/.test(qty))throw Error('Quantity must be a positive whole number.');
   const quantity=Number(qty);total+=quantity;if(total>MAX_LABELS)throw Error('Batch exceeds 1,000 labels.');
   if(format!=='text')barcodeBits(code,format);
   return {code,title,quantity};
  }catch(e){throw Error('Row '+(i+2)+': '+(e instanceof Error?e.message:'Invalid record.'));}
 });
}
export function schedule(labels:Label[],layout:Layout){
 const total=labels.reduce((n,x)=>n+x.quantity,0);if(!Number.isSafeInteger(total)||total<1||total>MAX_LABELS||labels.some(x=>!Number.isInteger(x.quantity)||x.quantity<1))throw Error('Invalid label quantities.');
 const pages=Math.ceil((layout.skip+total)/layout.capacity);if(pages>MAX_PAGES)throw Error('Batch exceeds 40 sheets. Split it into smaller batches.');
 const expanded=labels.flatMap(x=>Array.from({length:x.quantity},()=>x));
 return {total,pages,lastUnused:pages*layout.capacity-layout.skip-total,expanded};
}
export function positions(layout:Layout,page:number,batch:ReturnType<typeof schedule>){
 if(!Number.isInteger(page)||page<1||page>batch.pages)throw Error('Invalid sheet number.');
 const start=(page-1)*layout.capacity;
 return Array.from({length:layout.capacity},(_,slot)=>{const index=start+slot-layout.skip;return {slot,x:round(layout.marginX+layout.offsetX+(slot%layout.columns)*(layout.width+layout.gapX)),y:round(layout.marginY+layout.offsetY+Math.floor(slot/layout.columns)*(layout.height+layout.gapY)),label:batch.expanded[index]??null};});
}
export function barcodeWidth(code:string,format:BarcodeFormat){return round((barcodeBits(code,format).length+22)*.33);}
export function ensureBarcodeFit(layout:Layout,format:Format,labels:Label[]=[]){
 if(format==='text')return;
 if(layout.height<36)throw Error('Barcode preview needs label height of at least 36 mm.');
 if(format!=='code128'&&layout.width<42)throw Error('EAN/UPC preview needs label width of at least 42 mm. Do not shrink the symbol to force it to fit.');
 for(const code of new Set(labels.map(l=>l.code))){
  const width=barcodeWidth(code,format);
  if(width+2>layout.width)throw Error('Barcode does not fit at the fixed module width. Required label width: '+(Math.ceil((width+2)*10)/10)+' mm. Use wider stock or a shorter internal identifier.');
 }
}
const escapeXml=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&apos;");
function text(s:string,x:number,y:number,available:number,size:number){
 const constrained=[...s].length*size*.85>available;
 return '<text x="'+round(x)+'" y="'+round(y)+'" text-anchor="middle" font-family="monospace" font-size="'+size+'" fill="#111"'+(constrained?' textLength="'+round(available)+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+escapeXml(s)+'</text>';
}
export function symbol(code:string,format:BarcodeFormat,x:number,y:number){
 const bits=barcodeBits(code,format),module=.33,quiet=11;
 const width=(bits.length+quiet*2)*module;
 let bars='';for(let i=0;i<bits.length;i++)if(bits[i]==='1')bars+='<rect x="'+round((i+quiet)*module)+'" y="0" width="0.33" height="23"/>';
 return '<svg class="barcode-symbol" x="'+round(x)+'" y="'+round(y)+'" width="'+round(width)+'" height="23" viewBox="0 0 '+round(width)+' 23" xmlns="http://www.w3.org/2000/svg"><rect width="'+round(width)+'" height="23" fill="white"/><g fill="black" shape-rendering="crispEdges">'+bars+'</g></svg>';
}
export function sheetSvg(layout:Layout,batch:ReturnType<typeof schedule>,format:Format,page:number,outlines:boolean){
 ensureBarcodeFit(layout,format);
 let content='';
 for(const p of positions(layout,page,batch)){const l=p.label;
  if(outlines)content+='<rect x="'+p.x+'" y="'+p.y+'" width="'+layout.width+'" height="'+layout.height+'" fill="none" stroke="#777" stroke-width=".15" stroke-dasharray="1 1"/>';
  if(!l)continue;
  const mid=p.x+layout.width/2;
  if(format==='text'){
   content+=text(l.title,mid,p.y+layout.height*.35,layout.width-4,Math.min(3.2,layout.height*.19));
   content+=text(l.code,mid,p.y+layout.height*.75,layout.width-4,Math.min(3.8,layout.height*.23));
  }else{
   content+=text(l.title,mid,p.y+4,layout.width-4,3);
   const width=barcodeWidth(l.code,format);if(width+2>layout.width)throw Error('Barcode does not fit at fixed module width.');
   content+=symbol(l.code,format,mid-width/2,p.y+7);
   content+=text(l.code,mid,p.y+34,layout.width-4,3);
  }
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+layout.pageWidth+'mm" height="'+layout.pageHeight+'mm" viewBox="0 0 '+layout.pageWidth+' '+layout.pageHeight+'" role="img" aria-label="Label sheet '+page+'"><rect width="100%" height="100%" fill="white"/>'+content+'</svg>';
}
export function calibrationSvg(layout:Layout){
 const lines='<path d="M20 20 H120 M20 18 V22 M120 18 V22 M20 30 V130 M18 30 H22 M18 130 H22" stroke="black" stroke-width=".2" fill="none"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+layout.pageWidth+'mm" height="'+layout.pageHeight+'mm" viewBox="0 0 '+layout.pageWidth+' '+layout.pageHeight+'" role="img" aria-label="Calibration page"><rect width="100%" height="100%" fill="white"/>'+lines+text('100 mm horizontal',70,17,100,3)+text('100 mm vertical',60,28,80,3)+'</svg>';
}

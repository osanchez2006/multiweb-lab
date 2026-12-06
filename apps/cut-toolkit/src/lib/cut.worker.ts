import {parseSettings,parseStock,parseParts,optimize,exportCsv,type Unit,type Objective} from './cut';
type Input={unit:Unit;objective:Objective;kerf:string;trimStart:string;trimEnd:string;minRemnant:string;stock:string;parts:string};
self.addEventListener('message',(event:MessageEvent<Input>)=>{
 try{const x=event.data,s=parseSettings(x),plan=optimize(parseStock(x.stock,s.unit),parseParts(x.parts,s.unit),s);self.postMessage({plan,csv:exportCsv(plan)});}
 catch(e){self.postMessage({error:e instanceof Error?e.message:'Unable to plan.'});}
});

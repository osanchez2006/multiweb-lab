declare module 'saxen' {
 export class Parser {
  on(event:'error'|'warn',callback:()=>void):void;
  on(event:'openTag',callback:(name:string,attributes:()=>Record<string,string>)=>void):void;
  parse(input:string):void;
 }
}

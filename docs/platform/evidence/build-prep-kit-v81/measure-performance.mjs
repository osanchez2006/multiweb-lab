import {writeFile,mkdir} from 'node:fs/promises';
import {chromium,devices} from 'playwright';
const origin='https://buildprepkit.com';
const profiles={mobile:{w:390,h:844,rtt:150,dl:200000,ul:93750,cpu:4},desktop:{w:1440,h:900,rtt:40,dl:1250000,ul:625000,cpu:1}};
const paths=['/','/calculators/flooring/','/calculators/paint/','/calculators/tile/','/projects/'];
const browser=await chromium.launch();
const data=[];await mkdir('evidence',{recursive:true});
try {
for(const [profile,p] of Object.entries(profiles)) for(const path of paths){
 const samples=[];
 for(let i=0;i<3;i++){
  const context=await browser.newContext(profile==='mobile'?{...devices['Pixel 7'],viewport:{width:p.w,height:p.h}}:{viewport:{width:p.w,height:p.h}});
  try {
   const page=await context.newPage();const cdp=await context.newCDPSession(page);
   await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
   await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:p.rtt,downloadThroughput:p.dl,uploadThroughput:p.ul});
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:p.cpu});
   await page.addInitScript(()=>{
    window.v81={lcp:0,shifts:[],tasks:[]};
    for(const [type,save] of [
       ['largest-contentful-paint',e=>{window.v81.lcp=e.startTime;}],
       ['layout-shift',e=>{if(!e.hadRecentInput)window.v81.shifts.push([e.startTime,e.value]);}],
       ['longtask',e=>{window.v81.tasks.push([e.startTime,e.duration]);}],
    ]) new PerformanceObserver(list=>list.getEntries().forEach(save)).observe({type,buffered:true});
   });
   const rsp=await page.goto(origin+path,{waitUntil:'load'});if(rsp.status()!==200)throw Error(path+' '+rsp.status());
   await page.waitForFunction(()=>window.v81.lcp>0,{},{timeout:20000});
   await page.evaluate(()=>document.fonts.ready);
   const v=await page.evaluate(async()=>{
    await new Promise(resolve=>setTimeout(resolve,3000));
    const nav=performance.getEntriesByType('navigation')[0]; const paint=performance.getEntriesByName('first-contentful-paint')[0].startTime;
    let cls=0,start=-10000,last=-10000,windowSum=0;
    for(const [time,score] of window.v81.shifts) {
      if(time-last>1000||time-start>5000){start=time;windowSum=0;}
      last=time;windowSum+=score;cls=Math.max(cls,windowSum);
    }
    const tbt=window.v81.tasks.filter(([start])=>start>=paint).reduce((sum,[,duration])=>sum+Math.max(0,duration-50),0);
    const resources=performance.getEntriesByType('resource');const n=x=>Math.round(x);
    return {ttfbMs:n(nav.responseStart),fcpMs:n(paint),lcpMs:n(window.v81.lcp),cls:Number(cls.toFixed(5)),tbtMs:n(tbt),loadMs:n(nav.loadEventEnd),transferBytes:[nav,...resources].reduce((n,r)=>n+r.transferSize,0),resources:1+resources.length};
   });
   samples.push(v);
  } finally {await context.close();}
 }
 const med=Object.fromEntries(Object.keys(samples[0]).map(k=>[k,samples.map(s=>s[k]).sort((a,b)=>a-b)[1]]));
 const item={profile,path,settings:p,med,samples};data.push(item);console.log(JSON.stringify({profile,path,med}));
}
}finally{await browser.close();await writeFile('evidence/performance.json',JSON.stringify(data,null,2)+'\n');}

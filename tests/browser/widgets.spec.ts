import { expect,test } from '@playwright/test';
import { widgets,widgetResult } from '../../src/lib/widgets.mjs';
for(const [id,w] of Object.entries(widgets)){
 test('external sandbox embed '+id+' calculates, changes units and sends no requests',async({page,browser,baseURL},testInfo)=>{
  await page.goto('/widgets/');
  const snippet=await page.locator('#with-'+id).inputValue();
  const external=await browser.newPage({viewport:page.viewportSize()!});
  const requests:string[]=[];external.on('request',r=>requests.push(r.url()));
  try{
   await external.setContent('<html lang="en"><title>External blog test</title><body style="margin:8px">'+snippet+'</body></html>');
   const iframe=external.locator('iframe');
   await expect(iframe).toHaveAttribute('sandbox','allow-scripts');
   await expect(iframe).toHaveAttribute('referrerpolicy','no-referrer');
   const f=external.frameLocator('iframe');
   const result=f.locator('#result');
   for(const [i,system] of ['metric','imperial'].entries()){
    await f.locator('#units').selectOption(system);
    const v=Object.fromEntries(w.fields.map(field=>[field[0],field[4+i]]));
    const [label,value]=widgetResult(id,system,v)[0];
    await expect(result).toContainText(label+': '+Number(value).toLocaleString('en',{maximumFractionDigits:3}));
   }
   await f.locator('#length').fill('0');
   await f.getByRole('button',{name:'Calculate'}).click();
   await expect(result).toContainText('Enter valid');
   await f.locator('#units').selectOption('metric');
   await expect(result).not.toContainText('Enter valid');
   await expect(external.getByRole('link')).toHaveAttribute('href','https://buildprepkit.com/calculators/'+id+'/');
   expect(await external.evaluate(()=>{try{document.querySelector('iframe')!.contentWindow!.document;return false}catch{return true}})).toBe(true);
   expect(requests).toEqual([]);
   expect(await external.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
   if(id==='square-footage')await external.screenshot({path:'visual-review/'+testInfo.project.name+'-widget.png',fullPage:true});
  }finally{await external.close()}
 });
}

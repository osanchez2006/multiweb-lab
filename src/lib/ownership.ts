export type Vehicle={power:'fuel'|'electric'|'hybrid';purchase:number;resale:number;upfront:number;finance:number;annualFixed:number;maintenancePer100:number;fuelUse:number;fuelPrice:number;electricUse:number;homeRate:number;publicRate:number;publicShare:number;chargingLoss:number;electricShare:number};
export type Scenario={years:number;km:number;currency:'EUR'|'USD'|'GBP';a:Vehicle;b:Vehicle};
function bounded(n:number,min:number,max:number,name:string){if(typeof n!=='number'||!Number.isFinite(n)||n<min||n>max)throw Error(name+' must be between '+min+' and '+max+'.');return n;}
export function validateVehicle(v:Vehicle){
 if(!['fuel','electric','hybrid'].includes(v.power))throw Error('Choose a powertrain.');
 for(const k of ['purchase','resale','upfront','finance','annualFixed'] as const)bounded(v[k],0,10000000,k);
 if(v.resale>v.purchase)throw Error('Resale cannot exceed initial value in this model.');
 bounded(v.maintenancePer100,0,10000,'Distance-based maintenance');
 const share=v.power==='fuel'?0:v.power==='electric'?1:bounded(v.electricShare,0,100,'Electric distance share')/100;
 if(share<1){bounded(v.fuelUse,.01,100,'Fuel use');bounded(v.fuelPrice,0,100,'Fuel price');}
 if(share>0){bounded(v.electricUse,.01,200,'Electric use');bounded(v.homeRate,0,100,'Home rate');bounded(v.publicRate,0,100,'Public rate');bounded(v.publicShare,0,100,'Public energy share');bounded(v.chargingLoss,0,50,'Charging loss');}
 return share;
}
export function cost(v:Vehicle,years:number,km:number){
 bounded(years,1,20,'Years');if(!Number.isInteger(years))throw Error('Enter whole years.');
 bounded(km,0,300000,'Annual distance');
 const share=validateVehicle(v),distance=years*km;
 const fuelLitres=share<1?distance*(1-share)*v.fuelUse/100:0;
 const electricityKwh=share>0?distance*share*v.electricUse/100/(1-v.chargingLoss/100):0;
 const rate=share>0?v.homeRate*(1-v.publicShare/100)+v.publicRate*v.publicShare/100:0;
 const fuel=share<1?fuelLitres*v.fuelPrice:0,electricity=electricityKwh*rate;
 const depreciation=v.purchase-v.resale,upfront=v.upfront,finance=v.finance,fixed=years*v.annualFixed,maintenance=distance*v.maintenancePer100/100;
 const total=depreciation+upfront+finance+fixed+maintenance+fuel+electricity;
 const variablePerKm=(share<1?(1-share)*v.fuelUse*v.fuelPrice/100:0)+(share>0?share*v.electricUse*rate/100/(1-v.chargingLoss/100):0)+v.maintenancePer100/100;
 const fixedTotal=depreciation+upfront+finance+fixed;
 return {distance,fuelLitres,electricityKwh,depreciation,upfront,finance,fixed,maintenance,fuel,electricity,total,monthly:total/(years*12),perKm:distance?total/distance:null,variablePerKm,fixedTotal};
}
export function compare(s:Scenario){
 if(!['EUR','USD','GBP'].includes(s.currency))throw Error('Choose one currency.');
 const a=cost(s.a,s.years,s.km),b=cost(s.b,s.years,s.km);
 const slope=s.years*(a.variablePerKm-b.variablePerKm);
 const crossing=Math.abs(slope)<1e-10?null:(b.fixedTotal-a.fixedTotal)/slope;
 const equalAnnualKm=crossing!==null&&crossing>=0&&crossing<=300000?crossing:null;
 const sensitivity=[s.km*.8,s.km,Math.min(300000,s.km*1.2)].map(km=>({km,a:cost(s.a,s.years,km).total,b:cost(s.b,s.years,km).total}));
 return {a,b,difference:a.total-b.total,equalAnnualKm,sensitivity};
}
export function tripCost(km:number,vehicle:Vehicle){
 bounded(km,0,300000,'Trip distance');const r=cost(vehicle,1,km);return {fuel:r.fuel,electricity:r.electricity,total:r.fuel+r.electricity};
}

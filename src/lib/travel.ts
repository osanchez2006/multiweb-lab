export type Units='metric'|'us'|'uk';
export const KM_PER_MILE=1.609344,US_GALLON_L=3.785411784,UK_GALLON_L=4.54609;
export function check(n:number,min:number,max:number,name:string){if(typeof n!=='number'||!Number.isFinite(n)||n<min||n>max)throw Error(name+' must be between '+min+' and '+max+'.');return n;}
export function unitFactors(units:Units){
 if(!['metric','us','uk'].includes(units))throw Error('Choose a supported unit system.');
 return {distance:units==='metric'?1:KM_PER_MILE,gallon:units==='us'?US_GALLON_L:UK_GALLON_L};
}
export function normalizeUsage(units:Units,efficiency:number,price:number){
 const u=unitFactors(units);check(efficiency,.01,1000,'Fuel efficiency');check(price,0,100,'Fuel price');
 return {fuelUse:units==='metric'?efficiency:100*u.gallon/(efficiency*u.distance),fuelPrice:units==='us'?price/u.gallon:price};
}
export function normalizeElectric(units:Units,efficiency:number){
 const u=unitFactors(units);check(efficiency,.01,1000,'Electric efficiency');
 return units==='metric'?efficiency:100/(efficiency*u.distance);
}
export type TravelInput={units:Units;distance:number;returnTrip:boolean;trips:number;people:number;fuelEfficiency:number;fuelPrice:number;electricEfficiency:number;homeRate:number;publicRate:number;publicShare:number;loss:number;extras:number;currency:'EUR'|'USD'|'GBP'};
export function travel(i:TravelInput){
 if(!['EUR','USD','GBP'].includes(i.currency)||typeof i.returnTrip!=='boolean')throw Error('Invalid settings.');
 const u=unitFactors(i.units),distance=check(i.distance,0,100000,'One-way distance')*(i.returnTrip?2:1),km=distance*u.distance;
 const trips=check(i.trips,1,366,'Trips per year'),people=check(i.people,1,100,'People');
 if(!Number.isInteger(trips)||!Number.isInteger(people))throw Error('Trips and people must be whole numbers.');
 const fuel=normalizeUsage(i.units,i.fuelEfficiency,i.fuelPrice),electric=normalizeElectric(i.units,i.electricEfficiency);
 const litres=km*fuel.fuelUse/100,kwh=km*electric/100/(1-check(i.loss,0,50,'Charging loss')/100);
 const share=check(i.publicShare,0,100,'Public charging share')/100,rate=check(i.homeRate,0,100,'Home rate')*(1-share)+check(i.publicRate,0,100,'Public rate')*share;
 const fuelCost=litres*fuel.fuelPrice,electricCost=kwh*rate,extras=check(i.extras,0,1000000,'Other cost per trip');
 const result=(energy:number)=>({energy,total:energy+extras,perPerson:(energy+extras)/people,annual:(energy+extras)*trips});
 return {distance,km,litres,gallons:i.units==='metric'?null:litres/u.gallon,kwh,fuel:result(fuelCost),electric:result(electricCost),difference:fuelCost-electricCost};
}

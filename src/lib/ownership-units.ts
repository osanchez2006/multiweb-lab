import {normalizeUsage,normalizeElectric,unitFactors,type Units} from './travel.ts';
import {compare,type Scenario,type Vehicle} from './ownership.ts';
export function normalizeVehicle(v:Vehicle,units:Units):Vehicle{
 const factor=unitFactors(units).distance;
 const useFuel=v.power!=='electric'&&!(v.power==='hybrid'&&v.electricShare===100),useElectric=v.power!=='fuel'&&!(v.power==='hybrid'&&v.electricShare===0);
 const fuel=useFuel?normalizeUsage(units,v.fuelUse,v.fuelPrice):{fuelUse:0,fuelPrice:0};
 return {...v,...fuel,electricUse:useElectric?normalizeElectric(units,v.electricUse):0,maintenancePer100:v.maintenancePer100/factor};
}
export function compareInUnits(s:Scenario,units:Units){
 const factor=unitFactors(units).distance;
 const normalized={...s,km:s.km*factor,a:normalizeVehicle(s.a,units),b:normalizeVehicle(s.b,units)};
 return {normalized,results:compare(normalized),factor};
}

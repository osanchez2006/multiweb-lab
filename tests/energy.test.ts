import test from 'node:test';import assert from 'node:assert/strict';import {deviceEnergy,parseDevices,inventory,serializeDevices,tariffCost,compare,HEADER,total,type Device,type Tariff} from '../src/lib/energy.ts';
const d:Device={name:'Laptop',quantity:1,activeW:60,hours:6,useDays:250,standbyW:2,connectedDays:365,activePeak:60,activeShoulder:20,standbyPeak:40,standbyShoulder:30};
const a:Tariff={peakRate:.3,shoulderRate:.3,offpeakRate:.3,dailyFee:.4,monthlyFee:0,oneOff:0},b:Tariff={peakRate:.35,shoulderRate:.25,offpeakRate:.12,dailyFee:.45,monthlyFee:0,oneOff:20};
const near=(x:number,y:number)=>assert.ok(Math.abs(x-y)<1e-8,x+' != '+y);
test('active and standby hours do not overlap',()=>{const r=deviceEnergy(d);near(r.active,90);near(r.standby,14.52);near(r.standbyHours,7260);near(total(r.bands),104.52);});
test('quantity and zero standby',()=>{const r=deviceEnergy({...d,quantity:3,standbyW:0});near(r.active,270);near(r.standby,0);});
test('always-on device has no standby hours',()=>near(deviceEnergy({...d,hours:24,useDays:365}).standbyHours,0));
test('invalid days, shares and powers rejected',()=>{for(const v of [{hours:25},{useDays:366},{connectedDays:200},{activePeak:90,activeShoulder:20},{quantity:0},{standbyW:-1},{activeW:NaN}])assert.throws(()=>deviceEnergy({...d,...v}));});
test('TSV parsing and row count',()=>{const rows=parseDevices(HEADER+'\nLaptop\t1\t60\t6\t250\t2\t365\t60\t20\t40\t30');assert.equal(rows.length,1);near(inventory(rows).standby,14.52);assert.throws(()=>parseDevices(HEADER+'\nLaptop\t1\t60'));});
test('inventory total and eligible active peak',()=>{const r=inventory([d,d]);near(total(r.bands),209.04);near(r.activePeak,108);near(r.standby,29.04);});
test('annual fees and first-year cost',()=>{const r=tariffCost({peak:1000,shoulder:1000,offpeak:1500},b);near(r.energy,780);near(r.fixed,164.25);near(r.firstYear,964.25);});
test('flat tariff unaffected by shift, three-band tariff saves 46',()=>{const r=compare({peak:1000,shoulder:1000,offpeak:1500},a,b,200);near(r.shiftSavingA,0);near(r.shiftSavingB,46);near(total(r.shifted),3500);near(r.after.b.firstYear,918.25);near(r.after.a.firstYear,1196);});
test('shift cannot exceed available or active peak',()=>{assert.throws(()=>compare({peak:100,shoulder:0,offpeak:0},a,b,101));assert.throws(()=>compare({peak:100,shoulder:0,offpeak:0},a,b,60,50));});
test('higher off-peak rate means negative savings',()=>near(compare({peak:100,shoulder:0,offpeak:0},a,{...b,offpeakRate:.5},100).shiftSavingB,-15));
test('zero usage still has fees',()=>near(tariffCost({peak:0,shoulder:0,offpeak:0},{...a,monthlyFee:10}).recurring,266));
test('invalid tariff and negative usage rejected',()=>{assert.throws(()=>tariffCost({peak:-1,shoulder:0,offpeak:0},a));assert.throws(()=>tariffCost({peak:0,shoulder:0,offpeak:0},{...a,dailyFee:-1}));});

test('editor serialization roundtrip and row limits',()=>{assert.deepEqual(parseDevices(serializeDevices([d,{...d,name:'Desk & lamp',quantity:2}])),[d,{...d,name:'Desk & lamp',quantity:2}]);assert.equal(serializeDevices([]),HEADER);assert.throws(()=>serializeDevices(Array(101).fill(d)));assert.throws(()=>serializeDevices([{...d,name:'a\tb'}]));});

test('editor cannot generate a row that fails the import format',()=>{assert.throws(()=>serializeDevices([{...d,activeW:0.0000001}]),/six decimal places/);assert.throws(()=>serializeDevices([{...d,activeW:60.1234567}]),/six decimal places/);assert.deepEqual(parseDevices(serializeDevices([{...d,activeW:.000001}])),[{...d,activeW:.000001}]);});

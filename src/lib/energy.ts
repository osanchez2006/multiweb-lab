export type Bands={peak:number;shoulder:number;offpeak:number};
export type Tariff={peakRate:number;shoulderRate:number;offpeakRate:number;dailyFee:number;monthlyFee:number;oneOff:number};
export type Device={name:string;quantity:number;activeW:number;hours:number;useDays:number;standbyW:number;connectedDays:number;activePeak:number;activeShoulder:number;standbyPeak:number;standbyShoulder:number};
export const HEADER='name\tqty\tactive_W\thours_per_use_day\tuse_days\tstandby_W\tconnected_days\tactive_peak_pct\tactive_shoulder_pct\tstandby_peak_pct\tstandby_shoulder_pct';
export function bounded(n:number,min:number,max:number,name:string){if(typeof n!=='number'||!Number.isFinite(n)||n<min||n>max)throw Error(name+' must be between '+min+' and '+max+'.');return n;}
function whole(n:number,min:number,max:number,name:string){bounded(n,min,max,name);if(!Number.isInteger(n))throw Error(name+' must be a whole number.');return n;}
function split(kwh:number,peak:number,shoulder:number):Bands{bounded(peak,0,100,'Peak share');bounded(shoulder,0,100,'Shoulder share');if(peak+shoulder>100)throw Error('Peak and shoulder shares exceed 100%.');return {peak:kwh*peak/100,shoulder:kwh*shoulder/100,offpeak:kwh*(100-peak-shoulder)/100};}
export function add(a:Bands,b:Bands):Bands{return {peak:a.peak+b.peak,shoulder:a.shoulder+b.shoulder,offpeak:a.offpeak+b.offpeak};}
export function total(b:Bands){return b.peak+b.shoulder+b.offpeak;}
export function deviceEnergy(d:Device){
 if(!d.name.trim()||[...d.name].length>60||/[\u0000-\u001f\u007f-\u009f]/.test(d.name))throw Error('Invalid appliance name.');
 whole(d.quantity,1,1000,'Quantity');whole(d.useDays,0,365,'Use days');whole(d.connectedDays,0,365,'Connected days');bounded(d.hours,0,24,'Hours per use day');bounded(d.activeW,0,100000,'Active watts');bounded(d.standbyW,0,100000,'Standby watts');
 if(d.useDays>d.connectedDays)throw Error('Use days cannot exceed connected days.');
 const activeHours=d.hours*d.useDays,standbyHours=24*d.connectedDays-activeHours;
 const active=d.activeW*activeHours*d.quantity/1000,standby=d.standbyW*standbyHours*d.quantity/1000;
 const activeBands=split(active,d.activePeak,d.activeShoulder),standbyBands=split(standby,d.standbyPeak,d.standbyShoulder);
 return {device:d,activeHours,standbyHours,active,standby,bands:add(activeBands,standbyBands),activeBands,standbyBands};
}
export function parseDevices(raw:string){
 if(raw.length>60000)throw Error('Input exceeds 60,000 characters.');
 const lines=raw.replace(/^\uFEFF/,'').split(/\r\n|\n|\r/).filter(s=>s.trim()!=='');
 if(lines.shift()!==HEADER||!lines.length||lines.length>100)throw Error('Use the exact tab-separated header and 1–100 device rows.');
 const keys=['quantity','activeW','hours','useDays','standbyW','connectedDays','activePeak','activeShoulder','standbyPeak','standbyShoulder'] as const;
 return lines.map((line,i)=>{const [name,...values]=line.split('\t');if(values.length!==keys.length||values.some(v=>!/^\d{1,8}(?:\.\d{1,6})?$/.test(v)))throw Error('Record '+(i+1)+': enter ten plain numeric values.');const d={name,...Object.fromEntries(keys.map((k,j)=>[k,Number(values[j])]))} as Device;deviceEnergy(d);return d;});
}
export function inventory(devices:Device[]){
 if(!devices.length||devices.length>100)throw Error('Provide 1–100 devices.');
 const rows=devices.map(deviceEnergy);const zero={peak:0,shoulder:0,offpeak:0};
 return {rows,bands:rows.reduce((a,b)=>add(a,b.bands),zero),activePeak:rows.reduce((a,b)=>a+b.activeBands.peak,0),standby:rows.reduce((a,b)=>a+b.standby,0)};
}
export function tariffCost(b:Bands,t:Tariff){
 for(const [k,v] of Object.entries(b))bounded(v,0,1000000000,k);
 for(const k of ['peakRate','shoulderRate','offpeakRate'] as const)bounded(t[k],0,100,k);
 for(const k of ['dailyFee','monthlyFee','oneOff'] as const)bounded(t[k],0,1000000,k);
 const energy=b.peak*t.peakRate+b.shoulder*t.shoulderRate+b.offpeak*t.offpeakRate,fixed=t.dailyFee*365+t.monthlyFee*12,recurring=energy+fixed;
 return {energy,fixed,recurring,firstYear:recurring+t.oneOff,monthlyAverage:recurring/12};
}
export function compare(b:Bands,a:Tariff,c:Tariff,shift:number,maxShift=b.peak){
 bounded(shift,0,Math.min(maxShift,b.peak),'Peak energy shifted to off-peak');const shifted={peak:b.peak-shift,shoulder:b.shoulder,offpeak:b.offpeak+shift};
 const before={a:tariffCost(b,a),b:tariffCost(b,c)},after={a:tariffCost(shifted,a),b:tariffCost(shifted,c)};
 return {bands:b,shifted,annualKwh:total(b),before,after,shiftSavingA:before.a.recurring-after.a.recurring,shiftSavingB:before.b.recurring-after.b.recurring,firstYearDifference:after.a.firstYear-after.b.firstYear,recurringDifference:after.a.recurring-after.b.recurring};
}

export const DEVICE_KEYS=['quantity','activeW','hours','useDays','standbyW','connectedDays','activePeak','activeShoulder','standbyPeak','standbyShoulder'] as const;
export function serializeDevices(devices:Device[]){if(devices.length>100)throw Error('At most 100 appliance rows.');for(const d of devices){deviceEnergy(d);for(const k of DEVICE_KEYS)if(!/^[0-9]{1,8}(?:[.][0-9]{1,6})?$/.test(String(d[k])))throw Error('Use plain decimal appliance values with at most six decimal places.');}const text=[HEADER,...devices.map(d=>[d.name,...DEVICE_KEYS.map(k=>d[k])].join('\t'))].join('\n');if(devices.length)parseDevices(text);return text;}

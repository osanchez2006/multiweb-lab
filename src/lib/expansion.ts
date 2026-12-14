// V101: distinct, supplier-input-driven material takeoffs. No network, price feeds or inferred specifications.
import type { Field, Values } from './tools.ts';
import type { Dimension } from './units.ts';
import { InputError, metric, netRectangle, packageCount, fullDrops, type MaterialModel, type Metric } from './quantities.ts';

type BaseIcon = 'paint'|'flooring'|'tile'|'concrete'|'pavers'|'brick'|'gravel'|'wallpaper'|'mulch'|'insulation';
type Category = 'decorating'|'flooring'|'construction'|'garden'|'roofing'|'carpentry'|'measurement';
type Unit = MaterialModel['purchases'][number]['packUnit'];
type Definition = {
  tool:{name:string;fields:Field[][]};
  catalog:{material:string;tagline:string;description:string;intro:string;surface:string;product:string;formula:string;example:string;questions:readonly (readonly [string,string])[]};
  seo:{title:string;description:string;heading:string;example:string;purchase:string};
  directory:{category:Category;terms:string;related:readonly BaseIcon[]};
  icon:BaseIcon;
  source:{label:string;url:string};
  model:(v:Values)=>MaterialModel;
  expected:readonly number[];
};
const n=(id:string,label:string,dimension:Dimension,initial:number,min=0.001,max=1000,help?:string):Field=>({id,label,dimension,initial,min,max,...(help?{help}:{})});
const integer=(id:string,label:string,initial:number,min=1,max=10000):Field=>({...n(id,label,'number',initial,min,max),integer:true});
const length=(id='length',label='Measured length',initial=4)=>n(id,label,'length',initial,0.01,1000);
const width=(id='width',label='Measured width',initial=3)=>length(id,label,initial);
const area=(id:string,label:string,initial:number,min=0.001)=>n(id,label,'area',initial,min,1000000);
const small=(id:string,label:string,initial:number,min=0.001,max=10)=>n(id,label,'tileLength',initial,min,max);
const extra=(initial=10)=>n('waste','Extra allowance','percent',initial,0,100,'Choose an allowance for your actual cuts, loss or ordering conditions.');
const price=(id='price',label='Price per purchase unit'):Field=>({id,label,dimension:'number',optional:true,min:0,max:1000000,price:true});
const qty=(id:string,label:string,initial:number,dimension:Dimension,min=0.001,max=10000,help?:string)=>n(id,label,dimension,initial,min,max,help);
const deduction=()=>area('deduction','Excluded area',0,0);
const count=(label='Identical areas',initial=1)=>integer('count',label,initial,1,1000);
const rectangle=()=>[length(),width(),deduction(),count()];
const value=(v:Values,k:string)=>v[k]!;
const net=(v:Values)=>netRectangle(value(v,'length'),value(v,'width'),value(v,'deduction'))*value(v,'count');
const adjusted=(x:number,v:Values)=>x*(1+value(v,'waste')/100);
const pack=(item:string,packs:number,unit:Unit,amount:number,dim:Dimension,priceField='price',spec?:string):MaterialModel['purchases'][number]=>({item,packs,packUnit:unit,packageSize:metric('Quantity per purchase unit',amount,dim),priceField,...(spec?{spec}:{})});
const order=(item:string,required:number,size:number,dim:Dimension,unit:Unit,metrics:Metric[],spec?:string):MaterialModel=>{
  const packs=packageCount(required,size);
  return {metrics:[...metrics,metric('Full purchase units',packs,'number')],purchases:[pack(item,packs,unit,size,dim,'price',spec)]};
};
const supplier='https://www.homedepot.com/c/project_calculators';
const lowes='https://www.lowes.com/nl/diy-projects-and-ideas/calculators';
const quikrete='https://www.quikrete.com/calculator/main.asp';
const soil='https://yardandgarden.extension.iastate.edu/faq/how-do-i-determine-amount-soil-needed-fill-container-or-raised-bed';
const lawn='https://extension.umn.edu/garden-and-home/yard-and-garden/lawns-and-landscapes-in-minnesota/seeding-and-sodding-home-lawns';
const roof='https://www.gaf.com/en-us/blog/your-home/how-to-measure-a-roofing-square-3faec381-6f6f-49ff-841f-114c59108f2a';
type Copy = {
  name:string;material:string;category:Category;icon:BaseIcon;related:readonly BaseIcon[];terms:string;
  tagline:string;intro:string;formula:string;example:string;heading:string;us:string;limit:string;
  q:string;a:string;source:{label:string;url:string};fields:Field[][];model:Definition['model'];expected:readonly number[];
};
const define=(c:Copy):Definition=>({
  tool:{name:c.name+' calculator',fields:c.fields},
  catalog:{material:c.material,tagline:c.tagline,description:c.intro,intro:c.intro,surface:'Project measurements',product:'Material and pricing',formula:c.formula,example:c.example,questions:[[c.q,c.a],['What is outside this estimate?',c.limit],['How should I enter the price?','Use the actual supplier price for the purchase unit shown. Labour, delivery and tax are not added automatically.']]},
  seo:{title:c.name+' Calculator: '+c.tagline.replace(/\.$/,''),description:c.intro,heading:c.heading,example:c.us,purchase:c.limit},
  directory:{category:c.category,terms:c.terms,related:c.related},icon:c.icon,source:c.source,model:c.model,expected:c.expected
});
const coverage=(item:string,unit:Unit)=>(v:Values)=>{const a=net(v),r=adjusted(a,v);return order(item,r,value(v,'pack'),'area',unit,[metric('Net area',a,'area'),metric('Area with allowance',r,'area')]);};
const shapeFields=():Field[]=>[{id:'mode',label:'Measured shape',dimension:'number',min:0,max:2,initial:0,integer:true,options:['Rectangle','Triangle','Circle']},{...length(),when:{field:'mode',value:0}},{...width(),when:{field:'mode',value:0}},{...length('base','Triangle base',4),when:{field:'mode',value:1}},{...length('height','Perpendicular triangle height',3),when:{field:'mode',value:1}},{...length('diameter','Circle diameter',4),when:{field:'mode',value:2}},deduction(),count('Identical shapes')];
const shapedArea=(v:Values)=>{const a=value(v,'mode')===1?value(v,'base')*value(v,'height')/2:value(v,'mode')===2?Math.PI*(value(v,'diameter')/2)**2:value(v,'length')*value(v,'width');const r=a-value(v,'deduction');if(r<=0)throw new InputError('deduction','Excluded area must be smaller than the measured shape.');return r*value(v,'count');};
export const expansion={
  asphalt:define({
    name:'Asphalt',material:'Asphalt mix',category:'construction',icon:'gravel',related:['gravel','concrete','pavers'],terms:'asphalt calculator tonnage driveway paving asphalt material cost',
    tagline:'Specified volume, tonnes & cost',intro:'Estimate asphalt mix weight and cost from measured area, specified compacted layer thickness and supplier-confirmed compacted density.',
    formula:'Volume = net area × specified compacted thickness. Order mass = volume × specified compacted density × (1 + ordering allowance / 100).',
    example:'A 4 × 3 m area at 50 mm specified thickness and 2,400 kg/m³ supplier density needs 1,440 kg before allowance.',
    heading:'How many tons of asphalt for 1,000 sq ft?',us:'At a specified 2 in thickness and example density of 145 lb/ft³, 1,000 ft² requires about 24,167 lb or 12.08 US short tons before reserve.',
    limit:'Quantity and material price only. Obtain the actual mix density and specified layer thickness from the supplier or approved design; no pavement, traffic-load or compaction design.',
    q:'Is a metric tonne the same as a US ton?',a:'No. A metric tonne is 1,000 kg and a US short ton is 2,000 lb. The units and per-weight price switch together.',
    source:{label:'Asphalt quantity calculation reference',url:'https://pavegauge.com/asphalt-calculator/'},
    fields:[rectangle().concat(small('depth','Specified compacted thickness',.05)),[qty('density','Supplier compacted mix density',2400,'density',1,10000),extra(0),{...price('price','Material price per weight unit'),priceBasis:'bulkMass'}]],
    model:v=>{const a=net(v),vol=a*value(v,'depth'),mass=adjusted(vol*value(v,'density'),v);return {metrics:[metric('Specified compacted volume',vol,'bulkVolume'),metric('Order weight',mass,'bulkMass')],purchases:[{...pack('Asphalt mix',mass,'weight',1,'bulkMass'),quantityDimension:'bulkMass'}]};},expected:[1440]
  }),
  'linear-feet':define({
    name:'Linear feet',material:'Linear stock',category:'measurement',icon:'flooring',related:['flooring','wallpaper','paint'],terms:'linear feet calculator linear footage square feet to linear feet linear metres roll width',
    tagline:'Area and width to stock lengths',intro:'Convert a measured coverage area and effective material width into linear feet or metres, then estimate whole stock lengths and price.',
    formula:'Linear length = required area / effective coverage width. Add purchasing allowance, divide by stock length and round up.',
    example:'12 m² covered by material with 0.3 m effective width needs 40 m of length before reserve. With 5 m stock lengths, buy 8 pieces.',
    heading:'How many linear feet are needed for 100 square feet?',us:'At an effective width of 6 in (0.5 ft), 100 ft² requires 200 linear feet. At 10 ft per stock piece and no reserve, buy 20 pieces.',
    limit:'A coverage-to-length conversion, not a cut optimizer. Check seam layout, overlaps, grain and offcut reuse separately. Use effective rather than nominal width.',
    q:'Can I convert square feet into linear feet without knowing width?',a:'No. The material width determines how much area each linear foot covers.',
    source:{label:'Home Depot project calculators',url:supplier},
    fields:[[area('area','Measured coverage area',12),small('face','Effective coverage width',.3)],[length('stock','Usable stock length',5),extra(0),price('price','Price per stock piece')]],
    model:v=>{const l=value(v,'area')/value(v,'face'),r=adjusted(l,v);return order('Linear stock',r,value(v,'stock'),'length','piece',[metric('Measured linear feet',l/.3048,'number','ft'),metric('Measured linear metres',l,'number','m'),metric('Required stock length',r,'length')],String(v.face));},expected:[8]
  }),
  'french-drain':define({
    name:'French drain gravel',material:'Drain gravel and pipe',category:'garden',icon:'gravel',related:['gravel','pavers','concrete'],terms:'french drain calculator trench gravel pipe displacement drainage stone material',
    tagline:'Gravel volume & pipe lengths',intro:'Estimate gravel and pipe quantities for a specified straight rectangular drain trench with a circular pipe fully embedded within its gravel layer.',
    formula:'Gravel volume = length × (gravel width × gravel depth − π × outside pipe diameter² / 4). Add gravel allowance. Pipe lengths = round up trench length / usable stock length.',
    example:'A 10 m trench, 0.4 m gravel width, 0.3 m gravel depth and 0.1 m pipe outside diameter needs about 1.121 m³ gravel. With 5 m usable pipe stock, order 2 lengths.',
    heading:'How much gravel for a 50 ft French drain?',us:'For a 1 ft wide, 1 ft deep gravel envelope and a fully enclosed 4 in outside-diameter pipe, 50 ft needs about 45.64 ft³ or 1.69 yd³ of stone before reserve.',
    limit:'Use approved dimensions and pipe position. This is not a drainage, slope, trench safety or excavation design tool. No bedding, fabric, fittings or outlet advice; pipe must be fully within the gravel envelope.',
    q:'Why use the outside pipe diameter?',a:'The outside diameter defines the space taken up by the pipe. An inside diameter would underestimate displacement.',
    source:{label:'French drain material volume reference',url:'https://drainagespecs.com/calculators/french-drain-calculator/'},
    fields:[[length('length','Measured trench run',10),small('width','Specified gravel envelope width',.4),small('depth','Specified gravel envelope depth',.3),small('diameter','Outside pipe diameter',.1)],[length('stock','Usable pipe stock length',5),extra(0),{...price('gravelPrice','Gravel price per volume unit'),priceBasis:'bulkVolume'},price('pipePrice','Price per pipe length')]],
    model:v=>{const d=value(v,'diameter'),w=value(v,'width'),h=value(v,'depth'),l=value(v,'length');if(d>Math.min(w,h))throw new InputError('diameter','Pipe outside diameter must fit inside the gravel envelope.');const netVolume=l*(w*h-Math.PI*d*d/4),vol=adjusted(netVolume,v);return {metrics:[metric('Pipe displacement',l*Math.PI*d*d/4,'bulkVolume'),metric('Gravel order volume',vol,'bulkVolume')],purchases:[{...pack('Drain gravel',vol,'volume',1,'bulkVolume','gravelPrice'),quantityDimension:'bulkVolume'},pack('Drain pipe',packageCount(l,value(v,'stock')),'piece',value(v,'stock'),'length','pipePrice',String(d))]};},expected:[1.2-Math.PI*.025,2]
  }),
  'concrete-steps':define({
    name:'Solid concrete steps',material:'Concrete for solid steps',category:'construction',icon:'concrete',related:['concrete','brick','gravel'],terms:'concrete steps calculator concrete stairs volume solid poured steps bags',
    tagline:'Stepped solid volume & bags',intro:'Estimate concrete volume and whole premix bags for solid rectangular stepped blocks using dimensions from an approved stair design.',
    formula:'For n identical rises and tread depths, solid volume = width × tread depth × rise height × n × (n + 1) / 2. Add allowance and divide by mixed bag yield.',
    example:'Three solid steps, 1 m wide, 0.3 m tread depth and 0.15 m rise each need 0.27 m³. At a 15 L yield and no allowance, buy 18 bags.',
    heading:'How much concrete for four solid steps?',us:'Four solid steps 3 ft wide with 12 in treads and 6 in rises have a geometric volume of 15 ft³. At 0.6 ft³ mixed yield, buy 25 bags before reserve.',
    limit:'Solid stepped block only, no voids, landings or sloping waist slab. Use supplied design dimensions; no stair sizing, accessibility, code, structural strength or reinforcement advice.',
    q:'Does this cover a suspended stair flight?',a:'No. Suspended stairs, hollow steps, or separate landings need a different geometry and approved engineering details.',
    source:{label:'Concrete solid stair volume reference',url:'https://materialtotals.com/concrete-stairs-calculator/'},
    fields:[[length('width','Specified stair width',1),small('tread','Specified tread depth',.3),small('rise','Specified rise height',.15),integer('count','Number of full solid steps',3,1,1000)],[qty('pack','Label mixed yield per bag',.015,'yieldVolume',.0001,10),extra(0),price('price','Price per bag')]],
    model:v=>{const n=value(v,'count'),vol=value(v,'width')*value(v,'tread')*value(v,'rise')*n*(n+1)/2,r=adjusted(vol,v);return order('Concrete for solid steps',r,value(v,'pack'),'yieldVolume','bag',[metric('Solid stepped volume',vol,'bulkVolume'),metric('Order volume',r,'bulkVolume')]);},expected:[18]
  }),
  caulk:define({
    name:'Caulk & sealant',material:'Sealant cartridges',category:'decorating',icon:'paint',related:['paint','tile','wallpaper'],terms:'caulk calculator sealant calculator tubes joint volume cartridges coverage',
    tagline:'Joint volume & full cartridges',intro:'Estimate caulk or sealant cartridges for specified rectangular or triangular joint cross-sections using actual bead dimensions and labelled cartridge volume.',
    formula:'Volume = joint length × specified bead width × specified bead depth × shape factor (1 rectangle, 0.5 triangle). Multiply by count and allowance, divide by cartridge volume and round up.',
    example:'A 10 m rectangular bead 10 mm wide and 5 mm deep needs 0.5 L. At 300 mL per cartridge and no reserve, buy 2 cartridges.',
    heading:'How much sealant for a 20 ft joint?',us:'A rectangular bead 0.25 in wide and 0.25 in deep over 20 ft has 15 in³ volume. Compare that with the actual cartridge volume; a 10 US fl oz cartridge contains about 18.05 in³.',
    limit:'Use dimensions specified by the selected sealant manufacturer. Not a joint design, product suitability, firestop, movement or backer-rod specification. Real bead profiles and nozzle losses vary.',
    q:'Should I use the whole gap depth?',a:'No. Use only the specified sealant bead depth, not the depth of any backing material or empty cavity.',
    source:{label:'Tremco sealant calculator',url:'https://www.tremcosealants.com/resources/tools-calculators/sealant-calculator'},
    fields:[[length('length','Length of one joint',10),small('width','Specified bead width',.01),small('depth','Specified bead depth',.005),count('Identical joints'),{id:'mode',label:'Specified bead cross-section',dimension:'number',min:0,max:1,initial:0,integer:true,options:['Rectangle','Triangle']}],[qty('pack','Label cartridge volume',.0003,'yieldVolume',.00001,1),extra(0),price('price','Price per cartridge')]],
    model:v=>{const vol=value(v,'length')*value(v,'width')*value(v,'depth')*value(v,'count')*(value(v,'mode')===1?.5:1),r=adjusted(vol,v);return order('Sealant cartridges',r,value(v,'pack'),'yieldVolume','cartridge',[metric('Sealant volume',r*1000,'volume'),metric('Volume before allowance',vol*1000,'volume')]);},expected:[2]
  }),
  'gravel-driveway':define({
    name:'Gravel driveway',material:'Driveway gravel layers',category:'garden',icon:'gravel',related:['gravel','pavers','concrete'],terms:'gravel driveway calculator driveway stone cost base surface gravel tonnage',
    tagline:'Two layers, separate weight & price',intro:'Estimate separate aggregate base and surface gravel weights for a measured driveway using supplier densities and specified thicknesses.',
    formula:'Each layer weight = net driveway area × specified layer depth × supplier bulk density × (1 + ordering allowance / 100). Calculate the two materials separately.',
    example:'For 12 m², a specified 100 mm base at 1,600 kg/m³ and a 30 mm surface at 1,500 kg/m³ need 1,920 kg and 540 kg before reserve.',
    heading:'How much gravel for a 10 × 30 ft driveway?',us:'If the supplied design specifies a 4 in base and 1 in surface, the geometric volumes are 100 ft³ and 25 ft³. Enter each actual supplier density to calculate weight.',
    limit:'Not a driveway specification. Obtain depths, aggregate grades and ordering adjustments from the supplier or approved design; no load, drainage or compaction design.',
    q:'Can I combine base and top gravel into one order?',a:'Only if your specification and supplier explicitly use the same material. Normally keep the two quantities and prices separate.',
    source:{label:'Driveway gravel quantity reference',url:'https://hellogravel.com/calculators/projects/gravel-driveway/'},
    fields:[rectangle(),[small('depth','Specified base layer depth',.1),qty('density','Base supplier bulk density',1600,'density',1,10000),small('topDepth','Specified surface layer depth',.03),qty('topDensity','Surface supplier bulk density',1500,'density',1,10000),extra(0),{...price('basePrice','Base price per weight unit'),priceBasis:'bulkMass'},{...price('topPrice','Surface price per weight unit'),priceBasis:'bulkMass'}]],
    model:v=>{const a=net(v),base=adjusted(a*value(v,'depth')*value(v,'density'),v),top=adjusted(a*value(v,'topDepth')*value(v,'topDensity'),v);return {metrics:[metric('Base order weight',base,'bulkMass'),metric('Surface order weight',top,'bulkMass')],purchases:[{...pack('Driveway base aggregate',base,'weight',1,'bulkMass','basePrice'),quantityDimension:'bulkMass'},{...pack('Driveway surface gravel',top,'weight',1,'bulkMass','topPrice'),quantityDimension:'bulkMass'}]};},expected:[1920,540]
  }),
  'rebar-quantity':define({
    name:'Rebar quantity & weight',material:'Specified reinforcing bars',category:'construction',icon:'brick',related:['concrete','brick','gravel'],terms:'rebar calculator rebar weight calculator reinforcing bar stock length cut length material quantity',
    tagline:'Specified cut list & stock bars',intro:'Estimate full stock reinforcing bars and order weight for identical cut lengths from an approved bar schedule and supplier weight per stock bar.',
    formula:'Pieces per stock bar = floor(usable stock length / specified cut length). Order bars = round up(cut count with reserve / pieces per bar). Weight = full bars × supplier weight per bar.',
    example:'For 20 identical 2 m cuts, 6 m usable bars yield 3 cuts each. Order 7 bars; at 9 kg per stock bar the total order is 63 kg.',
    heading:'How many stock bars for 30 identical 5 ft cuts?',us:'With 20 ft usable stock length, each bar gives four 5 ft cuts. Buy 8 stock bars before reserve. Use the actual supplier weight per stock bar.',
    limit:'Quantity takeoff only from an approved bar schedule. Usable lengths must already allow for cutting losses. No bar size, spacing, lap, bend, reinforcement, anchorage or structural design advice.',
    q:'Can I combine different cut lengths?',a:'This estimate covers one identical cut length group at a time. Mixed cut lengths need a separate approved cutting plan.',
    source:{label:'Rebar weight calculation reference',url:'https://miragemetrics.com/tools/rebar-weight-calculator'},
    fields:[[integer('count','Identical cuts from approved schedule',20,1,1000000),length('length','Specified cut length',2)],[length('stock','Usable stock bar length',6),qty('mass','Supplier weight per stock bar',9,'bagMass'),extra(0),price('price','Price per full bar')]],
    model:v=>{const cuts=packageCount(adjusted(value(v,'count'),v),1),per=fullDrops(value(v,'stock'),value(v,'length'));if(per<1)throw new InputError('stock','Usable stock bar must yield at least one full cut.');const bars=packageCount(cuts,per);return {metrics:[metric('Cuts with reserve',cuts,'number'),metric('Cuts per stock bar',per,'number'),metric('Full order weight',bars*value(v,'mass'),'bulkMass')],purchases:[pack('Specified reinforcing bars',bars,'piece',value(v,'stock'),'length','price',String(v.mass))]};},expected:[7]
  }),
  'square-footage':define({
    name:'Square footage',material:'Surface covering',category:'measurement',icon:'flooring',related:['flooring','tile','paint'],terms:'square footage calculator square feet square meters room area circle triangle square foot material coverage',
    tagline:'Rectangle, triangle & circle area',intro:'Calculate square footage and square metres for measured rectangular, triangular or circular surfaces. Subtract exclusions and estimate covering packs from actual coverage.',
    formula:'Rectangle = length × width. Triangle = base × perpendicular height / 2. Circle = π × diameter² / 4. Subtract exclusions per shape and multiply by count. For purchasing, add allowance and divide by pack coverage.',
    example:'A 4 × 3 m rectangle measures 12 m². Add 10% for ordering and divide by 2 m² per pack: buy 7 packs.',
    heading:'How many square feet are in a 12 × 15 ft room?',us:'A 12 × 15 ft rectangular room measures 180 ft². With 10% reserve, order for 198 ft². At 20 ft² coverage per pack, buy 10 packs.',
    limit:'Area only, not a cut optimizer. Divide irregular surfaces into non-overlapping shapes and calculate each separately. Enter actual coverage; ordering reserve does not change measured area.',
    q:'Is square footage the same as linear footage?',a:'No. Square footage is area; linear footage measures distance. A width is needed to convert a length into rectangular area.',
    source:{label:'Home Depot square footage measurement guide',url:'https://www.homedepot.com/content/c/ah/how-to-calculate-square-footage/9ba683603be9fa5395fab90647548f6'},
    fields:[shapeFields(),[area('pack','Actual coverage per purchase unit',2),extra(),price()]],
    model:v=>{const a=shapedArea(v),r=adjusted(a,v);return order('Surface covering',r,value(v,'pack'),'area','pack',[metric('Measured square feet',a/.09290304,'number','ft²'),metric('Measured square metres',a,'number','m²'),metric('Order area with allowance',r,'area')]);},expected:[7]
  }),
  'cubic-yard':define({
    name:'Cubic yard',material:'Bulk fill material',category:'measurement',icon:'gravel',related:['concrete','gravel','mulch'],terms:'cubic yard calculator cubic yards cubic feet volume cubic metres fill bulk depth circle rectangle triangular prism',
    tagline:'Bulk volume in yd³, ft³ & m³',intro:'Calculate cubic yards for rectangular, triangular or circular level layers from measured footprint and specified uniform depth. Estimate loose bulk volume and price.',
    formula:'Find net shape area and multiply by depth and count, then add ordering allowance. Divide cubic feet by 27 to obtain cubic yards.',
    example:'A 4 × 3 m area with a specified uniform 100 mm layer requires 1.2 m³, approximately 1.57 yd³, before reserve.',
    heading:'How many cubic yards for 120 square feet at 3 inches?',us:'A 12 × 10 ft surface at 3 in uniform depth needs 30 ft³, or 1.11 yd³, before any supplier ordering allowance.',
    limit:'Uniform-depth prism or cylinder only; use average depth only if appropriate to the measured geometry. This is not a density, compaction, truck loading or excavation safety calculator.',
    q:'Can cubic yards be converted to tons?',a:'Only with the actual material bulk density. Volume alone does not determine weight.',
    source:{label:'Home Depot bulk material volume guidance',url:'https://www.homedepot.com/c/ah/how-to-mulch-your-yard/9ba683603be9fa5395fab90328394da'},
    fields:[shapeFields().concat(small('depth','Specified uniform depth',.1)),[extra(0),{...price('price','Price per volume unit'),priceBasis:'bulkVolume'}]],
    model:v=>{const a=shapedArea(v),vol=adjusted(a*value(v,'depth'),v);return {metrics:[metric('Measured area',a,'area'),metric('Cubic yards',vol/.9144**3,'number','yd³'),metric('Cubic feet',vol/.3048**3,'number','ft³'),metric('Cubic metres',vol,'number','m³')],purchases:[{...pack('Bulk fill material',vol,'volume',1,'bulkVolume'),quantityDimension:'bulkVolume'}]};},expected:[1.2]
  }),
  'board-foot':define({
    name:'Board foot',material:'Lumber volume',category:'carpentry',icon:'flooring',related:['flooring','insulation','concrete'],terms:'board foot calculator board feet lumber bf timber volume hardwood price per board foot',
    tagline:'Board feet & volume pricing',intro:'Calculate board feet of rectangular lumber using the dimensions used by your supplier for billing, count and reserve. Estimate cost per volume unit.',
    formula:'Board feet = thickness in inches × width in inches × length in feet × count / 12. Add optional purchasing allowance. One board foot equals 144 cubic inches.',
    example:'Ten boards measuring 2 m × 150 mm × 25 mm equal 0.075 m³, or approximately 31.78 board feet, before reserve.',
    heading:'How many board feet in a 2 × 6 × 12 ft board?',us:'Using billed dimensions of 2 in × 6 in × 12 ft, one board equals 12 board feet. At 5 dollars per board foot the price is 60 dollars before taxes.',
    limit:'Use the billed dimensions and rounding rules agreed with the lumber supplier; nominal and actual dimensions can differ. This is sawn rectangular lumber volume, not log scaling, weight or structural design.',
    q:'Do nominal dimensions determine the invoice?',a:'Not necessarily. Ask the supplier whether it uses nominal, rough or surfaced dimensions and any minimum or rounding rules.',
    source:{label:'Penn State Extension board foot formula',url:'https://extension.psu.edu/valuing-standing-timber'},
    fields:[[length('length','Billed board length',2),small('width','Billed board width',.15),small('thickness','Billed board thickness',.025),count('Identical boards',10)],[extra(0),{...price('price','Price per lumber volume unit'),priceBasis:'boardFoot'}]],
    model:v=>{const a=value(v,'length')*value(v,'width')*value(v,'thickness')*value(v,'count'),r=adjusted(a,v);return {metrics:[metric('Measured board feet',a/(.3048**2*.0254),'number','board ft'),metric('Order board feet with allowance',r/(.3048**2*.0254),'number','board ft'),metric('Order cubic metres',r,'number','m³')],purchases:[{...pack('Lumber volume',r,'volume',1,'boardFoot'),quantityDimension:'boardFoot'}]};},expected:[.075]
  }),
  sand:define({
    name:'Sand',material:'Sand',category:'construction',icon:'gravel',related:['gravel','pavers','concrete'],terms:'sand calculator estimator bedding fill sandbox cubic yards tonnes bags',
    tagline:'Volume, weight & bags',intro:'Calculate sand for a measured layer, with supplier bulk density, bag weight and allowance. Compare full-bag cost before ordering bedding or fill sand.',
    formula:'Volume = net area × specified depth × (1 + allowance / 100). Weight = volume × supplier bulk density. Bags = round up weight / bag weight.',
    example:'A 4 × 3 m area at 50 mm depth needs 0.6 m³ before allowance. At 1,600 kg/m³, 0% extra and 25 kg bags, order 39 bags (960 kg needed).',
    heading:'How many sand bags for a 10 × 12 ft area?',us:'At 2 in depth, 120 ft² needs 20 ft³. With an illustrative density of 100 lb/ft³, that is 2,000 lb or 40 bags of 50 lb before allowance.',
    limit:'Use a supplier density for the grade and moisture condition. Enter the required loose or compacted ordering allowance from your specification; no universal compaction factor or base-depth advice.',
    q:'Is jointing sand the same as bedding sand?',a:'No. This estimates a layer beneath the paving or other fill. Jointing sand is bought using its own coverage chart; use the polymeric sand calculator for that purchase.',
    source:{label:'QUIKRETE material calculators',url:quikrete},
    fields:[rectangle().concat(small('depth','Specified layer depth',.05)),[qty('density','Supplier bulk density',1600,'density',1,10000),qty('pack','Bag weight',25,'bagMass'),extra(0),price('price','Price per bag')]],
    model:v=>{const a=net(v),vol=adjusted(a*value(v,'depth'),v),mass=vol*value(v,'density');return order('Sand',mass,value(v,'pack'),'bagMass','bag',[metric('Sand volume',vol,'bulkVolume'),metric('Sand weight',mass,'bulkMass')]);},expected:[39]
  }),
  decking:define({
    name:'Deck board',material:'Decking boards',category:'carpentry',icon:'flooring',related:['flooring','pavers','concrete'],terms:'deck board estimator decking material calculator composite boards gap',
    tagline:'Board rows & full lengths',intro:'Estimate straight decking board rows and stock lengths for a rectangular deck with a specified gap and board orientation.',
    formula:'Rows = round up (deck width + gap) / (board width + gap). Sections per row = round up deck length / stock length. Order rows × sections with allowance, rounded up.',
    example:'A 4 × 3 m deck with 140 mm boards and 5 mm gaps takes 21 rows. With 4 m stock lengths and 10% spare boards, buy 24 boards.',
    heading:'How many deck boards for a 12 × 10 ft deck?',us:'With boards running 12 ft, 5.5 in faces and 0.25 in gaps, the 120 in width takes ceil(120.25 / 5.75) = 21 rows. One 12 ft board per row and 10% spare gives 24 boards.',
    limit:'Straight parallel rows only, with no reuse of cutoffs between rows. Check edge trims, actual gaps, joints and supported board lengths on the approved layout. No joist span, fastener or structural design.',
    q:'Can I rotate the direction of the boards?',a:'Yes. Swap length and width. Length is the direction along the boards, while width crosses the rows.',
    source:{label:'Trex deck material planning',url:'https://www.trex.com/build-your-deck/planyourdeck/deck-cost-landing/productcalculator'},
    fields:[[length('length','Run along boards',4),width('width','Width across rows',3)],[small('face','Actual board face width',.14),small('gap','Specified side gap',.005,0,.1),length('stock','Stock board length',4),extra(),price('price','Price per board')]],
    model:v=>{const rows=packageCount(value(v,'width')+value(v,'gap'),value(v,'face')+value(v,'gap')),pieces=packageCount(value(v,'length'),value(v,'stock')),total=packageCount(adjusted(rows*pieces,v),1);return {metrics:[metric('Board rows',rows,'number'),metric('Stock lengths per row',pieces,'number'),metric('Boards with allowance',total,'number')],purchases:[pack('Decking boards',total,'board',value(v,'stock'),'length','price',String(value(v,'face')))]};},expected:[24]
  }),
  drywall:define({
    name:'Drywall & plasterboard',material:'Drywall sheets',category:'construction',icon:'insulation',related:['paint','insulation','tile'],terms:'drywall calculator plasterboard calculator gypsum board sheetrock sheets',
    tagline:'Sheets, layers & cost',intro:'Estimate drywall or plasterboard sheets from measured wall or ceiling area, openings, board dimensions and number of specified layers.',
    formula:'Required area = net area × layers × (1 + waste / 100). Sheets = round up required area / sheet face area.',
    example:'Two 4 × 3 m sections with 2 m² excluded per section leave 20 m². One layer plus 10% needs 22 m². With 2.4 × 1.2 m sheets, buy 8 sheets.',
    heading:'How many 4 × 8 ft drywall sheets for 320 sq ft?',us:'320 ft² with 10% extra is 352 ft². At 32 ft² per sheet, buy 11 sheets for one layer. Double the area first if two layers are specified.',
    limit:'This is an area takeoff, not a cut optimizer. Check sheet orientation, offcuts, seams, framing and the required fire, moisture or acoustic assembly separately.',
    q:'Are plasterboard and drywall the same calculation?',a:'Both are counted from actual sheet area. Enter the dimensions, board type and layers specified for the job; names and available sizes vary by market.',
    source:{label:'USG wallboard estimator',url:'https://assemblies-tools.usg.com/content/usgcom/en/resource-center/tools/sheetrockestimator.html'},
    fields:[rectangle().concat(integer('layers','Specified layers',1,1,10)),[length('sheetLength','Sheet length',2.4),width('sheetWidth','Sheet width',1.2),extra(),price('price','Price per sheet')]],
    model:v=>{const a=net(v)*value(v,'layers'),r=adjusted(a,v),size=value(v,'sheetLength')*value(v,'sheetWidth');return order('Drywall sheets',r,size,'area','sheet',[metric('Net area across layers',a,'area'),metric('Board area with allowance',r,'area')],[value(v,'sheetLength'),value(v,'sheetWidth')].join('/'));},expected:[5]
  }),
  grout:define({
    name:'Tile grout',material:'Tile grout',category:'flooring',icon:'tile',related:['tile','flooring','pavers'],terms:'grout calculator tile joint coverage grout bags mapei laticrete',
    tagline:'Coverage chart & bags',intro:'Estimate tile grout bags using the manufacturer coverage chart for your actual tile size, joint width and depth, with adjustable allowance.',
    formula:'Required area = net tile area × (1 + allowance / 100). Bags = round up required area / stated coverage per bag.',
    example:'A 12 m² surface at 4 m² per bag and 10% extra needs 13.2 m² of coverage: 4 bags.',
    heading:'How much grout for 100 sq ft of tiles?',us:'At a product-chart coverage of 30 ft² per bag for the chosen tile and joints, 100 ft² plus 10% is 110 ft². Buy 4 bags.',
    limit:'Coverage varies with tile size, depth, width and product. Look up the exact chart rather than assuming a universal grout density, compatible joint size or mix ratio.',
    q:'Why does tile size matter?',a:'Smaller tiles usually produce more joint length for a given area. Use the chart row matching actual tile dimensions and joint geometry.',
    source:{label:'CUSTOM grout product and coverage resources',url:'https://www.custombuildingproducts.com/products/polyblendplus-sanded-grout-2'},
    fields:[rectangle(),[area('pack','Chart coverage per full bag',4),extra(),price('price','Price per grout bag')]],model:coverage('Tile grout','bag'),expected:[4]
  }),
  mortar:define({
    name:'Masonry mortar',material:'Masonry mortar',category:'construction',icon:'brick',related:['brick','concrete','pavers'],terms:'mortar calculator brick mortar bags blockwork masonry coverage',
    tagline:'Bricks or blocks per bag',intro:'Estimate premixed masonry mortar bags from your brick or block count and the supplier yield for the specified units and joints.',
    formula:'Equivalent units = units to lay × (1 + allowance / 100). Bags = round up equivalent units / supplier units per bag.',
    example:'For 300 bricks, a labelled yield of 35 bricks per bag and 10% extra, 330 / 35 rounds up to 10 bags.',
    heading:'How many mortar bags for 500 bricks?',us:'If the chosen mortar covers 40 bricks per bag for your unit and joint specification, 500 × 1.10 / 40 rounds up to 14 bags.',
    limit:'Use the manufacturer yield for the masonry unit, joint thickness and actual bed coverage. This does not select mortar class, mixing proportions, bond strength or reinforcement.',
    q:'Can I calculate mortar for hollow blocks?',a:'Yes, if the supplier publishes yield for the same block size and specified bedding pattern. Do not reuse a full-bed brick yield for face-shell bedding.',
    source:{label:'QUIKRETE mortar mix',url:'https://www.quikrete.com/dealers/products/mortarmix.asp'},
    fields:[[integer('count','Bricks or blocks to lay',300,1,1000000)],[qty('pack','Supplier units laid per bag',35,'number',.01,100000),extra(),price('price','Price per mortar bag')]],
    model:v=>{const r=adjusted(value(v,'count'),v);return order('Masonry mortar',r,value(v,'pack'),'number','bag',[metric('Units to lay',value(v,'count'),'number'),metric('Equivalent units with allowance',r,'number')]);},expected:[10]
  }),
  'retaining-wall-blocks':define({
    name:'Retaining wall block',material:'Retaining wall blocks',category:'garden',icon:'brick',related:['brick','pavers','gravel'],terms:'retaining wall blocks calculator wall block estimator caps courses',
    tagline:'Rows, courses & caps',intro:'Count blocks and optional cap units for a straight rectangular retaining wall using the supplied horizontal module and course height.',
    formula:'Blocks per course = round up length / horizontal module. Courses = round up height / course height. Multiply and add allowance. Optional caps use their own module length.',
    example:'A 4 m wall with 0.4 m horizontal modules and five specified 0.2 m courses takes 50 blocks. At 10% extra, buy 55 blocks.',
    heading:'How many blocks for a 20 ft by 2 ft wall?',us:'With a 12 in installed horizontal module and 6 in courses, 20 blocks per course × 4 courses gives 80. Add 10% and order 88.',
    limit:'Quantity takeoff only for dimensions already specified, not a retaining-wall design. Never use it to choose height, foundation, reinforcement, drainage, buried courses or stability.',
    q:'Should I include the buried course?',a:'Enter the full number-equivalent height from the approved design, including specified buried courses. Caps are counted separately.',
    source:{label:'Home Depot project calculators',url:supplier},
    fields:[[length('length','Full wall length',4),length('height','Specified height including buried courses',1)],[small('face','Installed horizontal block module',.4),small('course','Installed course height',.2),extra(),price('price','Price per block'),{...small('cap','Installed cap length',.4),optional:true,initial:undefined},price('capPrice','Price per cap')]],
    model:v=>{const row=packageCount(value(v,'length'),value(v,'face')),courses=packageCount(value(v,'height'),value(v,'course')),blocks=packageCount(adjusted(row*courses,v),1);const purchases=[pack('Retaining wall blocks',blocks,'block',1,'number','price',[v.face,v.course].join('/'))];if(v.cap!==undefined)purchases.push(pack('Wall caps',packageCount(adjusted(packageCount(value(v,'length'),v.cap),v),1),'cap',v.cap,'length','capPrice'));else if(v.capPrice!==undefined)throw new InputError('cap','Enter cap length to include caps.');return {metrics:[metric('Blocks per course',row,'number'),metric('Courses',courses,'number'),metric('Blocks with allowance',blocks,'number')],purchases};},expected:[55]
  }),
  shingles:define({
    name:'Roof shingle',material:'Roof shingles',category:'roofing',icon:'tile',related:['tile','insulation','concrete'],terms:'roof shingles calculator shingle square estimator roofing squares bundles asphalt roof',
    tagline:'Roof squares & bundles',intro:'Estimate shingle bundles from actual roof-plane area, allowance and the effective coverage printed on the selected bundle.',
    formula:'Adjusted roof area = measured sloped area × (1 + waste / 100). Divide by actual coverage per bundle and round up. One US roofing square = 100 ft².',
    example:'A measured 100 m² sloping roof plus 10% needs 110 m². At 3 m² per bundle, order 37 bundles.',
    heading:'How many bundles for 2,000 sq ft of roofing?',us:'With 10% allowance, 2,000 ft² becomes 2,200 ft² or 22 roofing squares. At a hypothetical 33 ft² per bundle, buy 67 bundles. Check the actual printed coverage.',
    limit:'Use a ground-based plan or professional measurement, not a roof climb. Enter sloped area rather than floor footprint. Starter, ridge, valley, flashing and underlayment are separate. No slope or installation recommendation.',
    q:'Is a roofing square the same as a bundle?',a:'No. A square is 100 ft² of roof area. Bundle coverage depends on the exact product.',
    source:{label:'GAF roof area and squares',url:roof},
    fields:[[area('area','Total measured sloped roof area',100)],[area('pack','Effective coverage per bundle',3),extra(),price('price','Price per bundle')]],
    model:v=>{const a=value(v,'area'),r=adjusted(a,v);return order('Roof shingles',r,value(v,'pack'),'area','bundle',[metric('Roof area with allowance',r,'area'),metric('US roofing squares',r/9.290304,'number','squares')]);},expected:[37]
  }),
  'metal-roof':define({
    name:'Metal roof panel',material:'Metal roof panels',category:'roofing',icon:'tile',related:['tile','insulation','flooring'],terms:'metal roof calculator metal roof material calculator tin roof panels sheets',
    tagline:'Effective widths & panels',intro:'Estimate full-length metal roof panels for identical rectangular roof planes using effective installed panel width and the specified slope length.',
    formula:'Panels per plane = round up plane width / effective installed panel width. Multiply by identical planes and add allowance. Full-length stock must cover the specified slope run.',
    example:'A 6 m wide plane with 1 m effective panels needs 6 panels. Two identical planes and 0% extra need 12 panels of the specified slope length.',
    heading:'How many metal roof panels for a 24 ft wide plane?',us:'With effective coverage of 3 ft per panel, each 24 ft wide plane needs 8 full-length panels. Two identical planes need 16 before allowance.',
    limit:'For an approved full-length panel layout only. Enter effective coverage after side overlap and the supplier-specified cut length including overhang. No end-lap, roof access, fastener, structural or flashing guidance.',
    q:'Should I use overall or effective width?',a:'Use installed coverage after the side overlap, not total sheet width. Ask the supplier for the correct cut length.',
    source:{label:'Home Depot project planning',url:supplier},
    fields:[[length('width','Plane width across panels',6),length('length','Specified slope run including overhang',4),count('Identical roof planes',2)],[width('face','Effective panel coverage width',1),length('stock','Supplier cut length',4),extra(0),price('price','Price per panel')]],
    model:v=>{if(value(v,'stock')<value(v,'length'))throw new InputError('stock','This estimator needs full-length panels that cover the specified run.');const per=packageCount(value(v,'width'),value(v,'face')),total=packageCount(adjusted(per*value(v,'count'),v),1);return {metrics:[metric('Panels per plane',per,'number'),metric('Panels with allowance',total,'number'),metric('Specified panel length',value(v,'stock'),'length')],purchases:[pack('Metal roof panels',total,'panel',value(v,'stock'),'length','price',String(v.face))]};},expected:[12]
  }),
  carpet:define({
    name:'Carpet roll',material:'Carpet rolls',category:'flooring',icon:'flooring',related:['flooring','tile','wallpaper'],terms:'carpet calculator carpet estimate calculator roll carpet seam cost',
    tagline:'Strip layout & stock rolls',intro:'Estimate rectangular carpet strips and full stock rolls using roll width, cut direction, usable roll length and trimming allowance.',
    formula:'Strips per room = round up width / roll width. Cut length = room length + trim. Strips per roll = floor usable roll length / cut length. Order full rolls for all strips plus spare strips.',
    example:'A 5 × 4 m room with a 3 m roll width needs two strips. With 0.1 m trim, each cut is 5.1 m. A 15 m stock roll gives two full strips, so one roll with 0% spare.',
    heading:'How much carpet for a 12 × 15 ft room?',us:'With strips running 15 ft, a 12 ft roll width covers the room in one strip. Add 0.5 ft trim and a 30 ft usable stock roll yields one complete 15.5 ft strip.',
    limit:'Full-width strips in one orientation, no reuse of side offcuts or joining short remnants. Check pattern repeat, seam placement, stair carpet, actual usable roll length and installer cut plan.',
    q:'What if my supplier sells cut lengths instead of full rolls?',a:'Use the displayed strip count and cut length to request a quote. The price field here is for a full stock roll, not a price per square foot.',
    source:{label:'Lowe’s carpet measurement calculators',url:lowes},
    fields:[[length('length','Room length along strips',5),width('width','Room width across strips',4),count('Identical rooms')],[width('face','Usable roll width',3),length('stock','Usable stock roll length',15),n('trim','Combined trim per strip','length',.1,0,10),extra(0),price('price','Price per full roll')]],
    model:v=>{const rows=packageCount(value(v,'width'),value(v,'face')),cut=value(v,'length')+value(v,'trim'),yieldCount=fullDrops(value(v,'stock'),cut);if(!yieldCount)throw new InputError('stock','Stock roll must yield at least one full strip.');const strips=packageCount(adjusted(rows*value(v,'count'),v),1);return {metrics:[metric('Full strips needed',strips,'number'),metric('Cut length per strip',cut,'length'),metric('Strips per roll',yieldCount,'number')],purchases:[pack('Carpet rolls',packageCount(strips,yieldCount),'roll',value(v,'stock'),'length','price',String(v.face))]};},expected:[1]
  }),
  fence:define({
    name:'Fence panel & post',material:'Fence panels and posts',category:'garden',icon:'pavers',related:['pavers','gravel','brick'],terms:'fence calculator fence material estimator fence panel post gate fence cost',
    tagline:'Straight runs & posts',intro:'Estimate fence panels and posts for one straight run, or two straight runs separated by a single specified gate opening.',
    formula:'Panels per run = round up run length / specified installed panel module. Each independent run needs panels + 1 posts. Two runs around a gate are counted separately; gate posts are included.',
    example:'A 10 m run at a 2 m specified module needs 5 panels and 6 posts. With a 4 m second run, buy another 2 panels and 3 posts before spare material.',
    heading:'How many fence posts for a 40 ft run?',us:'At a specified 8 ft installed panel module, a straight 40 ft run uses 5 panels and 6 posts. A second 16 ft run around a gate uses 2 panels and 3 posts.',
    limit:'Module includes post geometry per the approved system. For two runs, exclude gate opening from both measured lengths. No closed-loop, corner-sharing, post embedment, wind-load, footing or code design.',
    q:'Does the count include a gate?',a:'The two-run option includes the two posts bounding the gate, but excludes the gate leaf and hardware. Confirm the gate-specific post type.',
    source:{label:'Lowe’s project planning resources',url:lowes},
    fields:[[length('length','First uninterrupted run',10),n('second','Second run across gate (0 if none)','length',0,0,1000)],[length('face','Specified installed panel module',2),extra(0),price('price','Price per panel'),price('postPrice','Price per post')]],
    model:v=>{const a=packageCount(value(v,'length'),value(v,'face')),b=value(v,'second')>0?packageCount(value(v,'second'),value(v,'face')):0,posts=a+1+(b?b+1:0),panels=a+b;return {metrics:[metric('Layout panels',panels,'number'),metric('Layout posts',posts,'number')],purchases:[pack('Fence panels',packageCount(adjusted(panels,v),1),'panel',value(v,'face'),'length'),pack('Fence posts',packageCount(adjusted(posts,v),1),'post',1,'number','postPrice')]};},expected:[5,6]
  }),
  baseboard:define({
    name:'Baseboard & skirting',material:'Baseboards',category:'carpentry',icon:'flooring',related:['flooring','paint','wallpaper'],terms:'baseboard calculator skirting board linear feet trim moulding molding',
    tagline:'Perimeter & stock lengths',intro:'Estimate baseboard or skirting material for rectangular rooms, subtract door openings and calculate whole stock lengths and material cost.',
    formula:'Net run = (2 × (length + width) − total door width) × identical rooms. Stock pieces = round up adjusted run / stock length.',
    example:'A 5 × 4 m room with 1 m of doors has 17 m of trim. With 10% extra and 2.4 m stock lengths, order 8 pieces.',
    heading:'How much baseboard for a 12 × 15 ft room?',us:'Perimeter is 54 ft. Excluding 3 ft of doorway leaves 51 ft. Add 10% and divide by 8 ft stock lengths: buy 8 pieces.',
    limit:'Linear-length estimate, not a per-wall cut plan. Corners, mitres, scarf joints and unusable offcuts may increase the order. Include all openings per identical room.',
    q:'Can I use this for crown moulding?',a:'The linear calculation is similar, but crown moulding usually continues above doors. Only subtract actual omitted lengths.',
    source:{label:'Home Depot project planning',url:supplier},
    fields:[[length('length','Room length',5),width('width','Room width',4),n('openings','Total door and excluded length per room','length',1,0,4000),count('Identical rooms')],[length('stock','Stock trim length',2.4),extra(),price('price','Price per stock piece')]],
    model:v=>{const p=2*(value(v,'length')+value(v,'width'))-value(v,'openings');if(p<=0)throw new InputError('openings','Excluded length must be less than room perimeter.');const r=adjusted(p*value(v,'count'),v);return order('Baseboard',r,value(v,'stock'),'length','piece',[metric('Net trim length',p*value(v,'count'),'length'),metric('Length with allowance',r,'length')]);},expected:[8]
  }),
  'exterior-paint':define({
    name:'Exterior paint',material:'Exterior paint',category:'decorating',icon:'paint',related:['paint','wallpaper','insulation'],terms:'exterior paint calculator exterior house paint gable walls coverage cost',
    tagline:'Wall elevations, gables & cans',intro:'Estimate exterior paint from measured rectangular elevations, triangular gables and openings, with specified coats, coverage and can size.',
    formula:'Net area = total rectangular elevations + total triangle base × height / 2 − openings. Paint = area × coats / coverage × allowance; buy full cans.',
    example:'A 40 m² wall area and two gables each 4 m wide by 2 m high add 8 m². Subtract 8 m² of openings. Two coats at 10 m²/L and 10% extra need 8.8 L, or two 5 L cans.',
    heading:'How much exterior paint for 1,000 sq ft of wall?',us:'For 1,000 net ft², two coats at an illustrative 350 ft² per US gallon need 5.71 gallons. With 10% extra, order 7 one-gallon cans.',
    limit:'Measure safely from drawings or ground-based data. Enter label coverage for the actual substrate and product. Primer, trim, soffits and different products should be estimated separately.',
    q:'How do I include several different walls?',a:'Add the rectangle areas first and enter their total. Enter identical gables separately; for non-identical triangles, add their measured areas to the rectangle total.',
    source:{label:'Home Depot paint and project calculators',url:supplier},
    fields:[[area('area','Total measured rectangular wall area',40),n('base','Gable base width','length',4,0,1000),n('height','Gable height','length',2,0,1000),integer('count','Identical gables',2,0,1000),area('deduction','Total window and door area',8,0)],[integer('coats','Number of coats',2,1,20),qty('coverage','Label coverage per coat',10,'coverage',.01,1000),qty('pack','Can volume',5,'volume',.01,1000),extra(),price('price','Price per can')]],
    model:v=>{const a=value(v,'area')+value(v,'base')*value(v,'height')*value(v,'count')/2-value(v,'deduction');if(a<=0)throw new InputError('deduction','Openings must be smaller than measured elevation area.');const r=adjusted(a*value(v,'coats')/value(v,'coverage'),v);return order('Exterior paint',r,value(v,'pack'),'volume','can',[metric('Net exterior wall area',a,'area'),metric('Paint with allowance',r,'volume')]);},expected:[2]
  }),
  'raised-bed-soil':define({
    name:'Raised bed soil',material:'Raised bed soil',category:'garden',icon:'mulch',related:['mulch','gravel','pavers'],terms:'raised bed soil calculator garden soil volume planter potting mix cubic yards litres',
    tagline:'Rectangular or round beds & bags',intro:'Estimate soil volume for rectangular raised beds or cylindrical planters using internal dimensions, fill depth and labelled bag volume.',
    formula:'Rectangle volume = internal length × width × fill depth. Round volume = π × (inside diameter / 2)² × fill depth. Multiply by count and allowance, then divide by bag volume.',
    example:'A 2 × 1 m raised bed filled 0.3 m deep requires 0.6 m³ or 600 L. At 50 L per bag, buy 12 bags with no extra.',
    heading:'How much soil for a 4 × 8 ft raised bed?',us:'An 8 × 4 ft bed filled 12 in deep needs 32 ft³ (1.19 yd³). At 2 ft³ per bag, buy 16 bags before allowance.',
    limit:'Use inside dimensions and intended fill depth after accounting for existing contents. Not a soil-mix, fertilizer, drainage, load or planting-depth recommendation.',
    q:'Can I fill a tapered pot?',a:'This calculator supports straight-sided cylinders and rectangular beds. For a tapered pot, use the actual measured container capacity instead of assuming a cylinder.',
    source:{label:'Iowa State Extension soil volume guidance',url:soil},
    fields:[[{id:'mode',label:'Container shape',dimension:'number',min:0,max:1,initial:0,integer:true,options:['Rectangular bed','Round straight-sided planter']},{...length('length','Inside length',2),when:{field:'mode',value:0}},{...width('width','Inside width',1),when:{field:'mode',value:0}},{...length('diameter','Inside diameter',1),when:{field:'mode',value:1}},small('depth','Additional soil fill depth',.3),count('Identical beds')],[qty('pack','Labelled bag volume',.05,'yieldVolume',.0001,10),extra(0),price('price','Price per bag')]],
    model:v=>{const a=value(v,'mode')===1?Math.PI*(value(v,'diameter')/2)**2:value(v,'length')*value(v,'width');const r=adjusted(a*value(v,'depth')*value(v,'count'),v);return order('Raised bed soil',r,value(v,'pack'),'yieldVolume','bag',[metric('Total fill area',a*value(v,'count'),'area'),metric('Soil volume',r,'bulkVolume')]);},expected:[12]
  }),
  sod:define({
    name:'Sod & turf',material:'Sod rolls',category:'garden',icon:'mulch',related:['mulch','gravel','pavers'],terms:'sod calculator turf rolls grass turf area lawn sod cost',
    tagline:'Lawn coverage & rolls',intro:'Estimate sod or natural turf rolls from the measured lawn area, excluded paths, supplier roll coverage and cutting allowance.',
    formula:'Net lawn area = measured rectangles minus exclusions. Rolls = round up net area × allowance / labelled coverage per roll.',
    example:'A 12 m² lawn with 10% allowance needs 13.2 m². If a roll covers 1 m², buy 14 rolls.',
    heading:'How many sod rolls for 500 sq ft?',us:'If each roll covers 10 ft², a 500 ft² lawn with 5% allowance needs 525 ft², or 53 rolls.',
    limit:'Area estimate only. Confirm roll or slab size, delivery minimum, suitable grass species, preparation, establishment timing and cutting layout.',
    q:'Can I use this for artificial grass?',a:'Only for individually sold fixed-area pieces where area estimation is appropriate. Large artificial turf rolls need a dedicated seam and cutting plan.',
    source:{label:'University of Minnesota Extension lawn seeding and sodding',url:lawn},
    fields:[rectangle(),[area('pack','Coverage per sod roll',1),extra(),price('price','Price per roll')]],model:coverage('Sod rolls','roll'),expected:[14]
  }),
  'grass-seed':define({
    name:'Grass seed',material:'Grass seed',category:'garden',icon:'mulch',related:['mulch','gravel','pavers'],terms:'grass seed calculator lawn seed coverage bags overseeding',
    tagline:'Label rate & full bags',intro:'Calculate grass seed bags from lawn area and the label coverage per bag for the selected new-seeding or overseeding rate.',
    formula:'Bags = round up (net lawn area × (1 + reserve / 100)) / coverage per bag at the specified label rate.',
    example:'A 12 m² lawn and a bag labelled for 10 m² at the chosen rate require two bags, with no reserve.',
    heading:'How much seed for a 1,000 sq ft lawn?',us:'At a product label coverage of 400 ft² per bag for your intended application, 1,000 ft² needs 3 bags. The surplus remains unused if not required by the label.',
    limit:'Do not increase the actual sowing rate just because you buy a full bag. Choose the correct label rate, species and local conditions; the reserve is for purchasing only.',
    q:'Is overseeding coverage different from new lawn coverage?',a:'Often yes. Use the coverage stated for your intended application rather than assuming a universal seed rate.',
    source:{label:'University of Minnesota Extension seeding guidance',url:lawn},
    fields:[rectangle(),[area('pack','Label coverage per bag at chosen rate',10),extra(0),price('price','Price per bag')]],model:coverage('Grass seed','bag'),expected:[2]
  }),
  'tile-adhesive':define({
    name:'Tile adhesive & thinset',material:'Tile adhesive',category:'flooring',icon:'tile',related:['tile','flooring','concrete'],terms:'tile adhesive calculator thinset mortar coverage bags tile adhesive amount',
    tagline:'Trowel-specific coverage & bags',intro:'Calculate tile adhesive or thinset packages using the coverage chart for your selected product, specified trowel and installation method.',
    formula:'Multiply net tile area by allowance and divide by the matching manufacturer coverage per full bag. Round up.',
    example:'12 m² at a label coverage of 3 m² per bag plus 10% needs 13.2 m²: 5 bags.',
    heading:'How many thinset bags for 200 sq ft?',us:'If your exact product and trowel combination covers 50 ft² per bag, 200 ft² plus 10% needs 220 ft²: 5 bags.',
    limit:'The tool does not choose trowel, adhesive, mortar thickness or substrate preparation. Follow the manufacturer’s installation and transfer requirements for the actual tile and location.',
    q:'Why not use a fixed kg per square metre?',a:'Coverage changes with trowel, product, back-buttering and substrate. Use the published coverage for the specified method.',
    source:{label:'CUSTOM thinset coverage resources',url:'https://www.custombuildingproducts.com/products/customblend-economical-non-modified-thin-set-mortar'},
    fields:[rectangle(),[area('pack','Chart coverage per full bag',3),extra(),price('price','Price per bag')]],model:coverage('Tile adhesive','bag'),expected:[5]
  }),
  'polymeric-sand':define({
    name:'Polymeric sand',material:'Polymeric joint sand',category:'garden',icon:'pavers',related:['pavers','gravel','tile'],terms:'polymeric sand calculator paver joint sand coverage bags patio',
    tagline:'Paver joint coverage & bags',intro:'Estimate polymeric joint sand bags for paving using the label coverage for the actual paver size, joint width and depth.',
    formula:'Adjusted paving area = net area × allowance. Bags = round up adjusted area / matching manufacturer coverage per bag.',
    example:'A 12 m² patio with chart coverage of 5 m² per bag and 10% reserve needs 13.2 m² of coverage: 3 bags.',
    heading:'How many bags of polymeric sand for 200 sq ft?',us:'If the chart for your paver and joint specification states 60 ft² per bag, 200 ft² plus 10% needs 220 ft², or 4 bags.',
    limit:'Not bedding sand or generic fill. Use the product-specific joint dimensions, substrate and drainage requirements; the calculator does not determine suitability or application conditions.',
    q:'Why does one bag cover different patio areas?',a:'Joint width, depth and paver shape change the volume of joints. Select the corresponding published coverage rather than a universal value.',
    source:{label:'QUIKRETE sand and material calculators',url:quikrete},
    fields:[rectangle(),[area('pack','Chart coverage per joint-sand bag',5),extra(),price('price','Price per bag')]],model:coverage('Polymeric sand','bag'),expected:[3]
  }),
  'paver-base':define({
    name:'Paver base & bedding',material:'Paver base and bedding sand',category:'garden',icon:'gravel',related:['pavers','gravel','concrete'],terms:'paver base calculator paver sand calculator patio gravel bedding sand base volume',
    tagline:'Separate layer volumes & costs',intro:'Estimate separate loose order volumes and costs for the specified aggregate base and bedding sand layers under a measured patio.',
    formula:'Net area × each specified layer depth × its own allowance gives two independent order volumes. Total is the sum of those volumes, not a recommended base specification.',
    example:'A 12 m² patio with 100 mm aggregate and 30 mm bedding needs 1.2 m³ and 0.36 m³ respectively before any ordering allowances.',
    heading:'How much base and sand for a 12 × 12 ft patio?',us:'At specified depths of 4 in and 1 in, 144 ft² needs 48 ft³ (1.78 yd³) of base and 12 ft³ (0.44 yd³) of bedding before allowance.',
    limit:'Depth and loose-order adjustments must come from the approved project and supplier. No soil, drainage, frost, compaction, load or structural design. Jointing sand is a separate purchase.',
    q:'Should I combine the two volumes when ordering?',a:'No. These are separate materials with different grades, density, delivery increments and price.',
    source:{label:'Home Depot paving project calculators',url:supplier},
    fields:[rectangle(),[small('depth','Specified aggregate base depth',.1),small('bed','Specified bedding depth',.03),n('baseExtra','Aggregate ordering allowance','percent',0,0,100),n('bedExtra','Bedding ordering allowance','percent',0,0,100),{...price('basePrice','Aggregate price per volume unit'),priceBasis:'bulkVolume'},{...price('bedPrice','Bedding price per volume unit'),priceBasis:'bulkVolume'}]],
    model:v=>{const a=net(v),base=a*value(v,'depth')*(1+value(v,'baseExtra')/100),bed=a*value(v,'bed')*(1+value(v,'bedExtra')/100);return {metrics:[metric('Base order volume',base,'bulkVolume'),metric('Bedding order volume',bed,'bulkVolume')],purchases:[{...pack('Aggregate base',base,'volume',1,'bulkVolume','basePrice'),quantityDimension:'bulkVolume'},{...pack('Bedding sand',bed,'volume',1,'bulkVolume','bedPrice'),quantityDimension:'bulkVolume'}]};},expected:[1.2,.36]
  }),
  'concrete-block':define({
    name:'Concrete block',material:'Concrete masonry blocks',category:'construction',icon:'brick',related:['brick','concrete','gravel'],terms:'concrete block calculator cmu block estimator concrete masonry unit hollow block',
    tagline:'Wall area, layers & pallets',intro:'Estimate concrete masonry units for a specified wall from installed joint-inclusive block modules, openings and specified layers.',
    formula:'Adjusted wall area = (length × height − openings) × layers × allowance. Divide by the joint-inclusive block face module, round up units, then round up full pallets.',
    example:'A 4 × 3 m wall with 0.4 × 0.2 m installed modules needs 150 blocks before waste. With 10% extra and 60 per pallet, order 3 pallets.',
    heading:'How many 8 × 16 inch nominal blocks for 100 sq ft?',us:'A joint-inclusive 8 × 16 in module covers 128 in². 100 ft² divided by that module is 112.5; with 10% extra, estimate 124 units before rounding to pallets.',
    limit:'Area-based material count for an already specified wall. Does not select block type, wall thickness, joint, reinforcement, grout, strength or load-bearing details. Check layout and corners.',
    q:'Should nominal block dimensions include the joint?',a:'Yes, the fields here are installed module dimensions including the specified joint. Do not add a joint to an already nominal module.',
    source:{label:'QUIKRETE masonry material estimates',url:quikrete},
    fields:[[length('length','Wall length',4),length('height','Wall height',3),area('deduction','Openings per layer',0,0),integer('layers','Specified wall layers',1,1,10)],[small('face','Horizontal installed module',.4),small('course','Vertical installed module',.2),integer('pack','Blocks per pallet',60,1,100000),extra(),price('price','Price per pallet')]],
    model:v=>{const a=netRectangle(value(v,'length'),value(v,'height'),value(v,'deduction'))*value(v,'layers'),r=adjusted(a,v),units=packageCount(r,value(v,'face')*value(v,'course'));return {metrics:[metric('Net wall area',a,'area'),metric('Blocks with allowance',units,'number','blocks')],purchases:[pack('Concrete blocks',packageCount(units,value(v,'pack')),'pallet',value(v,'pack'),'number','price',[v.face,v.course].join('/'))]};},expected:[3]
  }),
  'concrete-footing':define({
    name:'Round concrete footing',material:'Concrete for round holes',category:'construction',icon:'concrete',related:['concrete','gravel','brick'],terms:'concrete footing calculator round post hole concrete bags cylindrical pier',
    tagline:'Cylindrical volume & bags',intro:'Estimate concrete volume and whole premix bags for identical cylindrical holes using dimensions supplied by your approved project.',
    formula:'Volume = π × (hole diameter / 2)² × depth × hole count. Add ordering allowance and divide by the labelled mixed yield per bag.',
    example:'Four holes 300 mm in diameter and 600 mm deep require about 0.170 m³ before allowance. At 10% extra and 15 L mixed yield, buy 13 bags.',
    heading:'How many concrete bags for four round holes?',us:'Four specified 12 in diameter holes at 24 in depth need about 6.28 ft³ before allowance. With 10% extra and 0.6 ft³ mixed yield per bag, buy 12 bags.',
    limit:'Dimensions must be supplied by an appropriate design. Does not account for post displacement, irregular holes, structural strength, frost depth or bearing capacity. Do not use it to design a footing.',
    q:'Can I enter the weight printed on the bag?',a:'No. Enter the mixed volume yield for that bag. Weight alone does not determine how much mixed concrete it produces.',
    source:{label:'QUIKRETE concrete and hole estimates',url:quikrete},
    fields:[[small('diameter','Specified hole diameter',.3),small('depth','Specified hole depth',.6),count('Identical holes',4)],[qty('pack','Labelled mixed yield per bag',.015,'yieldVolume',.0001,10),extra(),price('price','Price per bag')]],
    model:v=>{const volume=Math.PI*(value(v,'diameter')/2)**2*value(v,'depth')*value(v,'count'),r=adjusted(volume,v);return order('Premixed concrete for round holes',r,value(v,'pack'),'yieldVolume','bag',[metric('Net concrete volume',volume,'bulkVolume'),metric('Volume with allowance',r,'bulkVolume')]);},expected:[13]
  }),
  'blown-in-insulation':define({
    name:'Blown-in insulation',material:'Loose-fill insulation',category:'construction',icon:'insulation',related:['insulation','concrete','paint'],terms:'blow in insulation calculator blown in attic cellulose fiberglass bags coverage',
    tagline:'Label minimum bags & cost',intro:'Estimate loose-fill insulation bags from the manufacturer chart for a professionally specified thermal target and net area.',
    formula:'Compute both area divided by maximum coverage per bag and area times the chart minimum bag rate per reference area. Round up the larger result, then allow for spare unopened bags if desired.',
    example:'For 100 m², a chart maximum of 5 m² per bag and minimum 21 bags per 100 m² gives 21 bags before optional purchasing reserve.',
    heading:'How many blown-in insulation bags for 1,000 sq ft?',us:'If the specified chart lists at most 50 ft² per bag and at least 21 bags per 1,000 ft², use 21 bags, not the 20 implied by maximum coverage alone.',
    limit:'Use both values from the same label row and the specified installation. Bag count alone does not establish thermal rating; the installed thickness, density and ventilation need professional verification. Reserve is for purchasing, not changing the specified installation.',
    q:'Does this choose the required R-value?',a:'No. The applicable thermal target, existing insulation, assembly and local requirements need separate assessment.',
    source:{label:'Owens Corning loose-fill coverage chart',url:'https://www.owenscorning.com/en-us/insulation/products/atticat'},
    fields:[[area('area','Net insulation area',100)],[area('pack','Maximum coverage per bag',5),area('reference','Chart reference area',100),qty('rate','Minimum bags at reference area',21,'number',.001,100000),extra(0),price('price','Price per bag')]],
    model:v=>{const a=value(v,'area'),byCoverage=packageCount(a,value(v,'pack')),byRate=packageCount(a*value(v,'rate'),value(v,'reference')),minimum=Math.max(byCoverage,byRate),bags=packageCount(adjusted(minimum,v),1);return {metrics:[metric('Bags from maximum coverage',byCoverage,'number'),metric('Bags from chart minimum rate',byRate,'number'),metric('Minimum full bags before reserve',minimum,'number')],purchases:[pack('Loose-fill insulation',bags,'bag',value(v,'pack'),'area')]};},expected:[21]
  }),
  'spray-foam':define({
    name:'Spray foam quantity',material:'Contractor-specified spray foam',category:'construction',icon:'insulation',related:['insulation','concrete','paint'],terms:'spray foam insulation calculator board feet spray foam cost quantity estimate',
    tagline:'Specified volume & contractor units',intro:'Check the material quantity in a professional spray foam quote using specified finished dimensions and a contractor-confirmed usable yield per purchase unit.',
    formula:'Specified installed volume = net area × specified thickness. Divide adjusted volume by the contractor-confirmed usable installed yield and round up.',
    example:'A specified 20 m² area at 50 mm finished thickness is 1 m³. If a contractor confirms 0.4 m³ usable installed yield per purchase unit, three units cover the volume before additional reserve.',
    heading:'How many board feet of specified installed foam?',us:'100 ft² at 2 in finished thickness equals 200 board feet of geometric volume. That is about 16.67 ft³. This is not a prediction of actual product yield.',
    limit:'Quote arithmetic only. Not a DIY application guide. Spray polyurethane foam involves hazardous chemical exposure; use a qualified contractor and product-specific safety practices. Do not select thickness, formulation, ventilation or re-entry time with this tool.',
    q:'Can I use a theoretical kit yield?',a:'Only use the usable installed yield confirmed for the specified professional job. Theoretical marketing yields may not reflect real conditions.',
    source:{label:'EPA spray polyurethane foam professional safety guidance',url:'https://archive.epa.gov/epa/saferchoice/safer-workplace-practices-spray-polyurethane-foam-installation.html'},
    fields:[[area('area','Specified net area',20),small('depth','Specified finished thickness',.05)],[qty('pack','Contractor-confirmed usable installed yield per unit',.4,'yieldVolume',.0001,10),extra(0),price('price','Quoted price per purchase unit')]],
    model:v=>{const vol=value(v,'area')*value(v,'depth'),r=adjusted(vol,v);return order('Contractor-specified foam',r,value(v,'pack'),'yieldVolume','pack',[metric('Specified geometric volume',vol,'bulkVolume'),metric('Geometric US board feet',vol/(.3048**2*.0254),'number','board ft')]);},expected:[3]
  }),
  'chain-link-fence':define({
    name:'Chain link fence',material:'Chain link fencing',category:'garden',icon:'pavers',related:['pavers','gravel','concrete'],terms:'chain link fence cost calculator chain link fence estimator fabric roll line posts terminal posts',
    tagline:'Fabric rolls & line posts',intro:'Estimate chain link fabric rolls, terminal posts and line posts for a specified straight-run fence layout, with separate purchase prices.',
    formula:'Fabric length = run length × allowance; divide by usable roll length and round up. Spans = round up run length / approved maximum post spacing. Interior line posts = spans − 1. Two terminal posts per run.',
    example:'For a 12 m run, 5 m rolls and 3 m specified maximum spacing, order 3 rolls, 3 line posts and 2 terminal posts before reserve.',
    heading:'How many chain link rolls for a 100 ft straight run?',us:'With 50 ft usable rolls and no reserve, buy 2 rolls. At a layout spacing limit of 10 ft, the run contains 10 spans, 9 line posts and 2 terminal posts.',
    limit:'One straight independent run per count, with no shared corners, gates, post foundations, rail or hardware calculation. Use the approved system’s spacing; this is not structural, wind-load or code advice.',
    q:'Are terminal and line posts interchangeable?',a:'No. The chosen system may require different sizes or fittings for line, terminal and gate posts. This estimate separates them.',
    source:{label:'Lowe’s chain link fence system overview',url:'https://www.lowes.com/n/how-to/install-a-chain-link-fence'},
    fields:[[length('length','One straight uninterrupted run',12),count('Independent identical runs')],[length('stock','Usable fabric roll length',5),length('spacing','Specified maximum line-post spacing',3),extra(0),price('price','Price per fabric roll'),price('linePrice','Price per line post'),price('terminalPrice','Price per terminal post')]],
    model:v=>{const c=value(v,'count'),len=value(v,'length'),span=packageCount(len,value(v,'spacing')),lines=(span-1)*c,rolls=packageCount(adjusted(len*c,v),value(v,'stock')),terminal=2*c;const purchases=[pack('Chain link fabric',rolls,'roll',value(v,'stock'),'length')];if(lines>0)purchases.push(pack('Chain link line posts',lines,'post',1,'number','linePrice'));purchases.push(pack('Chain link terminal posts',terminal,'post',1,'number','terminalPrice'));return {metrics:[metric('Fabric length before reserve',len*c,'length'),metric('Line posts',lines,'number'),metric('Terminal posts',terminal,'number')],purchases};},expected:[3,3,2]
  }),
  'self-leveling':define({
    name:'Self-leveling compound',material:'Floor leveling compound',category:'flooring',icon:'concrete',related:['flooring','tile','concrete'],terms:'self level calculator floor levelling self leveling compound bags mapei',
    tagline:'Two thickness zones & bags',intro:'Estimate self-leveling underlayment bags for one or two measured floor zones using the matching product coverage chart at each specified thickness.',
    formula:'Equivalent bags = area of first zone / its chart coverage + area of second zone / its chart coverage. Add reserve and round up once for the same product.',
    example:'A 10 m² zone at 2 m² per bag and a separate 4 m² zone at 1 m² per bag need 9 bags of the same product, before reserve.',
    heading:'How many bags for two uneven floor zones?',us:'For 100 ft² with chart coverage 20 ft²/bag and 60 ft² with coverage 10 ft²/bag, estimate 5 + 6 = 11 bags. At 10% reserve, order 13.',
    limit:'Only combine zones using the exact same product and bag size. Use actual chart coverage for each thickness, within product limits. No extrapolation, suitability, moisture, substrate preparation or installation advice.',
    q:'Can I average two coverage rates?',a:'Not directly. Calculate each zone’s equivalent bags separately, then add. Coverage depends on the specified thickness.',
    source:{label:'CUSTOM self-leveling coverage tables',url:'https://www.custombuildingproducts.com/products/levelquik-rs-rapid-setting-self-leveling-underlayment'},
    fields:[[area('area','First zone measured area',10),area('second','Second zone area (0 if none)',4,0)],[area('pack','First zone chart coverage per bag',2),area('otherPack','Second zone chart coverage per bag',1),extra(0),price('price','Price per bag of same product')]],
    model:v=>{const first=value(v,'area')/value(v,'pack'),second=value(v,'second')/value(v,'otherPack'),r=adjusted(first+second,v);return {metrics:[metric('First zone equivalent bags',first,'number'),metric('Second zone equivalent bags',second,'number'),metric('Equivalent bags with reserve',r,'number')],purchases:[pack('Floor leveling compound',packageCount(r,1),'bag',1,'number','price')]};},expected:[9]
  }),
  screed:define({
    name:'Floor screed',material:'Premixed screed',category:'flooring',icon:'concrete',related:['concrete','flooring','tile'],terms:'screed calculator floor screed sand cement screed volume premix bags',
    tagline:'Specified layer & mixed yield',intro:'Estimate premixed screed volume and bags from measured floor area, specified average layer thickness and the manufacturer mixed yield.',
    formula:'Volume = net floor area × specified thickness. Bags = round up volume with allowance / stated mixed yield per bag.',
    example:'A 12 m² floor at 40 mm specified depth requires 0.48 m³. At a 20 L mixed yield, order 24 bags before allowance.',
    heading:'How much screed for 200 sq ft at 1.5 inches?',us:'The measured volume is 25 ft³. At an illustrative 0.5 ft³ mixed yield, buy 50 bags before allowance.',
    limit:'Premixed product quantities only, not a sand/cement recipe. Confirm thickness range, substrate, drying and strength specification separately; varying thickness should be measured in separate zones.',
    q:'Can I use dry bag weight instead of mixed yield?',a:'No. Enter the mixed volume stated for the exact product and bag.',
    source:{label:'QUIKRETE sand/topping mix specifications',url:'https://www.quikrete.com/productlines/sandtoppingmix.asp'},
    fields:[rectangle().concat(small('depth','Specified average thickness',.04)),[qty('pack','Label mixed yield per bag',.02,'yieldVolume',.0001,10),extra(0),price('price','Price per bag')]],
    model:v=>{const a=net(v),vol=adjusted(a*value(v,'depth'),v);return order('Premixed screed',vol,value(v,'pack'),'yieldVolume','bag',[metric('Net floor area',a,'area'),metric('Screed volume with allowance',vol,'bulkVolume')]);},expected:[24]
  }),
  'roof-underlayment':define({
    name:'Roof underlayment',material:'Roof underlayment rolls',category:'roofing',icon:'tile',related:['tile','insulation','flooring'],terms:'roof underlayment calculator roofing felt calculator roof area slope coverage rolls',
    tagline:'Plan slope area & effective rolls',intro:'Estimate roof underlayment rolls for identical rectangular roof planes using ground-based drawing dimensions, horizontal run, rise and effective roll coverage.',
    formula:'Slope length = square root of run squared plus rise squared. Roof area = eave length × slope length × plane count. Order rolls from adjusted area and effective coverage after laps.',
    example:'Two 10 m wide roof planes with 4 m horizontal run and 3 m rise have 100 m² total sloped area. At effective 20 m² per roll, buy 5 rolls before allowance.',
    heading:'How much roofing felt for a 30 ft roof with a 12 ft run?',us:'A 5 ft rise over 12 ft run gives a 13 ft slope. Two 30 ft wide planes total 780 ft². At 200 ft² effective coverage per roll, order 4 before allowance.',
    limit:'Use ground-based plans or a professional measurement. This does not advise roof access, pitch suitability, structural design, lap dimensions or ventilation. Effective roll coverage must already account for specified overlaps.',
    q:'Is the horizontal roof footprint enough?',a:'No. Sloped area is larger when rise is nonzero. Use the horizontal run of each plane, not the full building width.',
    source:{label:'GAF roof surface measurement guide',url:roof},
    fields:[[length('width','Eave length of one plane',10),length('length','Horizontal run of one plane',4),n('rise','Vertical rise from plan','length',3,0,1000),count('Identical roof planes',2)],[area('pack','Effective roll coverage after specified laps',20),extra(0),price('price','Price per roll')]],
    model:v=>{const slope=Math.hypot(value(v,'length'),value(v,'rise')),a=slope*value(v,'width')*value(v,'count'),r=adjusted(a,v);return order('Roof underlayment',r,value(v,'pack'),'area','roll',[metric('Sloped length per plane',slope,'length'),metric('Total sloped roof area',a,'area'),metric('Area with allowance',r,'area')]);},expected:[5]
  }),
  'plywood-sheathing':define({
    name:'Plywood sheet layout',material:'Plywood sheets',category:'carpentry',icon:'flooring',related:['flooring','insulation','tile'],terms:'plywood sheet calculator roof plywood calculator plywood sheathing osb sheets',
    tagline:'Specified sheet orientation & count',intro:'Estimate plywood or OSB sheets in a simple rectangular grid using the effective dimensions of the specified sheet layout and a chosen orientation.',
    formula:'Grid cells = round up surface length / effective sheet length × round up surface width / effective sheet width. Rotate the orientation if the design permits. Add full-sheet reserve.',
    example:'For a 4 × 3 m surface and 2 × 1 m effective cells, a 2-by-3 grid needs 6 sheets before allowance, with no reuse of offcuts.',
    heading:'How many 4 × 8 ft plywood sheets for a 12 × 16 ft rectangle?',us:'With the 8 ft side parallel to 16 ft and the 4 ft side parallel to 12 ft, the grid is 2 × 3 = 6 sheets. This is a grid estimate, not a cut optimizer.',
    limit:'Do not choose sheathing thickness, span rating, structural orientation, edge gaps or fasteners here. Use the effective cell dimensions and direction specified by the approved layout. Offcuts, irregular surfaces and staggered joints require separate review.',
    q:'Can I use the alternate sheet orientation?',a:'Only if the project design allows it. The orientation switch compares grid counts, not structural suitability.',
    source:{label:'Lowe’s plywood and sheathing product guide',url:'https://www.lowes.com/n/buying-guide/plywood-buying-guide'},
    fields:[[length('length','Measured surface length',4),width('width','Measured surface width',3),count('Identical rectangles')],[length('sheetLength','Effective cell long side',2),width('sheetWidth','Effective cell short side',1),{id:'mode',label:'Approved sheet orientation',dimension:'number',min:0,max:1,initial:0,integer:true,options:['Long side along surface length','Long side along surface width']},extra(0),price('price','Price per sheet')]],
    model:v=>{const a=value(v,'mode')===0?value(v,'sheetLength'):value(v,'sheetWidth'),b=value(v,'mode')===0?value(v,'sheetWidth'):value(v,'sheetLength'),rows=packageCount(value(v,'length'),a),cols=packageCount(value(v,'width'),b),sheets=packageCount(adjusted(rows*cols*value(v,'count'),v),1);return {metrics:[metric('Cells along length',rows,'number'),metric('Cells across width',cols,'number'),metric('Sheets with reserve',sheets,'number')],purchases:[pack('Plywood or OSB sheets',sheets,'sheet',value(v,'sheetLength')*value(v,'sheetWidth'),'area','price',[v.sheetLength,v.sheetWidth].join('/'))]};},expected:[6]
  }),
  'deck-stain':define({
    name:'Deck stain',material:'Deck stain',category:'decorating',icon:'paint',related:['paint','flooring','pavers'],terms:'deck stain calculator wood stain coverage deck paint gallons',
    tagline:'Board faces, edges & cans',intro:'Estimate wood stain for exposed deck board faces and selected long edges, including coat count and product coverage.',
    formula:'Coated area = board count × board length × (face width × coated faces + thickness × coated long edges). Multiply by coats, divide by label coverage, add reserve and round to full cans.',
    example:'Twenty 4 m boards, 0.14 m face width, one face and two 0.02 m edges give 14.4 m². Two coats at 10 m²/L require 2.88 L; order two 2 L cans before reserve.',
    heading:'How much stain for twenty 10 ft deck boards?',us:'At 6 in face width, one coated face and no edges, the area is 100 ft². Two coats at 200 ft² per gallon use one gallon before reserve.',
    limit:'Counts selected accessible faces and long edges only. Ends, railings and posts need separate measured estimates. Follow product coverage and suitability; do not assume all sides need coating or that the label rate is universal.',
    q:'What if a second coat uses a different coverage rate?',a:'Calculate it separately using its label rate, or use a conservative rate for both coats.',
    source:{label:'BEHR paint and stain coverage calculator',url:'https://www.behr.com/products/paint-and-stain-calculator'},
    fields:[[integer('count','Number of identical boards',20),length('length','Board length',4),small('face','Actual board face width',.14),small('depth','Actual board thickness',.02),integer('faces','Accessible faces to coat per board',1,1,2),integer('edges','Long edges to coat per board',2,0,2)],[integer('coats','Number of coats',2,1,20),qty('coverage','Label coverage per coat',10,'coverage',.01,1000),qty('pack','Can volume',2,'volume',.01,1000),extra(0),price('price','Price per can')]],
    model:v=>{const a=value(v,'count')*value(v,'length')*(value(v,'face')*value(v,'faces')+value(v,'depth')*value(v,'edges')),r=adjusted(a*value(v,'coats')/value(v,'coverage'),v);return order('Deck stain',r,value(v,'pack'),'volume','can',[metric('Coated board surface area',a,'area'),metric('Stain with allowance',r,'volume')]);},expected:[2]
  }),
  'joint-compound':define({
    name:'Drywall joint compound',material:'Drywall joint compound',category:'construction',icon:'insulation',related:['insulation','paint','flooring'],terms:'drywall mud calculator drywall joint compound calculator coverage drywall finishing buckets',
    tagline:'Finishing coverage & containers',intro:'Estimate drywall joint compound containers using the selected manufacturer finishing coverage for a measured panel area and specified finishing method.',
    formula:'Containers = round up finished panel area × reserve / chart coverage per container for the specified finishing scope.',
    example:'A 12 m² panel area at 8 m² per container and 10% reserve requires 13.2 m² equivalent coverage, or 2 containers.',
    heading:'How much drywall mud for 400 sq ft?',us:'At an illustrative manufacturer coverage of 150 ft² per container for the specified finishing scope, 400 ft² needs 3 containers before reserve.',
    limit:'Joint compound consumption varies with seam density, finish level, tape, fastener treatment and product. Only use matching chart coverage; skim coating may need a separate estimate. No installation or product-suitability recommendation.',
    q:'Do I multiply by number of coats?',a:'Only if the coverage is specified per coat. If the chart covers the complete finishing scope, do not multiply again.',
    source:{label:'USG drywall finishing materials estimator',url:'https://assemblies-tools.usg.com/content/usgcom/en/resource-center/tools/sheetrock-estimator.html'},
    fields:[rectangle(),[area('pack','Chart coverage per full container',8),extra(),price('price','Price per container')]],model:coverage('Drywall joint compound','pack'),expected:[2]
  }),
  'drop-ceiling':define({
    name:'Drop ceiling tile',material:'Suspended ceiling tiles',category:'construction',icon:'tile',related:['tile','insulation','flooring'],terms:'drop ceiling layout calculator ceiling grid tile estimator suspended ceiling tiles',
    tagline:'Rectangular grid & border tiles',intro:'Count ceiling tiles for an already specified rectangular suspended-ceiling grid using installed module dimensions and actual tiles per carton.',
    formula:'Rows and columns = round up room dimensions / installed grid module dimensions. Multiply, add allowance, round up pieces, then divide by tiles per carton.',
    example:'A 4 × 3 m room with 0.6 × 0.6 m grid cells needs 7 × 5 = 35 tiles. At 10% extra, 39 pieces; with 8 per carton, buy 5 cartons.',
    heading:'How many 2 × 2 ft ceiling tiles for a 12 × 15 ft room?',us:'The grid has 6 × 8 cells, including border cells. At 10% reserve, buy at least 53 tiles; with 8 per carton, 7 cartons.',
    limit:'Simple full tile per cell count with no offcut reuse. Does not balance border sizes, design the suspension system, choose hangers, load capacity, grid spacing, fire rating or code compliance.',
    q:'Does this estimate main runners and cross tees?',a:'No. A complete grid layout and suspension components depend on the exact approved system. Use this estimate for the specified ceiling tiles only.',
    source:{label:'Home Depot project calculators',url:supplier},
    fields:[[length('length','Room length',4),width('width','Room width',3),count('Identical rooms')],[length('face','Specified grid module length',.6),width('course','Specified grid module width',.6),integer('pack','Tiles per carton',8),extra(),price('price','Price per carton')]],
    model:v=>{const rows=packageCount(value(v,'length'),value(v,'face')),cols=packageCount(value(v,'width'),value(v,'course')),tiles=packageCount(adjusted(rows*cols*value(v,'count'),v),1);return {metrics:[metric('Grid cells along length',rows,'number'),metric('Grid cells across width',cols,'number'),metric('Tiles with reserve',tiles,'number','tiles')],purchases:[pack('Suspended ceiling tiles',packageCount(tiles,value(v,'pack')),'box',value(v,'pack'),'number','price',[v.face,v.course].join('/'))]};},expected:[5]
  })
} as const;
export type ExpansionSlug=keyof typeof expansion;
export const expansionSlugs=Object.keys(expansion) as ExpansionSlug[];
function select<T>(f:(d:Definition)=>T):Record<ExpansionSlug,T>{
  return Object.fromEntries(expansionSlugs.map(k=>[k,f(expansion[k])])) as Record<ExpansionSlug,T>;
}
export const expansionTools=select(d=>d.tool);
export const expansionCatalog=select(d=>d.catalog);
export const expansionSeo=select(d=>d.seo);
export const expansionDirectory=select(d=>d.directory);
export const expansionModels=select(d=>d.model);
export const expansionIcons=select(d=>d.icon);
export const expansionSources=select(d=>d.source);
export function isExpansion(slug:string):slug is ExpansionSlug{return Object.hasOwn(expansion,slug);}

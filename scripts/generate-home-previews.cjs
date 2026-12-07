/* Static examples from production Save renderers; no app runtime on the homepage. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const hash=data=>createHash('sha256').update(data).digest('hex');
function generate(){
 const sources=new Map(),outputs={};
 function loadInto(context,file){
  const source=fs.readFileSync(path.join(root,file),'utf8');
  sources.set(file,hash(source));
  vm.runInContext(source,context,{filename:file});
 }
 function environment(name){
  let render;
  // Export-only environment: no live stage to mount into. Fail on unexpected DOM use.
  const document={querySelector:selector=>{if(['.parfait-stage','#builder'].includes(selector))return null;throw Error(`Unexpected preview DOM dependency: ${selector}`)}};
  const window={BuilderPhoto:options=>{render=options.render}};
  const context=vm.createContext({window,document});
  const load=file=>loadInto(context,file);
  load('shared/builder-panel-workspace.js');
  const frameFile='scripts/home-preview-frames.json', frameSource=fs.readFileSync(path.join(root,frameFile),'utf8');
  sources.set(frameFile,hash(frameSource));
  const geometry=JSON.parse(frameSource).frames[name];
  if(!geometry&&name!=='paper-craft')throw Error('Missing measured preview frame: '+name);
  for(const rect of Object.values(geometry||{})){rect.right=rect.left+rect.width;rect.bottom=rect.top+rect.height;}
  return {window,load,render:builder=>{builder.exportFrame=(mapping={x:0,y:0,width:100,height:100},baseline={left:-5,top:-5,side:110})=>geometry?window.BuilderPanelWorkspace.photoFrame(geometry.frame,geometry.scene,mapping,baseline):{left:0,top:0,side:100};if(!render)throw Error('Missing production Save renderer');return render(builder)+'\n'}};
 }
 {
  const e=environment('pizza');e.load('shared/builder.js');e.load('apps/pizza/config.js');e.load('apps/pizza/sharing.js');
  const b=Object.create(e.window.FoodBuilder.prototype);b.config=e.window.PIZZA_CONFIG;b.seed=b.config.seed>>>0;b.positions=new Map();
  b.state={sauce:'tomato',toppings:Object.fromEntries(b.config.toppings.map(t=>[t.id,['cheese','corn'].includes(t.id)?2:0]))};
  outputs['pizza']=e.render(b);
 }
 {
  const e=environment('parfait');e.load('apps/parfait/config.js');e.load('apps/parfait/glass-art.js');
  // Only scoopArtwork is needed; the live LayerBuilder constructor edits the DOM.
  e.window.LayerBuilder=class{constructor(root,config){this.config=config}};
  e.load('apps/parfait/builder.js');e.load('apps/parfait/sharing.js');
  const b=e.window.parfaitBuilder;b.state={base:'vanilla',sauce:'chocolate',layers:[['strawberries','strawberries']]};
  outputs['parfait']=e.render(b);
 }
 {
  const e=environment('sandwich');e.load('apps/sandwich/config.js');e.load('apps/sandwich/model.js');e.load('apps/sandwich/sharing.js');
  outputs['sandwich']=e.render({config:e.window.SANDWICH_CONFIG,state:{slots:['bacon','lettuce','tomato'].map(topping=>({topping}))}});
 }
 {
  const e=environment('class-supplies');e.load('apps/class-supplies/config.js');e.load('apps/class-supplies/sharing.js');
  const config=e.window.Supplies.config;
  const palette=Object.fromEntries([['case','blue'],...config.toppings.map(t=>[t.id,t.id==='pen'?'red':t.color])]);
  outputs['class-supplies']=e.render({config,creative:{active:false},state:{toppings:Object.fromEntries(config.toppings.map(t=>[t.id,1]))},palette:()=>palette});
 }
 {
  const window={},context=vm.createContext({window});
  for(const file of ['apps/my-town/model.js','apps/my-town/art.js'])loadInto(context,file);
  const state=window.TownModel.initial();
  state.blocks=['house','park','library','zoo','hospital','station','museum','restaurant','post office','supermarket','elementary school','bus stop'];
  outputs['my-town']=window.TownArt.map(state,false)+'\n';
 }
 {
  const e=environment('paper-craft');e.load('apps/paper-craft/config.js');e.load('shared/paper-design.js');e.load('apps/paper-craft/background.js');e.load('apps/paper-craft/sharing.js');
  // A greeting card assembled from actual PLAY pieces; fixed square camera,
  // not a claimed browser measurement. Scales use the editor's 22-unit pieces.
  const pieces=[
   ['circle',82,17,18,'yellow',0],['star',18,19,17,'orange',-12],
   ['heart',18,48,15,'red',-12],['heart',82,48,15,'red',12],
   ['H',41,45,29,'blue',-5],['I',61,45,29,'purple',5],
   ['triangle',20,77,22,'green',-8],['circle',50,78,19,'pink',0],['star',80,77,22,'yellow',12]
  ].map(([topping,x,y,size,color,rotate])=>({topping,x,y,scale:size/22,color,rotate,flip:false}));
  outputs['paper-craft']=e.render({creative:{active:true,orderedItems:()=>pieces},background:()=>({pattern:'dots',color:'brown'})});
 }
 {
  const window={},context=vm.createContext({window});
  for(const file of ['shared/paper-design.js','apps/my-restaurant/catalog.js','apps/my-restaurant/model.js','apps/my-restaurant/render.js'])loadInto(context,file);
  const model=window.RestaurantModel,menu=model.initial();
  menu.name='Café Maple';
  Object.assign(menu.design,{paper:'blue',font:'serif',border:'classic'});
  const soup=model.add(menu,'soup');
  const [salad,pizza,juice]=menu.items;
  const lunch=model.set(menu,{name:'Maple lunch set',price:780,itemIds:[salad.id,pizza.id]});
  const rows=[[juice,2],[soup,1],[salad,1],[lunch,1]].map(([item,quantity])=>({
   name:item.name,quantity,subtotal:item.price*quantity
  }));
  const total=rows.reduce((sum,row)=>sum+row.subtotal,0);
  outputs['my-restaurant']=window.RestaurantRender.receiptSvg({name:menu.name,design:menu.design,rows,total})+'\n';
 }
 for(const [name,svg] of Object.entries(outputs))if(/NaN|undefined/.test(svg))throw Error(`${name}: invalid export geometry`);
 sources.set('scripts/generate-home-previews.cjs',hash(fs.readFileSync(__filename)));
 const manifest={policy:'Food/supplies: LEARN 1133x678 reference; My Town: fixed BUILD map; Shape Builder: fixed square PLAY greeting card; My Restaurant: full SERVE receipt. Save artwork, without polaroid caption; see docs/HOME-PREVIEWS.md',sources:Object.fromEntries([...sources].sort()),outputs:Object.fromEntries(Object.entries(outputs).map(([name,svg])=>[`${name}-preview.svg`,hash(svg)]))};
 return {outputs,manifest};
}
function run(check=false){
 // Render everything first: a missing dependency must not leave a partially updated set.
 const {outputs,manifest}=generate();
 const files={...Object.fromEntries(Object.entries(outputs).map(([name,svg])=>[`assets/${name}-preview.svg`,svg])),'assets/home-previews.json':JSON.stringify(manifest,null,2)+'\n'};
 let stale=false;
 for(const [file,content] of Object.entries(files)){
  if(check){if(!fs.existsSync(path.join(root,file))||fs.readFileSync(path.join(root,file),'utf8')!==content){console.error(`Stale preview: ${file}`);stale=true;}}
  else fs.writeFileSync(path.join(root,file),content);
 }
 if(stale)process.exitCode=1;
 else console.log(check?'Homepage previews and source fingerprints are current.':`Updated ${Object.keys(outputs).length} homepage previews from production Save renderers.`);
}
module.exports={generate,run};
if(require.main===module)run(process.argv.includes('--check'));

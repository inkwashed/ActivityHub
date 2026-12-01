const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const apps={pizza:['config.js'],parfait:['config.js'],sandwich:['config.js'],'class-supplies':['config.js'],'paper-craft':['config.js'],'my-town':['model.js','art.js'],avatar:['config.js','svg-parts.js','svg-art.js'],lab:['../../apps/sandwich/config.js']};
for(const [app,deps] of Object.entries(apps)){
 const folder=app==='lab'?'_dev/builder':'apps/'+app,elements={},buttons=[],data=new Map([['letseigo.app.'+app,'full-save-sentinel']]);
 function el(){return {children:[],attrs:{},style:{},textContent:'',innerHTML:'',appendChild(x){this.children.push(x)},setAttribute(k,v){this.attrs[k]=v;if(k==='data-basic-item')buttons.push(this)},getAttribute(k){return this.attrs[k]}};}
 const ctx={navigator:{language:'en'},window:{},localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},document:{body:{getAttribute:()=>app},documentElement:{},getElementById:id=>elements[id]||(elements[id]=el()),createElement:el,querySelectorAll:()=>buttons}};
 vm.createContext(ctx);vm.runInContext('Object.fromEntries=undefined;String.prototype.replaceAll=undefined',ctx);
 const run=file=>vm.runInContext(fs.readFileSync(file,'utf8'),ctx,{filename:file});run('shared/builder-basic-compat.js');deps.forEach(f=>run(folder+'/'+f));run('shared/builder-basic-catalog.js');run('shared/builder-basic.js');
 assert.ok(buttons.length>0,app+' choices');const first=buttons[0];first.onclick();assert.ok(elements['basic-preview'].innerHTML.includes('<svg'),app+' artwork');assert.ok(data.has(app==='parfait'?'letseigo.parfait.basic.v1':'letseigo.builder.basic.'+app+'.v1'),app+' basic save');assert.equal(data.get('letseigo.app.'+app),'full-save-sentinel');
 const selected=buttons.filter(b=>b.attrs['aria-pressed']==='true').length;run('shared/builder-basic.js');assert.equal(buttons.slice(-buttons.length/2).filter(b=>b.attrs['aria-pressed']==='true').length,selected,app+' restored selection');
 elements['basic-reset'].onclick();assert.equal(data.get('letseigo.app.'+app),'full-save-sentinel');
 ctx.localStorage.setItem=()=>{throw Error('blocked')};buttons[buttons.length-1].onclick();assert.match(elements['basic-status'].textContent,/Could not save/);
 const html=fs.readFileSync(folder+'/index.html','utf8');assert.match(html,/data-basic-page="basic.html"/);assert.match(html,/href="basic.html"/);
 console.log('PASS '+app+': catalogue helpers, choices/art, reload/reset, isolated/blocked storage and fallback wiring.');
}
// Bootstrap itself must redirect on missing features, initialization failure and stall.
for(const reason of ['normal','missing','error','timeout']){
 const events={},redirects=[];let timer;const ctx={location:{pathname:'/apps/pizza/',replace:x=>redirects.push(x)},document:{currentScript:{src:'https://example.test/shared/app-startup.js',getAttribute:()=> 'basic.html'},body:{},getElementById:()=>null,createElement:()=>({showModal(){}}),readyState:'complete'},window:{addEventListener:(e,f)=>events[e]=f},HTMLDialogElement:reason==='missing'?undefined:function(){},ResizeObserver:function(){},Promise,URL,fetch(){},setTimeout:f=>(timer=f,1),clearTimeout(){}};
 vm.runInNewContext(fs.readFileSync('shared/app-startup.js','utf8'),ctx);if(reason==='error'){events.error({message:'broken initialization'});events.load();}if(reason==='timeout')timer();if(reason==='normal'){ctx.window.AppStartup.ready();assert.equal(ctx.window.AppStartup.isReady(),true);assert.deepEqual(redirects,[]);}else assert.deepEqual(redirects,['basic.html'],reason);
}
console.log('PASS startup missing-feature, error and timeout redirect paths.');

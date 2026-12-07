const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
function setup(pointer,raw){
 const nodes=[],ids={},docEvents={},docOptions={},winEvents={},memory=new Map([['letseigo.app.paper-craft','FULL']]);if(raw)memory.set('letseigo.builder.basic.paper-craft.v1',JSON.stringify(raw));
 function node(){const n={children:[],attrs:{},style:{setProperty(){}},events:{},textContent:'',innerHTML:'',appendChild(x){x.parentNode=this;this.children.push(x)},setAttribute(k,v){this.attrs[k]=String(v)},getAttribute(k){return this.attrs[k]||null},addEventListener(k,f){this.events[k]=f},querySelectorAll(){return []},querySelector(){return {getBoundingClientRect:()=>({left:10,top:20,width:600,height:400})}},getBoundingClientRect(){return {left:10,top:20,width:600,height:400}}};nodes.push(n);return n;}
 const document={body:{getAttribute:()=> 'paper-craft'},documentElement:{},getElementById:id=>nodes.find(n=>n.id===id)||(ids[id]||(ids[id]=node())),createElement:node,querySelectorAll:s=>s==='[data-basic-item]'?nodes.filter(n=>n.attrs['data-basic-item']):[],addEventListener:(k,f,options)=>{docEvents[k]=f;docOptions[k]=options;}};
 const context={window:{PointerEvent:pointer?function(){}:undefined,addEventListener:(k,f)=>winEvents[k]=f},navigator:{language:'en'},document,localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v)}};vm.createContext(context);
 for(const file of ['shared/builder-basic-compat.js','apps/paper-craft/config.js','shared/paper-design.js','apps/paper-craft/background.js','shared/builder-basic-catalog.js','apps/paper-craft/basic-workspace.js'])vm.runInContext(fs.readFileSync(file,'utf8'),context);
 const ready=context.window.BasicBuilder.onReady;let api;context.window.BasicBuilder.onReady=a=>{api=a;ready(a)};vm.runInContext(fs.readFileSync('shared/builder-basic.js','utf8'),context);
 assert.equal(document.getElementById('basic-edit-tools').children.filter(n=>n.attrs['data-basic-action']).length,9,'editing tools mount in the static rail');
 const choice=id=>nodes.find(n=>n.attrs['data-basic-item']===id).onclick(),tool=id=>nodes.find(n=>n.attrs['data-basic-action']===id).onclick();
 const event=(item,x=310,y=220)=>({target:{getAttribute:k=>k==='data-basic-piece'?String(item.id):null},clientX:x,clientY:y,pointerId:1,button:0,preventDefault(){}});
 return {api,nodes,docEvents,docOptions,winEvents,memory,choice,tool,event,preview:ids['basic-preview'],key:'letseigo.builder.basic.paper-craft.v1',context,document};
}
for(const pointer of [true,false]){
 const s=setup(pointer);s.choice('N');s.choice('N');assert.equal(s.api.state.items.length,2);assert.equal(s.document.getElementById('basic-sentence').textContent,'I want 2 letter Ns.');
 let item=s.api.state.items[1],original=item.x;
 if(pointer){s.preview.events.pointerdown(s.event(item));s.docEvents.pointermove(s.event(item,350,260));s.docEvents.pointerup(s.event(item,350,260));}
 else{s.preview.events.touchstart({target:s.event(item).target,touches:[{identifier:2,clientX:310,clientY:220}],preventDefault(){}});s.docEvents.touchmove({touches:[{identifier:2,clientX:350,clientY:260}],preventDefault(){}});s.docEvents.touchend({changedTouches:[{identifier:2,clientX:350,clientY:260}],preventDefault(){}});}
 assert.equal(item.x,original+10,'letterboxed SVG uses smaller side for input');assert.equal(JSON.parse(s.memory.get(s.key)).items[1].x,item.x);
 original=item.x;
 if(pointer){s.preview.events.pointerdown(s.event(item));s.docEvents.pointermove(s.event(item,450,220));s.docEvents.pointercancel({pointerId:1});}
 else{s.preview.events.mousedown(s.event(item));s.docEvents.mousemove(s.event(item,450,220));s.winEvents.blur();}
 assert.equal(item.x,original,'cancel rolls back uncommitted drag');
 if(!pointer){s.preview.events.touchstart({target:s.event(item).target,touches:[{identifier:2,clientX:310,clientY:220}],preventDefault(){}});s.docEvents.touchmove({touches:[{identifier:2,clientX:450,clientY:220}],preventDefault(){}});s.docEvents.touchstart({touches:[{},{}]});assert.equal(item.x,original,'second finger cancels safely');}
 const size=item.size;s.tool('larger');assert.equal(item.size,size+3);s.tool('right');assert.equal(item.angle,15);s.tool('backward');assert.equal(s.api.state.items[0],item);s.tool('forward');assert.equal(s.api.state.items[1],item);s.tool('duplicate');assert.equal(s.api.state.items.length,3);s.tool('delete');assert.equal(s.api.state.items.length,2);
 const saved=JSON.parse(s.memory.get(s.key)),restored=setup(pointer,saved);assert.equal(JSON.stringify(restored.api.state.items),JSON.stringify(saved.items));assert.equal(s.memory.get('letseigo.app.paper-craft'),'FULL');
 s.api.state.items[0].x=NaN;const invalid=setup(pointer,{items:[{type:'INVALID'},s.api.state.items[0]],background:{color:'bad'}});assert.equal(invalid.api.state.items.length,1);assert.equal(invalid.api.state.items[0].x,50);assert.equal(invalid.api.state.background.color,'brown');
 s.document.getElementById('basic-reset').onclick();assert.equal(s.api.state.items.length,0);assert.equal(s.api.state.background.color,'brown');assert.equal(s.memory.get('letseigo.app.paper-craft'),'FULL');
 console.log('PASS Basic PLAY '+(pointer?'pointer':'touch/mouse')+': copies, plural letters, drag coordinates/commit/cancel, second-touch safety, tools, reload, invalid data and reset.');
}
const legacy=setup(false,{shapes:['triangle'],letters:['N'],pieceColors:{triangle:'blue'},background:{pattern:'dots',color:'pink'}});assert.equal(legacy.api.state.items.length,2);assert.equal(legacy.api.state.items[0].color,'blue');assert.equal(legacy.api.state.background.pattern,'dots');
console.log('PASS previous fixed Basic draft migrates to independent PLAY pieces without writing full-mode storage.');

{
 const s=setup(true);s.choice('circle');const item=s.api.state.items[0],initial=item.x;
 assert.equal(s.docOptions.pointerup,true,'release commits in capture phase');
 // Fast down/up must use release coordinates even without pointermove.
 s.preview.events.pointerdown(s.event(item));s.docEvents.pointerup(s.event(item,390,220));assert.equal(item.x,initial+20);
 s.preview.events.lostpointercapture({pointerId:1});assert.equal(item.x,initial+20,'normal release cannot undo the commit');
 // If capture disappears before up delivery, retain the visible dragged location.
 s.preview.events.pointerdown(s.event(item));s.docEvents.pointermove(s.event(item,350,220));s.preview.events.lostpointercapture({pointerId:99});assert.equal(item.x,initial+30);s.preview.events.lostpointercapture({pointerId:1});assert.equal(JSON.parse(s.memory.get(s.key)).items[0].x,initial+30);
 s.docEvents.pointerup(s.event(item,350,220));assert.equal(item.x,initial+30,'late release is harmless');
 // A second pointer cancellation must not cancel the primary drag.
 s.preview.events.pointerdown(s.event(item));s.docEvents.pointermove(s.event(item,350,220));s.docEvents.pointercancel({pointerId:99});assert.equal(item.x,initial+40);s.docEvents.pointercancel({pointerId:1});assert.equal(item.x,initial+30,'explicit primary cancellation still rolls back');
 console.log('PASS quick release without move, capture-phase commit, capture-loss persistence, late up and pointer-specific cancellation.');
}

{
 const s=setup(true);s.choice('circle');const item=s.api.state.items[0],pane=s.document.getElementById('basic-choices'),field=s.document.getElementById('basic-colors');pane.scrollTop=10;pane.scrollHeight=1500;pane.clientHeight=500;pane.getBoundingClientRect=()=>({top:20});field.getBoundingClientRect=()=>({top:400});s.context.window.getComputedStyle=()=>({overflowY:'auto'});
 s.preview.events.pointerdown(s.event(item));assert.equal(pane.scrollTop,10,'selection does not scroll during drag');s.docEvents.pointerup(s.event(item,350,220));assert.equal(pane.scrollTop,378,'release reveals editing/color controls in right pane');
 let reveals=0;s.context.window.getComputedStyle=()=>({overflowY:'visible'});field.scrollIntoView=()=>reveals++;s.preview.events.pointerdown(s.event(item));assert.equal(reveals,0);s.docEvents.pointerup(s.event(item));assert.equal(reveals,1,'stacked view reveals controls only after release');
 console.log('PASS selection reveals color controls after release, with pane-only scrolling in split layout.');
}

{
 const s=setup(true),field=s.document.getElementById('basic-group-shapes'),button={style:{}};field.querySelectorAll=()=>[button];s.context.window.getComputedStyle=node=>node===field?{paddingLeft:'0',paddingRight:'0'}:{fontSize:'14'};
 for(const [width,columns] of [[500,5],[400,4],[300,3],[200,2]]){field.clientWidth=width;s.api.render();assert.equal(button.style.width,'calc('+100/columns+'% - 8px)');}
 s.context.window.getComputedStyle=node=>node===field?{paddingLeft:'0',paddingRight:'0'}:{fontSize:'28'};field.clientWidth=500;s.api.render();assert.equal(button.style.width,'calc(50% - 8px)','enlarged text keeps wider cards');
 console.log('PASS choice columns adapt from actual panel width and enlarged text without container queries.');
}
{
 const s=setup(true);s.choice('triangle');s.choice('N');s.tool('larger');s.tool('right');s.tool('backward');s.api.state.items[0].color='pink';s.api.state.background={pattern:'dots',color:'purple'};s.api.save();const items=JSON.stringify(s.api.state.items),bg=JSON.stringify(s.api.state.background),selected=s.api.state.selected,button=s.document.getElementById('basic-reset');
 button.onclick();assert.equal(s.api.state.items.length,0);assert.equal(button.getAttribute('aria-label'),'Restore');assert.equal(JSON.parse(s.memory.get(s.key)).items.length,0,'cleared creation persists');
 button.onclick();assert.equal(JSON.stringify(s.api.state.items),items);assert.equal(JSON.stringify(s.api.state.background),bg);assert.equal(s.api.state.selected,selected);assert.equal(button.getAttribute('aria-label'),'Reset');
 button.onclick();s.choice('circle');assert.equal(button.getAttribute('aria-label'),'Reset','new creation replaces temporary recovery');button.onclick();button.onclick();assert.equal(s.api.state.items.length,1);assert.equal(s.api.state.items[0].type,'circle');
 button.onclick();s.api.state.background.pattern='stars';s.api.render();s.api.save();assert.equal(button.getAttribute('aria-label'),'Reset','background edit invalidates earlier recovery');
 button.onclick();assert.equal(button.getAttribute('aria-label'),'Restore','background-only creation can be recovered');button.onclick();assert.equal(s.api.state.background.pattern,'stars');
 const persisted=s.memory.get(s.key),render=s.context.window.BasicBuilder.render;let fail=true;s.context.window.BasicBuilder.render=function(state){if(fail){fail=false;throw Error('render failure');}return render(state);};button.onclick();assert.equal(button.getAttribute('aria-label'),'Restore');assert.equal(s.memory.get(s.key),persisted,'failed reset does not overwrite saved creation');s.api.save();assert.equal(s.memory.get(s.key),persisted,'writes pause until successful recovery');button.onclick();assert.equal(s.api.state.background.pattern,'stars');assert.equal(button.getAttribute('aria-label'),'Reset');assert.equal(s.memory.get('letseigo.app.paper-craft'),'FULL');
 console.log('PASS Basic Reset/Restore transforms/colors/order/selection/background, edit invalidation, background-only recovery and render-failure retry/save guard.');
}

{
 const s=setup(true);s.choice('N');const piece=s.api.state.items[0];assert.equal(piece.flip,false);s.tool('flip');assert.equal(piece.flip,true);assert.match(s.document.getElementById('basic-preview').innerHTML,/scale\(-1 1\)/);s.tool('duplicate');assert.equal(s.api.state.items[1].flip,true);
 const reload=setup(true,JSON.parse(s.memory.get(s.key)));assert.equal(reload.api.state.items[0].flip,true);const reset=reload.document.getElementById('basic-reset');reset.onclick();reset.onclick();assert.equal(reload.api.state.items[0].flip,true);reload.tool('flip');assert.equal(reload.api.state.items.filter(p=>p.id===reload.api.state.selected)[0].flip,false);
 const malformed=setup(false,{items:[{type:'N',flip:'yes'}]});assert.equal(malformed.api.state.items[0].flip,false);assert.equal(s.memory.get('letseigo.app.paper-craft'),'FULL');
 console.log('PASS Flip mirrors SVG, survives duplicate/reload/Reset-Restore and validates old/malformed drafts.');
}

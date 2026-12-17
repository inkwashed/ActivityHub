/* Map editing deliberately stays independent of the free-position food editor. */
(() => {
 const M=window.TownModel,A=window.TownArt,$=s=>document.querySelector(s),t=s=>window.ActivityHubI18n?.t(s)||s;
 let state=M.initial(),routeMode=false,hard=false,selected=0,dragging=false,save,recovery;
 let activeEndpoint='start';
 const voice={root:document,config:{toppings:M.places.map(label=>({label,countSingular:label,countPlural:M.pluralPlace(label)})),sauces:[]}};
 const announce=message=>{$('#announcement').textContent=t(message)};
 const nodeLabel=n=>n>=25?`${t('North side of tracks')}: ${Math.floor((n-25)/5)+1}, ${(n-25)%5+1}`:`${t('Street')} ${M.xy(n)[0]+1}, ${M.xy(n)[1]+1}`;
 const blockName=i=>`${String.fromCharCode(65+i%4)}${1+Math.floor(i/4)}`;
 const moves={up:-4,down:4,left:-1,right:1};
 function moveTarget(from,direction){
  if(from===null||!state.blocks[from])return null;
  const delta=moves[direction],to=from+delta;
  return to<0||to>=12||(Math.abs(delta)===1&&Math.floor(from/4)!==Math.floor(to/4))?null:to;
 }
 const canTrace=()=>state.destination!==null&&(state.startNode!==null||state.route.length>1);
 const directionIconPaths={
  straight:'M12 20V4 M6 10l6-6 6 6',
  'turn-left':'M18 20v-5a6 6 0 0 0-6-6H4 M9 4 4 9l5 5',
  'turn-right':'M6 20v-5a6 6 0 0 1 6-6h8 M15 4l5 5-5 5',
  bridge:'M3 16h18 M5 16c0-7 14-7 14 0 M3 20q2-2 4 0t4 0 4 0 4 0l2-1',
  tracks:'M8 3v18 M16 3v18 M5 6h14 M5 12h14 M5 18h14',
  'destination-left':'M5 5h7v14H5Z M9 12h.1 M21 12h-6 M18 9l-3 3 3 3',
  'destination-right':'M12 5h7v14h-7Z M15 12h.1 M3 12h6 M6 9l3 3-3 3'
 };
 function renderDirectionStep({icon,text}){
  const step=document.createElement('li');
  const content=document.createElement('span');
  content.className='town-route-step';
  const graphic=document.createElementNS('http://www.w3.org/2000/svg','svg');
  graphic.setAttribute('viewBox','0 0 24 24');
  graphic.setAttribute('aria-hidden','true');
  graphic.setAttribute('focusable','false');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',directionIconPaths[icon]);
  graphic.append(path);
  const label=document.createElement('span');
  label.textContent=text;
  content.append(graphic,label);
  step.append(content);
  return step;
 }
 let lastDirections;
 function sentence(){
  const steps=routeMode&&(canTrace()||state.route.length>1)?M.directionSteps(state,hard):[];
  const directions=steps.map(step=>step.text).join(' ');
  const list=$('#town-route-directions');
  list.hidden=!steps.length;
  $('#sentence').hidden=!list.hidden;
  if(directions!==lastDirections){
   list.replaceChildren(...steps.map(renderDirectionStep));
   lastDirections=directions;
  }
  const text=routeMode?directions||'Go straight for … blocks.':M.inventory(state.blocks);
  window.FoodBuilder.prototype.setSentence.call(voice,text);
 }
 function renderEndpoints(){
  const start=$('#route-start'),startArt=$('#route-start-art'),destination=$('#route-destination');
  const place=state.blocks[state.destination],hasStart=state.startNode!==null;
  start.setAttribute('aria-pressed',String(activeEndpoint==='start'));
  destination.setAttribute('aria-pressed',String(activeEndpoint==='destination'));
  if(hasStart){
   start.setAttribute('data-filled','');
   start.setAttribute('aria-label',`${t('Start')} · ${nodeLabel(state.startNode)}`);
  }else{
   start.removeAttribute('data-filled');
   start.removeAttribute('aria-label');
  }
  startArt.hidden=!hasStart;
  const art=$('#route-destination-art'),name=$('#route-destination-name');
  if(place)destination.setAttribute('data-filled','');else destination.removeAttribute('data-filled');
  art.hidden=name.hidden=!place;
  if(name.textContent!==(place||'')){art.innerHTML=place?A.icon(place):'';name.textContent=place||'';}
 }
 function render(){
  $('#advanced-mode').checked=hard;
  const heading=routeMode?'Give directions':'Build a landmark';
  $('#mode-heading').dataset.i18n=heading;$('#mode-heading').textContent=t(heading);
  $('#map-art').innerHTML=A.map(state,routeMode);
  const height=M.mapHeight(state.blocks);$('#town-map').style.aspectRatio=`720 / ${height}`;$('#town-map').style.setProperty('--town-ratio',720/height);
  [...$('#blocks').children].forEach((b,i)=>{const r=M.blockRect(i,state.blocks);b.style.cssText=`left:${r.x/7.2}%;top:${r.y/height*100}%;width:${r.width/7.2}%;height:${r.height/height*100}%`;});
  [...$('#nodes').children].forEach((b,n)=>{const [x,y]=M.point(n,state.blocks),isStart=n===state.startNode;b.hidden=!M.activeNode(n,state.blocks);b.setAttribute('aria-label',isStart?`${nodeLabel(n)} · ${t('Start')}`:nodeLabel(n));if(n===state.route.at(-1))b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');b.classList.toggle('car-node',n===state.route.at(-1)&&activeEndpoint!=='start');b.style.left=`${x/7.2}%`;b.style.top=`${y/height*100}%`;});
  const questionText=routeMode?`Where is the ${state.destination===null?'…':state.blocks[state.destination]}?`:'What do you have in your town?';
  if($('#question').textContent!==questionText)voice.pronunciation?.stop();
  $('#question').textContent=questionText;
  [...$('#blocks').children].forEach((b,i)=>{
   b.disabled=routeMode&&(!state.blocks[i]||activeEndpoint==='start');
   b.setAttribute('aria-pressed',String(i===(routeMode?state.destination:selected)));
   const label=`${blockName(i)}: ${state.blocks[i]||t('Empty block')}`;
   const role=routeMode&&i===state.destination?'Destination':null;
   b.setAttribute('aria-label',role?`${label} · ${t(role)}`:label);
   b.style.touchAction=!routeMode&&state.blocks[i]?'none':'auto';
  });
  $('#town-tools').hidden=routeMode;$('#nodes').hidden=!routeMode;$('#build-tools').hidden=routeMode;$('#route-tools').hidden=!routeMode;
  [...$('#place-options').children].forEach((b,i)=>{b.disabled=selected===null;b.setAttribute('aria-pressed',String(selected!==null&&state.blocks[selected]===M.places[i]));});
  $('#remove').disabled=selected===null||!state.blocks[selected];
  for(const direction of Object.keys(moves))$('#move-'+direction).disabled=moveTarget(selected,direction)===null;
  $('#duplicate').disabled=selected===null||!state.blocks[selected]||!state.blocks.includes(null);
  if(routeMode)renderEndpoints();
  $('#undo').disabled=state.route.length<2;
  $('#route-status').textContent=t(activeEndpoint==='start'?'Tap a street dot to choose Start.':
   !state.blocks.some(Boolean)?'Add places in BUILD to plan a route.':
   !canTrace()?'Tap a place on the map for Destination.':
   M.side(state.route,state.destination,state.facing,state.blocks)?'Destination reached!':
   'Follow the dots to a street beside your destination.');
  sentence();
  if(voice.pronunciation){$('#question').disabled=!(voice.pronunciation.available||voice.pronunciation.recording(questionText));voice.pronunciation.labels();}
  save?.flush();
 }
 function resetRoute(){state.startNode=state.destination=null;state.route=[M.defaultStart];state.facing=0;activeEndpoint='start';}
 $('#route-start-art').innerHTML=A.carIcon();
 M.places.forEach(name=>{const b=document.createElement('button');b.type='button';b.className='ah-choice';b.innerHTML=A.icon(name)+`<span>${name}</span>`;b.onclick=()=>{if(selected===null)return;state.blocks[selected]=name;selected=Math.min(selected+1,state.blocks.length-1);resetRoute();render()};$('#place-options').append(b)});
 for(let i=0;i<12;i++){
  const b=document.createElement('button');b.type='button';b.dataset.block=i;
  b.onclick=()=>{
   if(routeMode){
    if(activeEndpoint==='start')return;
    const next=M.selectDestination(state,i);
    if(next===state)return;
    state=next;
    if(state.startNode===null)activeEndpoint='start';
   }else selected=i;
   render();
  };
  $('#blocks').append(b);
 }
 // BUILD drag keeps the town unchanged until the drop, including station geometry.
 let pickup=null,suppressClick=false;
 function movePlace(from,to){const next=M.movePlace(state.blocks,from,to);if(next===state.blocks)return;state.blocks=next;selected=to;resetRoute();render();}
 function finishPickup(commit){
  if(!pickup)return;
  const p=pickup;pickup=null;p.ghost?.remove();
  [...$('#blocks').children].forEach(b=>b.classList.remove('drop-target','picked-up'));
  if(p.active){suppressClick=true;if(commit&&p.target!==null)movePlace(p.from,p.target);}
 }
 $('#blocks').addEventListener('dragstart',e=>e.preventDefault());
 $('#blocks').addEventListener('pointerdown',e=>{
  suppressClick=false;
  const b=e.target.closest('[data-block]');if(routeMode||!b||!state.blocks[+b.dataset.block]||!e.isPrimary||e.button!==0)return;
  e.preventDefault();b.focus({preventScroll:true});
  pickup={from:+b.dataset.block,id:e.pointerId,x:e.clientX,y:e.clientY,target:null,active:false};b.setPointerCapture(e.pointerId);
 });
 function updatePickup(e){
  const p=pickup;if(!p||p.id!==e.pointerId)return;
  if(!p.active&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<6)return;
  e.preventDefault();
  if(!p.active){p.active=true;p.ghost=document.createElement('div');p.ghost.className='town-drag-ghost';p.ghost.innerHTML=A.icon(state.blocks[p.from]);document.body.append(p.ghost);$('#blocks').children[p.from].classList.add('picked-up');}
  const box=$('#town-map').getBoundingClientRect();if(!Number.isFinite(box.width)||box.width<=0)return;const scale=box.width/720;
  p.ghost.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;width:${98*scale}px;height:${98*scale}px`;
  const x=(e.clientX-box.left)/scale,y=(e.clientY-box.top)/scale;
  p.target=null;let best=Infinity;
  if(x>=0&&x<=720&&y>=0&&y<=M.mapHeight(state.blocks))for(let i=0;i<12;i++){const r=M.blockRect(i,state.blocks),d=Math.hypot(x-r.x-r.width/2,y-r.y-r.height/2);if(d<best){best=d;p.target=i;}}
  [...$('#blocks').children].forEach((b,i)=>b.classList.toggle('drop-target',i===p.target));
 }
 window.addEventListener('pointermove',updatePickup);
 // Resolve even a fast down/up gesture before committing. Capture phase runs before
 // implicit pointer-capture release; losing capture alone is not a cancelled drop.
 window.addEventListener('pointerup',e=>{if(pickup?.id!==e.pointerId)return;updatePickup(e);finishPickup(true);},true);
 window.addEventListener('pointercancel',e=>{if(pickup?.id===e.pointerId)finishPickup(false);},true);
 window.addEventListener('blur',()=>finishPickup(false));
 $('#blocks').addEventListener('keydown',e=>{
  if(e.key==='Escape'){finishPickup(false);return;}
  const b=e.target.closest('[data-block]');if(routeMode||!b||!e.altKey)return;
  const from=+b.dataset.block,delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.key];
  if(!delta)return;e.preventDefault();const to=from+delta;
  if(to<0||to>=12||Math.abs(delta)===1&&Math.floor(from/4)!==Math.floor(to/4))return;
  movePlace(from,to);$('#blocks').children[to].focus();
 });
 $('#town-map').addEventListener('click',e=>{if(suppressClick&&e.detail!==0){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
 function visit(n){if(!canTrace()||!M.activeNode(n,state.blocks))return;const next=M.extend(state.route,n,state.facing,state.blocks);if(next!==state.route){state.route=next;if(M.side(next,state.destination,state.facing,state.blocks))dragging=false;render();}}
 function pickStart(n){state=M.selectStart(state,n);activeEndpoint='destination';render();}
 for(let n=0;n<M.nodeCount;n++){
  const b=document.createElement('button');b.type='button';b.dataset.node=n;
  b.onclick=e=>{if(routeMode&&e.detail===0){if(activeEndpoint==='start')pickStart(n);else visit(n);}};
  $('#nodes').append(b);
 }
 const map=$('#town-map');map.addEventListener('pointerdown',e=>{
  if(!routeMode||(!canTrace()&&activeEndpoint!=='start')||e.target.closest('[data-block]:not(:disabled)'))return;
  const r=map.getBoundingClientRect(),node=M.hitNode(e.clientX-r.left,e.clientY-r.top,r.width,r.height,state.blocks);
  if(node<0)return;
  e.preventDefault();
  if(activeEndpoint==='start'){pickStart(node);return;}
  dragging=true;map.setPointerCapture(e.pointerId);visit(node);
 });
 map.addEventListener('pointermove',e=>{if(!dragging)return;const r=map.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*720,y=(e.clientY-r.top)/r.height*M.mapHeight(state.blocks);let closest=-1,d=25;for(let n=0;n<M.nodeCount;n++){if(!M.activeNode(n,state.blocks))continue;const p=M.point(n,state.blocks),distance=Math.hypot(x-p[0],y-p[1]);if(distance<d){closest=n;d=distance}}if(closest>=0)visit(closest)});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])map.addEventListener(event,()=>dragging=false);
 map.addEventListener('click',e=>{if(!routeMode&&!e.target.closest('button')){selected=null;render()}});
 $('#mode-info').onclick=()=>$('#mode-help').showModal();
 $('#mode-help-close').onclick=()=>$('#mode-help').close();
 $('#mode-help').addEventListener('close',()=>$('#mode-info').focus());
 $('#advanced-mode').onchange=e=>{hard=e.target.checked;voice.pronunciation?.stop();render();save?.flush()};
 $('#route-mode').onchange=e=>{finishPickup(false);routeMode=e.target.checked;dragging=false;activeEndpoint=state.startNode===null?'start':'destination';voice.pronunciation?.stop();render()};
 for(const slot of ['start','destination'])$('#route-'+slot).onclick=()=>{activeEndpoint=slot;render()};
 $('#undo').onclick=()=>{if(state.route.length>1)state.route.pop();render()};
 for(const direction of Object.keys(moves))$('#move-'+direction).onclick=()=>{if(routeMode)return;const target=moveTarget(selected,direction);if(target!==null)movePlace(selected,target)};
 $('#duplicate').onclick=()=>{
  if(routeMode||selected===null||!state.blocks[selected])return;
  const target=state.blocks.indexOf(null);if(target<0)return;
  state.blocks[target]=state.blocks[selected];selected=target;resetRoute();render();
 };
 $('#remove').onclick=()=>{if(routeMode||selected===null||!state.blocks[selected])return;
  state.blocks[selected]=null;
  for(let i=selected-1;i>=0;i--)if(state.blocks[i]){selected=i;break;}
  resetRoute();render();
 };
 // Scope deletion to the workspace; native editing and modified shortcuts win.
 $('#builder').addEventListener('keydown',e=>{
  if(!['Delete','Backspace'].includes(e.key)||e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.target.isContentEditable||e.target.closest('input,textarea,select,[contenteditable],dialog'))return;
  if(routeMode||selected===null||!state.blocks[selected])return;
  e.preventDefault();if(e.repeat||pickup)return;
  const mapFocused=!!e.target.closest('[data-block]');
  $('#remove').onclick();
  if(mapFocused)$('#blocks').children[selected].focus({preventScroll:true});
 });
 $('#clear').onclick=()=>{if(routeMode)resetRoute();else{state=M.initial();selected=null;}render()};
 render();const storage={canSave:()=>recovery?.canSave()!==false,onRestoreError:()=>announce('Saved creation could not be opened. Reload to try again.'),capture:()=>({...state,hard}),restore:raw=>{hard=raw?.hard===true;state=M.restore(raw);render()}};save=window.ActivityAutosave.connect('my-town',window.ActivityAchievements?.builderAdapter('my-town',storage)||storage);
 recovery=window.BuilderReset.connect({button:$('#clear'),onError:()=>announce('Could not restore the creation. Please try Restore again.'),mode:()=>routeMode?'route':'build',capture:()=>({state,selected}),
  hasCreation:value=>routeMode?value.state.startNode!==null||value.state.destination!==null||value.state.route.length>1:value.state.blocks.some(Boolean),
  signature:value=>JSON.stringify(routeMode?value.state:value.state.blocks),
  clear:()=>{finishPickup(false);dragging=false;if(routeMode)resetRoute();else{state=M.initial();selected=null;}render()},
  restore:(value,key)=>{if(key==='route'){state.route=value.state.route;state.facing=value.state.facing;state.startNode=value.state.startNode;state.destination=value.state.destination;activeEndpoint=state.startNode===null?'start':'destination';}else{state=value.state;selected=value.selected;}render()},after:()=>save?.flush()});
 window.BuilderPhoto({appName:'My Town',builder:()=>state,imageSelector:'#town-photo',render:()=>A.map(state,routeMode),caption:'My town!'});
 document.addEventListener('activityhub:languagechange',render);
})();

window.AppStartup?.ready();

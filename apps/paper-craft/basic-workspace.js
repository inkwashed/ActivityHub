/* Reduced PLAY editor: SVG coordinates and touch/mouse input, no native DnD. */
(function(){
 var craft=window.PaperCraft,catalog=window.BasicBuilder;if(!craft||!craft.background||!catalog)return;
 var colors=Object.keys(craft.colors),byId={},api,target,colorButtons=[],backgroundButtons=[],pattern,tools={},drag=null,preview,revealAfterRender=false;
 craft.config.toppings.forEach(function(item){byId[item.id]=item;});
 var ja=/^ja/i.test(navigator.language||'');try{var preference=localStorage.getItem('letseigo.language');if(preference==='en'||preference==='ja')ja=preference==='ja';}catch(error){}
 function say(en,jp){return ja?jp:en;}
 function number(value,fallback){return typeof value==='number'&&isFinite(value)?value:fallback;}
 function clamp(value,min,max){return Math.max(min,Math.min(max,value));}
 function current(){return api.state.items.filter(function(item){return item.id===api.state.selected;})[0];}
 function defaults(state){state.items=[];state.selected=null;state.nextId=1;state.pieceColors={};state.background={pattern:'none',color:'brown'};}
 function sync(state){['shapes','letters'].forEach(function(group){state[group]=[];});state.items.forEach(function(item){var group=byId[item.type].category;if(state[group].indexOf(item.type)<0)state[group].push(item.type);});}
 catalog.restoreExtra=function(state,raw){
  var old=[].concat(state.shapes||[],state.letters||[]);defaults(state);state.background=craft.background.validate(raw&&raw.background);
  var seen={};if(raw&&Array.isArray(raw.items))raw.items.slice(0,120).forEach(function(item){if(!item||!Object.prototype.hasOwnProperty.call(byId,item.type))return;var id=number(item.id,0);if(id<1||id%1||id>1000000||seen[id])id=state.nextId;while(seen[id])id++;seen[id]=true;state.nextId=Math.max(state.nextId,id+1);state.items.push({id:id,type:item.type,x:clamp(number(item.x,50),0,100),y:clamp(number(item.y,50),0,100),size:clamp(number(item.size,22),8,70),angle:number(item.angle,0)%360,color:colors.indexOf(item.color)>=0?item.color:byId[item.type].color});});
  else old.forEach(function(id){var item=byId[id];if(!item)return;var color=raw&&raw.pieceColors&&raw.pieceColors[id];state.items.push({id:state.nextId++,type:id,x:item.x,y:item.y,size:item.size,angle:item.learnRotation||0,color:colors.indexOf(color)>=0?color:item.color});});
  state.selected=raw&&state.items.some(function(item){return item.id===raw.selected;})?raw.selected:null;sync(state);
 };
 catalog.resetExtra=function(state){cancel();defaults(state);};
 catalog.choose=function(state,group,item){
  cancel();if(state.items.length>=120){document.getElementById('basic-status').textContent=say('Your paper is full. Delete a piece to add another.','パーツがいっぱいです。削除してから追加してください。');return false;}
  var piece={id:state.nextId++,type:item.id,x:44+(state.items.length%5)*3,y:44+(state.items.length%4)*3,size:byId[item.id].creativeSize||22,angle:0,color:byId[item.id].color};state.items.push(piece);state.selected=piece.id;sync(state);revealAfterRender=true;
 };
 function transform(item){return 'translate('+item.x+' '+item.y+') rotate('+item.angle+')';}
 catalog.render=function(state){
  sync(state);var art=craft.background.markup(state.background,'basic-paper',{left:0,top:0,width:100,height:100});
  state.items.forEach(function(item){var svg=craft.art(item.type,item.color).replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');art+='<g id="basic-piece-'+item.id+'" data-basic-piece="'+item.id+'" role="button" tabindex="0" aria-label="'+byId[item.type].countSingular+'" aria-pressed="'+(state.selected===item.id)+'" transform="'+transform(item)+'"><g transform="translate('+(-item.size/2)+' '+(-item.size/2)+') scale('+item.size/100+')">'+svg+'</g><rect class="basic-piece-hit" x="'+(-item.size/2)+'" y="'+(-item.size/2)+'" width="'+item.size+'" height="'+item.size+'" fill="transparent" stroke="'+(state.selected===item.id?'var(--ah-selected-border,#346a94)':'none')+'" stroke-width=".6" stroke-dasharray="1 1"/></g>';});
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" preserveAspectRatio="xMidYMid meet">'+art+'</svg>';
 };
 catalog.sentence=function(state){var counts={},order=[];state.items.forEach(function(item){if(!counts[item.type]){counts[item.type]=0;order.push(item.type);}counts[item.type]++;});var words=order.map(function(id){var item=byId[id],n=counts[id];return n>1?n+' '+item.countPlural:(/^[aeiou]/i.test(item.countSingular)?'an ':'a ')+item.countSingular;});return 'I want '+(words.length?(words.length===1?words[0]:words.slice(0,-1).join(', ')+' and '+words[words.length-1]):'…')+'.';};
 function controls(){
  var piece=current(),value=api.state.selected;target.textContent='';var none=element('option',say('Select a piece','パーツを選ぶ'),target);none.value='';api.state.items.forEach(function(item,i){var option=element('option',(i+1)+'. '+byId[item.type].countSingular,target);option.value=String(item.id);});target.value=piece?String(value):'';target.disabled=!api.state.items.length;
  colorButtons.forEach(function(button){button.disabled=!piece;button.setAttribute('aria-pressed',String(!!piece&&piece.color===button.getAttribute('data-color')));});
  Object.keys(tools).forEach(function(key){tools[key].disabled=!piece;});if(piece){var index=api.state.items.indexOf(piece);tools.forward.disabled=index===api.state.items.length-1;tools.backward.disabled=index===0;tools.smaller.disabled=piece.size<=8;tools.larger.disabled=piece.size>=70;tools.duplicate.disabled=api.state.items.length>=120;}
  backgroundButtons.forEach(function(button){button.setAttribute('aria-pressed',String(api.state.background.color===button.getAttribute('data-color')));});pattern.value=api.state.background.pattern;
 }
 catalog.afterRender=function(){if(!api)return;if(revealAfterRender){revealAfterRender=false;revealColors();}preview.setAttribute('role','group');preview.setAttribute('aria-label',say('Your paper. Drag pieces to move them.','作品。パーツをドラッグして動かせます。'));controls();
  if(!preview.querySelectorAll)return;var box=preview.getBoundingClientRect(),side=Math.min(box.width,box.height),minimum=side>0?4400/side:16;
  Array.prototype.forEach.call(preview.querySelectorAll('[data-basic-piece]'),function(node){var item=api.state.items.filter(function(p){return String(p.id)===node.getAttribute('data-basic-piece');})[0],hit=node.querySelector('rect.basic-piece-hit'),size=Math.max(item.size,minimum);if(hit){hit.setAttribute('x',-size/2);hit.setAttribute('y',-size/2);hit.setAttribute('width',size);hit.setAttribute('height',size);}});
 };
 function element(tag,text,parent){var node=document.createElement(tag);if(text)node.textContent=text;if(parent)parent.appendChild(node);return node;}
 function refresh(){sync(api.state);api.render();api.save();}
 function nodeFor(item){return document.getElementById('basic-piece-'+item.id);}
 function paint(item){var node=nodeFor(item);if(node)node.setAttribute('transform',transform(item));}
 function revealColors(){
  if(!current())return;var field=document.getElementById('basic-colors'),pane=document.getElementById('basic-choices');
  if(window.getComputedStyle&&pane.scrollHeight>pane.clientHeight&&/auto|scroll/.test(window.getComputedStyle(pane).overflowY)){pane.scrollTop=Math.max(0,pane.scrollTop+field.getBoundingClientRect().top-pane.getBoundingClientRect().top-12);}
  else if(field.scrollIntoView)field.scrollIntoView();
 }
 function pick(id,reveal){api.state.selected=id;controls();if(reveal!==false)revealColors();if(preview.querySelectorAll)Array.prototype.forEach.call(preview.querySelectorAll('[data-basic-piece]'),function(node){var selected=Number(node.getAttribute('data-basic-piece'))===id;node.setAttribute('aria-pressed',String(selected));var hit=node.querySelector('rect.basic-piece-hit');if(hit)hit.setAttribute('stroke',selected?'var(--ah-selected-border,#346a94)':'none');});}
 function release(id){if(window.PointerEvent&&preview.releasePointerCapture)try{preview.releasePointerCapture(id);}catch(error){}}
 function cancel(){if(!drag)return;var prior=drag;drag=null;prior.item.x=prior.x;prior.item.y=prior.y;paint(prior.item);release(prior.id);}
 function point(x,y){var svg=preview.querySelector('svg'),box=svg.getBoundingClientRect(),side=Math.min(box.width,box.height);if(!(side>0))return null;return {x:(x-box.left-(box.width-side)/2)*100/side,y:(y-box.top-(box.height-side)/2)*100/side};}
 function pieceAt(node){while(node&&node!==preview){if(node.getAttribute&&node.getAttribute('data-basic-piece'))return Number(node.getAttribute('data-basic-piece'));node=node.parentNode;}return null;}
 function start(event,x,y,id){if(drag)return;var selected=pieceAt(event.target);pick(selected,false);if(selected===null)return;var piece=current(),p=point(x,y);if(!p)return;event.preventDefault();drag={item:piece,id:id,x:piece.x,y:piece.y,px:p.x,py:p.y};if(window.PointerEvent&&preview.setPointerCapture)try{preview.setPointerCapture(id);}catch(error){}}
 function move(event,x,y,id){if(!drag||drag.id!==id)return;var p=point(x,y);if(!p)return;event.preventDefault();drag.item.x=clamp(drag.x+p.x-drag.px,0,100);drag.item.y=clamp(drag.y+p.y-drag.py,0,100);paint(drag.item);}
 function finish(){if(!drag)return;var id=drag.id;drag=null;release(id);refresh();revealColors();}
 function edit(action){cancel();var item=current();if(!item)return;var index=api.state.items.indexOf(item);
  if(action==='larger'||action==='smaller')item.size=clamp(item.size+(action==='larger'?3:-3),8,70);
  if(action==='left'||action==='right')item.angle=(item.angle+(action==='left'?-15:15))%360;
  if(action==='delete'){api.state.items.splice(index,1);api.state.selected=api.state.items.length?api.state.items[Math.max(0,index-1)].id:null;}
  if(action==='forward'&&index<api.state.items.length-1){api.state.items.splice(index,1);api.state.items.splice(index+1,0,item);}
  if(action==='backward'&&index>0){api.state.items.splice(index,1);api.state.items.splice(index-1,0,item);}
  if(action==='duplicate'&&api.state.items.length<120){var copy={id:api.state.nextId++,type:item.type,x:clamp(item.x+4,0,100),y:clamp(item.y+4,0,100),size:item.size,angle:item.angle,color:item.color};api.state.items.push(copy);api.state.selected=copy.id;}
  refresh();if(action==='delete'){var next=current(),node=next&&nodeFor(next);if(node&&node.focus)node.focus();else if(target.focus)target.focus();}
 }
 function swatches(parent,palette,list,choose){var row=element('div','',parent);row.className='basic-color-grid';colors.forEach(function(name){var button=element('button','',row);button.type='button';button.className='ah-button basic-color';button.setAttribute('aria-label',name);button.setAttribute('data-color',name);button.style.setProperty('--basic-color',palette[name]);element('span','',button).setAttribute('aria-hidden','true');button.onclick=function(){cancel();choose(name);refresh();};list.push(button);});}
 catalog.onReady=function(controller){
  api=controller;preview=document.getElementById('basic-preview');document.getElementById('basic-help').textContent=say('Tap a shape or letter to add a copy. Drag to move it; use the buttons to resize, rotate, change layers or delete it. Basic creations save separately.','形や文字を押して追加し、ドラッグして動かします。ボタンで大きさ・向き・重なりを変えたり削除できます。作品は基本モード用に保存されます。');
  var panel=document.getElementById('basic-options'),field=element('fieldset','',panel);field.id='basic-colors';element('legend',say('Edit a piece','パーツの編集'),field);var label=element('label',say('Selected piece','選んだパーツ'),field);label.setAttribute('for','basic-color-piece');target=element('select','',field);target.id='basic-color-piece';target.onchange=function(){cancel();pick(Number(target.value)||null);};
  var toolbar=document.getElementById('basic-edit-tools');[['larger','Larger','larger'],['smaller','Smaller','smaller'],['left','Rotate left','rotate-left'],['right','Rotate right','rotate-right'],['duplicate','Duplicate','duplicate'],['forward','Move forward one layer','layer-up'],['backward','Move backward one layer','layer-down'],['delete','Delete','delete']].forEach(function(entry){var button=element('button','',toolbar);button.type='button';button.className='ah-button ah-button-icon';button.setAttribute('aria-label',entry[1]);button.title=entry[1];button.setAttribute('data-basic-action',entry[0]);var icon=element('img','',button);icon.src='../../shared/icons/'+entry[2]+'.svg';icon.alt='';button.onclick=function(){edit(entry[0]);};tools[entry[0]]=button;});swatches(field,craft.colors,colorButtons,function(name){var piece=current();if(piece)piece.color=name;});
  field=element('fieldset','',panel);field.id='basic-background';element('legend',say('Background','背景'),field);label=element('label',say('Pattern','模様'),field);label.setAttribute('for','basic-pattern');pattern=element('select','',field);pattern.id='basic-pattern';Object.keys(craft.background.patterns).forEach(function(id){var option=element('option',craft.background.patterns[id],pattern);option.value=id;});pattern.onchange=function(){cancel();api.state.background.pattern=pattern.value;refresh();};swatches(field,craft.background.colors,backgroundButtons,function(name){api.state.background.color=name;});
  if(window.PointerEvent){preview.addEventListener('pointerdown',function(e){if(e.isPrimary===false||e.button)return;start(e,e.clientX,e.clientY,e.pointerId);});document.addEventListener('pointermove',function(e){move(e,e.clientX,e.clientY,e.pointerId);},{passive:false});// Commit in capture phase before implicit capture release or other handlers.
  document.addEventListener('pointerup',function(e){if(drag&&drag.id===e.pointerId){move(e,e.clientX,e.clientY,e.pointerId);finish();}},true);
  document.addEventListener('pointercancel',function(e){if(drag&&drag.id===e.pointerId)cancel();},true);
  // Capture can end without a cancellation (including ordinary fast releases).
  // Keep the last painted position rather than treating that as an undo.
  preview.addEventListener('lostpointercapture',function(e){if(drag&&drag.id===e.pointerId)finish();});}
  else{preview.addEventListener('touchstart',function(e){if(e.touches.length!==1){cancel();return;}var t=e.touches[0];start(e,t.clientX,t.clientY,t.identifier);},{passive:false});document.addEventListener('touchstart',function(e){if(drag&&e.touches.length>1)cancel();},{passive:false});document.addEventListener('touchmove',function(e){if(!drag)return;for(var i=0;i<e.touches.length;i++){var t=e.touches[i];if(t.identifier===drag.id)move(e,t.clientX,t.clientY,t.identifier);}},{passive:false});document.addEventListener('touchend',function(e){if(!drag)return;for(var i=0;i<e.changedTouches.length;i++)if(e.changedTouches[i].identifier===drag.id){var t=e.changedTouches[i];move(e,t.clientX,t.clientY,t.identifier);finish();break;}});document.addEventListener('touchcancel',cancel);preview.addEventListener('mousedown',function(e){if(e.button)return;start(e,e.clientX,e.clientY,'mouse');});document.addEventListener('mousemove',function(e){move(e,e.clientX,e.clientY,'mouse');});document.addEventListener('mouseup',function(e){if(drag&&drag.id==='mouse'){move(e,e.clientX,e.clientY,'mouse');finish();}});}
  preview.addEventListener('keydown',function(e){var id=pieceAt(e.target);if(id===null)return;pick(id,false);var item=current(),directions={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]};if(directions[e.key]){e.preventDefault();item.x=clamp(item.x+directions[e.key][0],0,100);item.y=clamp(item.y+directions[e.key][1],0,100);paint(item);api.save();}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();edit('delete');}else if(e.key==='Enter'||e.key===' '){e.preventDefault();controls();revealColors();}});
  ['selectstart','dragstart','contextmenu'].forEach(function(name){preview.addEventListener(name,function(e){e.preventDefault();});});window.addEventListener('blur',cancel);window.addEventListener('resize',function(){cancel();api.render();});document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')cancel();});
 };
})();

/* Reduced activity with independent drafts; ordinary buttons and SVG, no dialogs. */
(function(){
 var app=document.body.getAttribute('data-basic-builder'),catalog=window.BasicBuilder,key=app==='parfait'?'letseigo.parfait.basic.v1':'letseigo.builder.basic.'+app+'.v1',state={},route=[];
 var status=document.getElementById('basic-status'),options=document.getElementById('basic-options'),preview=document.getElementById('basic-preview');
 var ja=/^ja/i.test(navigator.language||'');try{var language=localStorage.getItem('letseigo.language');if(language==='en'||language==='ja')ja=language==='ja';}catch(error){}
 function say(en,jp){return ja?jp:en;}
 document.documentElement.lang=ja?'ja':'en';
 document.getElementById('basic-help').textContent=say('Basic Mode: tap choices to add or remove them. This simplified activity has no dragging or photo export. Full-mode creations are saved separately.','基本モード：ボタンを押して選択・解除します。ドラッグや画像保存は使えません。通常モードの作品は別に保存されています。');
 if(!catalog){status.textContent=say('Choices could not load. Check your connection and reload.','読み込めませんでした。通信を確認して再読み込みしてください。');return;}
 document.getElementById('basic-title').textContent=catalog.title;
 document.getElementById('basic-question').textContent=catalog.question;
 Array.prototype.forEach.call(document.querySelectorAll('[data-ja]'),function(node){if(ja)node.textContent=node.getAttribute('data-ja');});
 Array.prototype.forEach.call(document.querySelectorAll('[data-ja-label]'),function(node){if(ja)node.setAttribute('aria-label',node.getAttribute('data-ja-label'));});
 var sentence=document.getElementById('basic-sentence');sentence.hidden=true;sentence.setAttribute('aria-hidden','true');sentence.setAttribute('aria-live','off');
 var reset=document.getElementById('basic-reset');reset.textContent=say('Reset basic creation','基本モードの作品をリセット');
 var raw=null;try{raw=JSON.parse(localStorage.getItem(key));}catch(error){}
 catalog.groups.forEach(function(group){var saved=raw&&raw[group.id];state[group.id]=Array.isArray(saved)?saved.filter(function(id){return group.items.some(function(item){return !item.empty&&item.id===id;});}):[];if(group.single)state[group.id]=state[group.id].slice(0,1);if(!state[group.id].length&&catalog.defaults&&catalog.defaults[group.id])state[group.id]=[catalog.defaults[group.id]];});
 if(catalog.restoreExtra)catalog.restoreExtra(state,raw);
 function save(){if(catalog.canSave&&catalog.canSave()===false)return;try{localStorage.setItem(key,JSON.stringify(state));status.textContent=say('Basic creation saved on this device.','基本モードの作品を保存しました。');}catch(error){status.textContent=say('Could not save. Keep this page open to keep your creation.','保存できませんでした。このページを開いたままにしてください。');}}
 function render(){
  var names=[],art='';catalog.groups.forEach(function(group){group.items.forEach(function(item){if(state[group.id].indexOf(item.id)<0)return;names.push(item.phrase||item.label);if(item.color&&!item.art&&!item.scoop)art+='<span class="basic-sauce" style="background:'+item.color+'" aria-hidden="true"></span>';else art+=item.scoop||item.art||'';});});
  preview.innerHTML=catalog.render?catalog.render(state):art;
  preview.setAttribute('role','img');preview.setAttribute('aria-label',names.length?names.join(', '):say('Your basic creation','基本モードの作品'));
  preview.className=app==='avatar'?'avatar-preview':catalog.town?'town-preview':'';
  document.getElementById('basic-sentence').textContent=app==='avatar'?'':catalog.prefix+(names.length?(names.length===1?names[0]:names.slice(0,-1).join(', ')+' and '+names[names.length-1]):'…')+'.';
  if(catalog.sentence)document.getElementById('basic-sentence').textContent=catalog.sentence(state);
  if(catalog.afterRender)catalog.afterRender(state);
  Array.prototype.forEach.call(document.querySelectorAll('[data-basic-item]'),function(button){button.setAttribute('aria-pressed',String(state[button.getAttribute('data-basic-group')].indexOf(button.getAttribute('data-basic-item'))!==-1));});
 }
 catalog.groups.forEach(function(group,index){var field=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=(index+1)+'. '+group.label;field.id='basic-group-'+group.id;field.appendChild(legend);group.items.forEach(function(item){if(item.empty)return;var button=document.createElement('button');button.type='button';button.className=catalog.choiceClass||'ah-button basic-choice';button.setAttribute('data-basic-group',group.id);button.setAttribute('data-basic-item',item.id);button.innerHTML=item.scoop||item.art||'';if(/^#[0-9a-f]{6}$/i.test(item.id)){var swatch=document.createElement('span');swatch.className='basic-swatch';swatch.style.background=item.id;button.appendChild(swatch);}var label=document.createElement('span');label.textContent=item.label;button.appendChild(label);button.onclick=function(){if(catalog.choose){if(catalog.choose(state,group,item)===false)return;render();save();return;}var at=state[group.id].indexOf(item.id);if(at<0){if(group.single)state[group.id]=[];state[group.id].push(item.id);}else if(!catalog.defaults)state[group.id].splice(at,1);render();save();};field.appendChild(button);});options.appendChild(field);});
 // Town's reduced route exercise is explicit phrase practice, not automatic routing.
 if(catalog.town){var directions=document.createElement('section');directions.id='basic-directions';var heading=document.createElement('h2');heading.textContent=say('Practice directions (not linked to the map)','道案内の練習（地図とは連動しません）');directions.appendChild(heading);var output=document.createElement('p');output.id='basic-route-text';output.lang='en';['Go straight for one block.','Go straight for two blocks.','Turn left.','Turn right.','Cross the bridge.','Cross the tracks.'].forEach(function(phrase){var button=document.createElement('button');button.type='button';button.className='ah-button';button.textContent=phrase;button.onclick=function(){route.push(phrase);output.textContent=route.join(' ');};directions.appendChild(button);});var undo=document.createElement('button');undo.type='button';undo.className='ah-button';undo.textContent=say('Undo','1つもどす');undo.onclick=function(){route.pop();output.textContent=route.join(' ');};directions.appendChild(undo);directions.appendChild(output);document.getElementById('basic-content').appendChild(directions);}
 reset.onclick=function(){catalog.groups.forEach(function(group){state[group.id]=catalog.defaults&&catalog.defaults[group.id]?[catalog.defaults[group.id]]:[];});if(catalog.resetExtra)catalog.resetExtra(state);route=[];var output=document.getElementById('basic-route-text');if(output)output.textContent='';render();save();};if(catalog.onReady)catalog.onReady({state:state,render:render,save:save});render();
})();

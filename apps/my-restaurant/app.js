/* Tap-first menu controller. Plain native controls also power independent Basic. */
(function(){
 var M=window.RestaurantModel,C=window.RestaurantCatalog,R=window.RestaurantRender,$=function(id){return document.getElementById(id);},basic=document.body.getAttribute('data-restaurant-basic')==='true';
 var state=M.initial(),cookTab='food',editSet='',pendingRemove=null,session,recovery,blocked=false,restoreFailed=false,resetSnapshot=null,imageRevision=0,serve=false,ticket=[],ticketRecovery=null;
 var setOpener='',autoSetPrice=true,listenVoice;
 var key=basic?'letseigo.builder.basic.my-restaurant.v1':'letseigo.app.my-restaurant';
 var menuSharing=!basic&&window.RestaurantMenuSharing,receivedMenu,invalidMenuLink=false;
 if(menuSharing){
  try{receivedMenu=menuSharing.read();}
  catch(error){invalidMenuLink=true;}
 }
 function t(s){return window.ActivityHubI18n?window.ActivityHubI18n.t(s):s;}
 function el(tag,text,cls){var n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
 function say(text){
  $('app-status').textContent=t(text);
  var routine=['Dish added. Set its price in Prices.','Dish removed.','Set removed.','Set saved. You can order it now.','Dish and affected sets removed.'];
  if(routine.indexOf(text)<0){$('app-message').textContent=t(text);$('app-message').dataset.message=text;$('app-message').hidden=false;}
 }
 function clone(){return M.copy(state);}
 function save(){if(session){session.flush();if(!restoreFailed&&adapter.canSave()){try{var stored=JSON.parse(localStorage.getItem(key));if(!stored||JSON.stringify(stored.value)!==JSON.stringify(clone()))say('Could not save on this device. Keep this page open.');}catch(e){say('Could not save on this device. Keep this page open.');}}}else if(basic&&!restoreFailed&&!blocked){try{localStorage.setItem(key,JSON.stringify({version:1,value:clone()}));}catch(e){say('Could not save on this device. Keep this page open.');}}}
 function translate(){if(window.ActivityHubI18n)window.ActivityHubI18n.apply();}
 function clearBasicExport(){
  imageRevision++;
  $('basic-image-panel').hidden=true;
  $('basic-image-preview').removeAttribute('src');
  $('open-image').removeAttribute('href');
  $('download-image').removeAttribute('href');
 }
 function refreshPreview(){
  $('menu-preview').innerHTML=R.svg(state);
  var font=state.design.font,ready=R.loadFont(font);
  if(ready)ready.then(function(){
   if(state.design.font===font)$('menu-preview').innerHTML=R.svg(state);
  },function(){});
  if(basic)clearBasicExport();
 }
 function changed(){ticketRecovery=null;if(resetSnapshot){resetSnapshot=null;$('clear').querySelector('span').dataset.i18n='Reset';}refreshPreview();if(serve)renderService(true);save();translate();}
 function iconButton(icon,label,action){var b=el('button',undefined,'ah-button ah-button-icon');b.type='button';b.setAttribute('aria-label',label);b.title=label;var img=el('img');img.src='../../shared/icons/'+icon+'.svg';img.alt='';b.appendChild(img);b.onclick=action;return b;}
 function foodImage(id){
  var img=el('img');
  img.alt='';
  img.src=C.imageSource(id);
  return img;
 }
 function foodGroup(parent,id,label,gridClass,count){
  var section=el('section',undefined,'food-category');
  var heading=el('h4',t(label)),grid=el('div',undefined,gridClass);
  heading.id=id;
  heading.setAttribute('data-i18n',label);
  section.setAttribute('aria-labelledby',id);
  if(count){
   var header=el('div',undefined,'food-category-header');
   header.appendChild(heading);
   header.appendChild(count);
   section.appendChild(header);
  }else section.appendChild(heading);
  section.appendChild(grid);
  parent.appendChild(section);
  return grid;
 }
 function renderCatalog(){
  var catalog=$('catalog');
  if(!catalog.firstChild){
   C.categories.forEach(function(category){
    var count=el('span',undefined,'food-category-count');
    count.id='food-category-count-'+category.id;
    var number=el('span');
    number.setAttribute('aria-hidden','true');
    count.appendChild(number);
    count.appendChild(el('span',undefined,'sr-only'));
    var choices=foodGroup(catalog,'food-category-'+category.id,category.label,'food-catalog',count);
    choices.setAttribute('lang','en');
    C.choices.filter(function(food){return food.category===category.id;}).forEach(function(food){
     var button=el('button',undefined,'ah-choice');
     button.id='food-choice-'+food.id;
     button.type='button';
     button.appendChild(foodImage(food.id));
     button.appendChild(el('span',food.name));
     button.onclick=function(){
      var existing=state.items.filter(function(item){return item.source.key===food.id;})[0];
      if(existing){beginRemove(existing.id);return;}
      var item=M.add(state,food.id);
      if(item){
       renderAll();
       changed();
       say('Dish added. Set its price in Prices.');
      }
     };
     choices.appendChild(button);
    });
   });
  }
  C.categories.forEach(function(category){
   var selected=M.categoryCount(state,category.id),max=M.maxPerCategory;
   var count=$('food-category-count-'+category.id);
   count.firstChild.textContent=selected+' / '+max;
   count.querySelector('.sr-only').textContent=t('{selected} of {max} selected').replace('{selected}',selected).replace('{max}',max);
   C.choices.filter(function(food){return food.category===category.id;}).forEach(function(food){
    var added=state.items.some(function(item){return item.source.key===food.id;});
    var button=$('food-choice-'+food.id);
    button.setAttribute('aria-label',t(added?'Remove dish':'Add dish')+': '+food.name);
    button.setAttribute('aria-pressed',added?'true':'false');
    button.disabled=!added&&selected>=max;
   });
  });
 }
 function parsePrice(value){return /^[0-9]{1,5}$/.test(value)?Number(value):null;}
 function beginRemove(id){
  var affected=M.affected(state,id);if(!affected.length){M.remove(state,id,true);renderAll();changed();say('Dish removed.');return;}
  pendingRemove=id;$('remove-description').textContent=t('These sets use this dish and will also be removed:')+' '+affected.map(function(x){return x.name;}).join(', ')+'.';$('remove-warning').hidden=false;$('confirm-remove').focus();
 }
 function selectedDishesIn(category){
  return state.items.filter(function(item){return C.find(item.source.key).category===category;});
 }
 function renderItems(){
  var list=$('menu-items');
  list.innerHTML='';
  if(!state.items.length)list.appendChild(el('p',t('No dishes yet. Pick a dish in Food.')));
  C.categories.forEach(function(category){
   var items=selectedDishesIn(category.id);
   if(!items.length)return;
   var rows=foodGroup(list,'price-category-'+category.id,category.label);
   items.forEach(function(item){
    var row=el('div',undefined,'price-row');
    row.appendChild(reorderHandle(item,items,rows,row,function(index){moveDish(item,category.id,index);}));
    row.appendChild(foodImage(item.source.key));
    row.appendChild(el('span',item.name,'dish-name'));
    var label=el('label'),priceLabel=t('Price (yen)')+': '+item.name;
    label.appendChild(el('span',priceLabel,'sr-only'));
    var input=el('input');
    input.type='text';input.inputMode='numeric';input.pattern='[0-9]{1,5}';input.maxLength=5;input.value=item.price;
    input.setAttribute('aria-label',priceLabel);
    input.oninput=function(){
     var price=parsePrice(input.value);
     input.setAttribute('aria-invalid',price===null?'true':'false');
     if(price===null){say('Enter a whole-yen price from 0 to 99,999.');return;}
     var message=$('app-message');
     if(message.dataset.message==='Enter a whole-yen price from 0 to 99,999.'){message.hidden=true;message.textContent='';}
     item.price=price;
     if(setEditorOpen())updateSetPrice();
     changed();
    };
    input.onblur=function(){
     if(parsePrice(input.value)===null){input.value=item.price;input.removeAttribute('aria-invalid');}
    };
    label.appendChild(input);
    row.appendChild(label);
    row.appendChild(iconButton('delete',t('Remove dish')+': '+item.name,function(){beginRemove(item.id);}));
    rows.appendChild(row);
   });
  });
 }
 function selectedSetMembers(){
  var inputs=document.querySelectorAll('#set-member-options input'),ids=[];
  for(var i=0;i<inputs.length;i++)if(inputs[i].checked)ids.push(inputs[i].value);
  return state.items.map(function(item){return item.id;}).filter(function(id){return ids.indexOf(id)>=0;});
 }
 function updateSetPrice(){
  var field=$('set-price');
  if(autoSetPrice)field.value=M.setTotal(state,selectedSetMembers());
  var overLimit=autoSetPrice&&!M.validPrice(Number(field.value));
  $('set-reset-price').disabled=autoSetPrice;
  $('set-price-limit').hidden=!overLimit;
  if(overLimit)field.setAttribute('aria-describedby','set-price-limit');
  else field.removeAttribute('aria-describedby');
 }
 function updateSetSelection(){
  var atLimit=selectedSetMembers().length>=M.maxSetItems;
  var inputs=document.querySelectorAll('#set-member-options input');
  for(var i=0;i<inputs.length;i++){
   var input=inputs[i];
   input.disabled=atLimit&&!input.checked;
   input.parentNode.className=input.disabled?'member-option member-option-disabled':'member-option';
  }
  updateSetPrice();
 }
 function renderSetMembers(selected){
  var options=$('set-member-options');options.innerHTML='';
  C.categories.forEach(function(category){
   var items=selectedDishesIn(category.id);
   if(!items.length)return;
   var group=el('div',undefined,'set-member-category'),title=el('p',t(category.label),'set-member-title');
   title.id='set-member-'+category.id;
   group.setAttribute('role','group');
   group.setAttribute('aria-labelledby',title.id);
   group.appendChild(title);
   var grid=el('div',undefined,'set-member-grid');
   items.forEach(function(item){
    var label=el('label',undefined,'member-option'),input=el('input'),name=el('span',item.name);
    input.type='checkbox';
    input.value=item.id;
    input.checked=selected.indexOf(item.id)>=0;
    input.onchange=function(){
     autoSetPrice=true;
     updateSetSelection();
    };
    name.lang='en';
    label.appendChild(input);
    label.appendChild(foodImage(item.source.key));
    label.appendChild(name);
    grid.appendChild(label);
   });
   group.appendChild(grid);
   options.appendChild(group);
  });
  updateSetSelection();
 }
 function setEditorOpen(){return basic?!$('set-form').hidden:$('set-dialog').open;}
 function showSetEditor(set,opener){
  editSet=set?set.id:'';
  setOpener=opener.id;
  var heading=$('set-editor-heading'),label=set?'Edit set':'New set';
  heading.dataset.i18n=label;
  heading.textContent=t(label);
  $('set-name').value=set?set.name:'';
  autoSetPrice=!set||set.price===M.setTotal(state,set.itemIds);
  $('set-price').value=set?set.price:0;
  $('set-status').hidden=true;
  $('set-status').textContent='';
  renderSetMembers(set?set.itemIds:[]);
  if(basic)$('set-form').hidden=false;
  else{
   $('set-dialog').showModal();
   $('set-editor-body').scrollTop=0;
  }
  $('set-name').focus();
 }
 function focusSetList(id){
  var target=$(id);
  (target&&!target.disabled?target:$('cook-sets-heading')).focus();
 }
 function setEditorClosed(){
  if(setOpener)focusSetList(setOpener);
  editSet='';
  setOpener='';
 }
 function closeSetEditor(restoreFocus){
  if(!setEditorOpen())return;
  if(!restoreFocus)setOpener='';
  if(basic){
   $('set-form').hidden=true;
   setEditorClosed();
  }else $('set-dialog').close();
 }
 function showSetError(message){
  var status=$('set-status');
  status.hidden=false;
  status.textContent=t(message);
  if(!basic)status.scrollIntoView({block:'nearest'});
 }
 function removeSet(set){
  var index=state.sets.indexOf(set);
  state.sets.splice(index,1);
  if(editSet===set.id)closeSetEditor(false);
  renderAll();
  changed();
  say('Set removed.');
  var next=state.sets[index]||state.sets[index-1];
  focusSetList(next?'remove-'+next.id:'add-set');
 }
 function moveEntry(entries,entry,index){
  var from=entries.indexOf(entry);
  if(from<0||index<0||index>=entries.length||index===from)return false;
  entries.splice(from,1);
  entries.splice(index,0,entry);
  return true;
 }
 function finishReorder(entry,index){
  changed();
  $('app-status').textContent=t('{name} moved to position {position}.')
   .replace('{position}',index+1).replace('{name}',function(){return entry.name;});
  $('reorder-'+entry.id).focus();
 }
 function moveSet(set,index){
  if(!moveEntry(state.sets,set,index))return;
  renderSets();
  finishReorder(set,index);
 }
 function moveDish(item,category,index){
  var dishes=selectedDishesIn(category);
  var slots=dishes.map(function(dish){return state.items.indexOf(dish);});
  if(!moveEntry(dishes,item,index))return;
  slots.forEach(function(slot,i){state.items[slot]=dishes[i];});
  renderItems();
  if(setEditorOpen())renderSetMembers(selectedSetMembers());
  finishReorder(item,index);
 }
 function reorderHandle(entry,group,list,row,move){
  var index=group.indexOf(entry),drag=null,marker=null;
  var handle=iconButton('drag-handle',t(entry.source?'Reorder dish':'Reorder set')+': '+entry.name,function(){
   handle.focus();
  });
  handle.id='reorder-'+entry.id;
  handle.className+=' reorder-handle';
  handle.disabled=group.length<2;
  handle.setAttribute('aria-keyshortcuts','ArrowUp ArrowDown');
  handle.onkeydown=function(event){
   if(event.key!=='ArrowUp'&&event.key!=='ArrowDown')return;
   event.preventDefault();
   move(index+(event.key==='ArrowUp'?-1:1));
  };

  function markDrop(y){
   var rows=Array.prototype.filter.call(list.children,function(candidate){return candidate!==row;});
   var to=0;
   for(;to<rows.length;to++){
    var rect=rows[to].getBoundingClientRect();
    if(y<rect.top+rect.height/2)break;
   }
   if(marker)marker.removeAttribute('data-reorder-drop');
   drag.to=to;
   marker=to===index?null:rows[Math.min(to,rows.length-1)];
   if(marker)marker.setAttribute('data-reorder-drop',to===rows.length?'after':'before');
  }
  function stopDrag(){
   if(drag)cancelAnimationFrame(drag.frame);
   if(marker)marker.removeAttribute('data-reorder-drop');
   row.removeAttribute('data-reorder-source');
   marker=null;
   drag=null;
  }
  function scrollDrag(){
   if(!row.getClientRects().length){stopDrag();return;}
   var scroller=basic?document.querySelector('.basic-content'):$('create-options');
   var rect=scroller.getBoundingClientRect(),edge=32;
   var top=Math.max(0,rect.top),bottom=Math.min(window.innerHeight,rect.bottom);
   var previous=scroller.scrollTop,bounds=list.getBoundingClientRect();
   if(drag.y<top+edge&&bounds.top<top)scroller.scrollTop-=8;
   else if(drag.y>bottom-edge&&bounds.bottom>bottom)scroller.scrollTop+=8;
   if(scroller.scrollTop!==previous)markDrop(drag.y);
   drag.frame=requestAnimationFrame(scrollDrag);
  }
  handle.onpointerdown=function(event){
   if(drag||event.button!==0||event.isPrimary===false||!handle.setPointerCapture)return;
   handle.setPointerCapture(event.pointerId);
   drag={id:event.pointerId,start:event.clientY,y:event.clientY,to:index,active:false};
  };
  handle.onpointermove=function(event){
   if(!drag||drag.id!==event.pointerId)return;
   if(!drag.active){
    if(Math.abs(event.clientY-drag.start)<6)return;
    drag.active=true;
    row.setAttribute('data-reorder-source','');
    drag.frame=requestAnimationFrame(scrollDrag);
   }
   drag.y=event.clientY;
   markDrop(drag.y);
  };
  handle.onpointerup=function(event){
   if(!drag||drag.id!==event.pointerId)return;
   if(drag.active)markDrop(event.clientY);
   var to=drag.to;
   stopDrag();
   move(to);
  };
  handle.onpointercancel=handle.onlostpointercapture=function(event){
   if(drag&&drag.id===event.pointerId)stopDrag();
  };
  return handle;
 }
 function renderSets(){
  var canAdd=state.items.length>=2&&state.sets.length<M.maxSets;
  $('add-set').disabled=!canAdd;
  var note=$('set-list-note'),message='';
  if(state.items.length<2)message=t('Add at least two dishes in Food to make a set.');
  else if(!canAdd)message=t('You can make up to four sets. Edit or remove a set first.');
  else if(!state.sets.length)message=t('No sets yet.');
  note.textContent=message;
  note.hidden=!message;
  if(setEditorOpen())renderSetMembers(selectedSetMembers());
  var list=$('set-list');list.innerHTML='';
  state.sets.forEach(function(set){
   var summary=el('li',undefined,'set-summary'),info=el('div',undefined,'set-summary-info');
   var handle=reorderHandle(set,state.sets,list,summary,function(index){moveSet(set,index);});
   var title=el('strong',set.name+' · ¥'+set.price);
   var members=el('ul',undefined,'set-summary-dishes');
   members.setAttribute('role','list');
   M.members(state,set).forEach(function(item){
    var dish=el('li');
    dish.appendChild(foodImage(item.source.key));
    dish.appendChild(el('span',item.name));
    members.appendChild(dish);
   });
   info.lang='en';
   info.appendChild(title);
   info.appendChild(members);
   summary.appendChild(handle);
   summary.appendChild(info);
   var actions=el('div',undefined,'set-row-actions');
   var edit=iconButton('pen',t('Edit set')+': '+set.name,function(){showSetEditor(set,edit);});
   edit.id='edit-'+set.id;
   if(!basic){
    edit.setAttribute('aria-haspopup','dialog');
    edit.setAttribute('aria-controls','set-dialog');
   }
   var remove=iconButton('delete',t('Remove set')+': '+set.name,function(){removeSet(set);});
   remove.id='remove-'+set.id;
   actions.appendChild(edit);
   actions.appendChild(remove);
   summary.appendChild(actions);
   list.appendChild(summary);
  });
 }
 function entries(){return state.items.concat(state.sets);}
 function orderPhrase(item,quantity){
  var food=item.source&&C.find(item.source.key);
  if(food&&item.name===food.name){
   if(quantity===1)return food.singular;
   return quantity+' '+(food.plural||'orders of '+food.name);
  }
  var name=item.name;
  if(quantity>1){
   name=name.replace(/^(?:a|an|the)\s+/i,'');
   return quantity+' '+name+(/\b(?:set|meal|combo)$/i.test(name)?'s':'');
  }
  if(/^(?:a|an|the)\s+/i.test(name))return name;
  return (/^[aeiou]/i.test(name)?'an ':'a ')+name;
 }
 function renderListen(){
  var options=entries();
  var names=ticket.map(function(row){
   var item=options.filter(function(entry){return entry.id===row.id;})[0];
   return orderPhrase(item,row.quantity);
  });
  var list=names.length<3?names.join(' and '):names.slice(0,-1).join(', ')+', and '+names[names.length-1];
  var sentence=list?'I’d like '+list+'.':'';
  $('listen-empty').hidden=!!sentence;
  if(listenVoice){
   listenVoice.render(sentence,[]);
   if(!sentence)listenVoice.button.disabled=true;
  }else if($('order-sentence').textContent!==sentence)$('order-sentence').textContent=sentence;
 }
 function validTicket(){var before=ticket.length;ticket=ticket.filter(function(row){return entries().some(function(x){return x.id===row.id;});});if(before!==ticket.length)say('Unavailable dishes were removed from the current order.');}
 function orderTotal(){var total=0;ticket.forEach(function(row){var item=entries().filter(function(x){return x.id===row.id;})[0];if(item)total+=item.price*row.quantity;});return total;}
 function captureExport(){
  var title=$(basic?'image-heading':'share-title'),image=$(basic?'basic-image-preview':'menu-photo');
  var titleKey=serve?'Your receipt':'Your menu',altKey=serve?'Your restaurant receipt':'Your complete restaurant menu';
  title.setAttribute('data-i18n',titleKey);
  title.textContent=t(titleKey);
  image.setAttribute('data-i18n-alt',altKey);
  image.setAttribute('alt',t(altKey));
  $(basic?'download-image':'download-photo').download=serve?'my-restaurant-receipt.png':'my-restaurant-menu.png';
  if(!serve)return {artwork:clone(),receipt:false};
  var options=entries();
  var rows=ticket.map(function(row){
   var item=options.filter(function(entry){return entry.id===row.id;})[0];
   return {name:item.name,quantity:row.quantity,subtotal:item.price*row.quantity};
  });
  return {receipt:true,artwork:{name:state.name,design:M.copy(state.design),rows:rows,total:orderTotal()}};
 }
 function renderExport(snapshot,done,fail){
  R.canvas(snapshot.artwork,done,fail,snapshot.receipt?R.receiptSvg:R.svg);
 }
 function changeQuantity(id,delta,fromRegister){
  ticketRecovery=null;
  var row=ticket.filter(function(x){return x.id===id;})[0];
  if(row)row.quantity=Math.max(0,Math.min(99,row.quantity+delta));
  else if(delta>0){
   row={id:id,quantity:1};
   ticket.push(row);
  }
  ticket=ticket.filter(function(x){return x.quantity>0;});
  renderService();
  if(fromRegister&&!basic){
   var lines=$('order-lines'),receipt=lines.parentElement;
   if(receipt.scrollHeight>receipt.clientHeight){
    var line=lines.children[ticket.indexOf(row)].getBoundingClientRect();
    var pane=receipt.getBoundingClientRect();
    if(line.top<pane.top)receipt.scrollTop+=line.top-pane.top-8;
    else if(line.bottom>pane.bottom)receipt.scrollTop+=line.bottom-pane.bottom+8;
   }
  }
 }
 function renderOrderCatalog(){
  var catalog=$('order-catalog');
  catalog.innerHTML='';
  if(!state.items.length)catalog.appendChild(el('p',t('No dishes yet. Pick a dish in Food.'),'hint'));
  function addGroup(id,label,items){
   if(!items.length)return;
   var gridClass=id==='sets'?'order-category-grid order-sets-grid':'order-category-grid';
   var grid=foodGroup(catalog,'order-category-'+id,label,gridClass);
   items.forEach(function(item){
    var button=el('button',undefined,'ah-choice'),price='¥'+item.price;
    button.type='button';
    button.title=item.name+' · '+price;
    button.setAttribute('aria-label',t('Add to order')+': '+button.title);
    if(item.source)button.appendChild(foodImage(item.source.key));
    else{
     var pictures=el('span',undefined,'order-set-art'),members=M.members(state,item).slice(0,5);
     members.forEach(function(dish){pictures.appendChild(foodImage(dish.source.key));});
     button.appendChild(pictures);
    }
    button.appendChild(el('span',price,'order-card-price'));
    button.onclick=function(){changeQuantity(item.id,1,true);};
    grid.appendChild(button);
   });
  }
  C.categories.forEach(function(category){
   addGroup(category.id,category.label,selectedDishesIn(category.id));
  });
  addGroup('sets','Sets',state.sets);
 }
 function renderService(refreshCatalog){
  if(basic)clearBasicExport();
  validTicket();
  if(refreshCatalog)renderOrderCatalog();
  var lines=$('order-lines'), options=entries();
  lines.innerHTML='';
  if(!ticket.length)lines.appendChild(el('p',t('No items in this order.'),'hint'));
  ticket.forEach(function(row,index){
   var item=options.filter(function(x){return x.id===row.id;})[0];
   var line=el('div',undefined,'ticket-line');
   var label=el('span',item.name,'ticket-label');
   label.lang='en';
   var subtotal=el('span','¥'+(item.price*row.quantity),'ticket-subtotal');
   var controls=el('div',undefined,'ticket-controls');
   function adjust(delta,button){
    var restoreFocus=document.activeElement===button;
    changeQuantity(row.id,delta);
    if(!restoreFocus)return;
    if(!ticket.length){$('clear-order').focus();return;}
    var next=lines.children[Math.min(index,ticket.length-1)].querySelectorAll('button');
    (delta>0&&!next[1].disabled?next[1]:next[0]).focus();
   }
   var minus=iconButton('smaller',t('One fewer')+': '+item.name,function(){adjust(-1,this);});
   var plus=iconButton('larger',t('One more')+': '+item.name,function(){adjust(1,this);});
   plus.disabled=row.quantity>=99;
   controls.appendChild(minus);
   controls.appendChild(el('span',String(row.quantity),'ticket-quantity'));
   controls.appendChild(plus);
   line.appendChild(label);
   line.appendChild(subtotal);
   line.appendChild(controls);
   lines.appendChild(line);
  });
  $('order-total').textContent=t('Total')+': ¥'+orderTotal();$('clear-order').querySelector('span').textContent=t(ticketRecovery?'Restore order':'Clear order');$('clear-order').querySelector('span').dataset.i18n=ticketRecovery?'Restore order':'Clear order';
  renderListen();
 }
 function showCookTab(key,focus){
  cookTab=key;var tabs=document.querySelectorAll('[data-cook-tab]');
  for(var i=0;i<tabs.length;i++){var active=tabs[i].getAttribute('data-cook-tab')===key;tabs[i].setAttribute('aria-pressed',active?'true':'false');if(active&&focus)tabs[i].focus();}
  var panels=document.querySelectorAll('.cook-panel');for(var j=0;j<panels.length;j++)panels[j].hidden=!basic&&panels[j].id!=='cook-'+key;
 }
 function buildPaperChoices(){
  function add(container,key,value,label){
   var button=el('button',undefined,'ah-choice');
   button.type='button';
   button.setAttribute('data-design-key',key);
   button.setAttribute('data-design-value',value);
   button.setAttribute('data-i18n-aria-label',label);
   button.setAttribute('data-i18n-title',label);
   $(container).appendChild(button);
  }
  Object.keys(PaperDesign.patterns).forEach(function(pattern){
   add('design-patterns','pattern',pattern,PaperDesign.patterns[pattern]);
  });
  Object.keys(PaperDesign.colors).forEach(function(color){
   add('design-colors','paper',color,color.charAt(0).toUpperCase()+color.slice(1));
  });
  Object.keys(PaperDesign.frames).forEach(function(frame){
   add('design-frames','border',frame,PaperDesign.frames[frame]);
  });
 }
 function paperSample(pattern,color,prefix){
  var box={left:0,top:0,width:32,height:32};
  return '<svg viewBox="0 0 32 32" aria-hidden="true">'+PaperDesign.background({pattern:pattern,color:color},prefix,box)+'</svg>';
 }
 function refreshDesign(){
  var design=state.design,buttons=document.querySelectorAll('[data-design-key]');
  var frameColor=R.paperPalette(design.paper).heading;
  for(var i=0;i<buttons.length;i++){
   var button=buttons[i],key=button.getAttribute('data-design-key'),value=button.getAttribute('data-design-value');
   button.setAttribute('aria-pressed',design[key]===value?'true':'false');
   if(key==='paper'){
    button.innerHTML='<span class="design-swatch" aria-hidden="true" style="background:'+PaperDesign.colors[value]+'"></span>';
   }else if(key==='pattern'){
    button.innerHTML='<span class="design-pattern-sample">'+paperSample(value,design.paper,'restaurant-sample-'+value)+'</span>';
   }else if(key==='border'){
    button.innerHTML='<svg class="design-frame-sample" viewBox="0 0 150 120" aria-hidden="true">'+
     '<rect x="8" y="8" width="134" height="104" rx="5" fill="'+PaperDesign.colors[design.paper]+'"/>'+
     PaperDesign.frame(value,150,120,frameColor)+'</svg>';
   }
  }
 }
 function renderMode(){
  $('builder').setAttribute('data-mode',serve?'serve':'cook');$('listen-panel').hidden=!serve;var listenLink=$('basic-listen-link');if(listenLink)listenLink.hidden=!serve;
  $('cook-tabs').hidden=serve;showCookTab(cookTab,false);$('restaurant-name').hidden=serve;$('serve-mode').checked=serve;$('cook-tools').hidden=serve;$('serve-tools').hidden=!serve;$('clear').hidden=serve;$('clear-order').hidden=!serve;$('create-label').hidden=serve;$('order-total').hidden=!serve;
  var nameControls=$('restaurant-name-controls');if(nameControls)nameControls.hidden=serve;
  if(serve)renderService(true);
  else{
   if(basic)clearBasicExport();
   if(listenVoice)listenVoice.stop();
  }
  translate();
 }
 function renderAll(){
  $('restaurant-name').value=state.name;$('remove-warning').hidden=true;pendingRemove=null;renderCatalog();renderItems();renderSets();refreshPreview();refreshDesign();renderMode();translate();
 }
 var cookTabs=document.querySelectorAll('[data-cook-tab]');
 for(var tab=0;tab<cookTabs.length;tab++){cookTabs[tab].onclick=function(){showCookTab(this.getAttribute('data-cook-tab'),false);};cookTabs[tab].onkeydown=function(event){var keys=['food','prices','sets','design'],index=keys.indexOf(this.getAttribute('data-cook-tab'));if(event.key==='ArrowRight'||event.key==='ArrowLeft'||event.key==='Home'||event.key==='End'){event.preventDefault();index=event.key==='Home'?0:event.key==='End'?3:(index+(event.key==='ArrowRight'?1:3))%4;showCookTab(keys[index],true);}};}
 buildPaperChoices();
 var designButtons=document.querySelectorAll('[data-design-key]');for(var d=0;d<designButtons.length;d++)designButtons[d].onclick=function(){state.design[this.getAttribute('data-design-key')]=this.getAttribute('data-design-value');refreshDesign();changed();};
 $('serve-mode').onchange=function(){serve=this.checked;renderMode();};
 $('clear-order').onclick=function(){if(ticketRecovery){ticket=M.copy(ticketRecovery);ticketRecovery=null;}else if(ticket.length){ticketRecovery=M.copy(ticket);ticket=[];}renderService();};
 $('restaurant-name').oninput=function(){state.name=this.value.trim().slice(0,60)||'My Restaurant';changed();};
 $('add-set').onclick=function(){showSetEditor(null,this);};
 $('set-editor-close').onclick=function(){closeSetEditor(true);};
 $('set-price').oninput=function(){
  autoSetPrice=parsePrice(this.value)===M.setTotal(state,selectedSetMembers());
  updateSetPrice();
 };
 $('set-reset-price').onclick=function(){
  autoSetPrice=true;
  $('set-price').focus();
  updateSetPrice();
 };
 if(!basic){
  $('set-editor-cancel').onclick=function(){closeSetEditor(true);};
  $('set-dialog').addEventListener('close',setEditorClosed);
 }
 $('confirm-remove').onclick=function(){if(pendingRemove){M.remove(state,pendingRemove,true);closeSetEditor(false);renderAll();changed();say('Dish and affected sets removed.');}};
 $('cancel-remove').onclick=function(){pendingRemove=null;$('remove-warning').hidden=true;if(!basic)$('cook-tab-'+cookTab).focus();else $('restaurant-name').focus();};
 $('set-form').onsubmit=function(event){
  event.preventDefault();
  var ids=selectedSetMembers(),price=parsePrice($('set-price').value),name=$('set-name').value;
  if(!M.validSetSize(ids.length)||price===null||!name.trim()){
   showSetError('Name the set, choose 2 to 5 dishes, and enter a whole-yen price.');
   return;
  }
  var set;
  try{set=M.set(state,{id:editSet,name:name,price:price,itemIds:ids});}
  catch(e){
   showSetError('You can make up to four sets. Edit or remove a set first.');
   return;
  }
  renderSets();
  if($('add-set').disabled&&setOpener==='add-set')setOpener='edit-'+set.id;
  closeSetEditor(true);
  changed();
  say('Set saved. You can order it now.');
 };
 var adapter={capture:clone,restore:function(raw){state=M.restore(raw);renderAll();},canSave:function(){return !blocked&&(!recovery||recovery.canSave());},onRestoreError:function(){restoreFailed=true;say('Saved menu could not be opened. Reload to try again.');},onSave:function(){try{if(!localStorage.getItem(key))say('Could not save on this device. Keep this page open.');}catch(e){say('Could not save on this device. Keep this page open.');}}};
 if(basic){try{var raw=localStorage.getItem(key);if(raw){var data=JSON.parse(raw);if(data.version!==1)throw Error('Version');state=M.restore(data.value);}}catch(e){restoreFailed=true;say('Saved menu could not be opened. Reload to try again.');}}
 if(!basic&&window.BuilderPronunciation){
  try{
   listenVoice=new window.BuilderPronunciation($('order-sentence'));
   $('listen-header').appendChild(listenVoice.button);
  }catch(error){
   console.warn('Pronunciation unavailable; the order text remains usable.',error);
  }
 }
 if(!basic&&window.BuilderListenCollapse){
  const listen=$('listen-header'),sentence=$('builder-listen-sentence');
  window.BuilderListenCollapse($('builder'),listen,sentence);
  if(typeof ResizeObserver==='function'){
   const column=listen.parentElement.parentElement;
   window.BuilderPanePriority({
    column,create:column.querySelector('.create-panel > .builder-panel-header'),
    options:column.querySelector('.builder-options-scroll'),
    actions:column.querySelector('.restaurant-actions'),listen,sentence
   });
  }
 }
 if(receivedMenu){state=receivedMenu;serve=true;}
 renderAll();
 if(!basic){
  $('restaurant-info').onclick=function(){$('restaurant-help').showModal();};
  $('restaurant-help-close').onclick=function(){$('restaurant-help').close();};
  $('restaurant-help').addEventListener('close',function(){$('restaurant-info').focus();});
  if(!receivedMenu)session=window.ActivityAutosave.connect('my-restaurant',adapter);
  if(menuSharing)menuSharing.connect({snapshot:clone,received:!!receivedMenu,key:key});
  if(invalidMenuLink)say('This menu link could not be opened.');
  recovery=window.BuilderReset.connect({button:$('clear'),mode:function(){return 'menu';},capture:clone,restore:function(raw){state=M.restore(raw);closeSetEditor(false);renderAll();},clear:function(){state=M.empty();closeSetEditor(false);renderAll();},hasCreation:function(raw){return raw.items.length>0||raw.sets.length>0||raw.name!=='My Restaurant'||JSON.stringify(raw.design)!==JSON.stringify(M.empty().design);},after:save,onError:function(){say('Could not restore the menu. Try Restore again.');}});
  window.BuilderPhoto({appName:'My Restaurant',builder:captureExport,imageSelector:'#menu-photo',canvas:function(snapshot){
   return new Promise(function(resolve,reject){renderExport(snapshot,resolve,reject);});
  }});
  window.AppStartup.ready();
 }else{
  $('clear').onclick=function(){try{if(resetSnapshot){state=M.restore(resetSnapshot);resetSnapshot=null;}else{var before=clone();state=M.empty();if(before.items.length||before.sets.length||before.name!=='My Restaurant'||JSON.stringify(before.design)!==JSON.stringify(M.empty().design))resetSnapshot=before;}closeSetEditor(false);blocked=false;renderAll();$('clear').querySelector('span').dataset.i18n=resetSnapshot?'Restore':'Reset';translate();save();}catch(e){blocked=true;say('Could not restore the menu. Try Restore again.');}};
  $('share').onclick=function(){
   clearBasicExport();
   var revision=imageRevision,snapshot=captureExport();
   $('share').disabled=true;
   say('Making your photo…');
   renderExport(snapshot,function(canvas){
    $('share').disabled=false;
    if(revision!==imageRevision)return;
    try{
     var data=canvas.toDataURL('image/png');
     $('basic-image-preview').src=data;
     $('open-image').href=data;
     $('download-image').href=data;
     $('basic-image-panel').hidden=false;
     $('basic-image-panel').scrollIntoView();
     say('Ready to save!');
    }catch(error){say('The image could not be made. Please try again.');}
   },function(){
    $('share').disabled=false;
    if(revision===imageRevision)say('The image could not be made. Please try again.');
   });
  };
  $('hide-image').onclick=clearBasicExport;
  window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')save();});
 }
 document.addEventListener('activityhub:languagechange',function(){renderCatalog();renderItems();renderSets();renderMode();});
 window.RestaurantApp={snapshot:clone,order:function(){return {items:M.copy(ticket),total:orderTotal()};}};
})();

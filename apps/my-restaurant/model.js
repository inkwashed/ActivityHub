/* Data-only menu rules; no food-editor or DOM dependency. ES5 for Basic. */
(function(){
 var C=window.RestaurantCatalog;
 var M={},MAX_PER_CATEGORY=4,MAX_ITEMS=MAX_PER_CATEGORY*C.categories.length,MAX_SETS=4,MIN_SET_ITEMS=2,MAX_SET_ITEMS=5;
 function copy(x){return JSON.parse(JSON.stringify(x));}
 function name(x,fallback,max){return typeof x==='string'&&x.trim()?x.trim().slice(0,max||60):fallback;}
 function price(x){return typeof x==='number'&&isFinite(x)&&Math.floor(x)===x&&x>=0&&x<=99999;}
 function validSetSize(count){return count>=MIN_SET_ITEMS&&count<=MAX_SET_ITEMS;}
 function categoryCount(s,category){
  return s.items.filter(function(item){return C.find(item.source.key).category===category;}).length;
 }
 M.empty=function(){return {schema:1,name:'My Restaurant',design:{paper:'white',pattern:'none',font:'modern',border:'none',decoration:'none'},items:[],sets:[],next:1};};
 M.add=function(s,key){
  var food=C.find(key);
  if(!food||food.retired||categoryCount(s,food.category)>=MAX_PER_CATEGORY||s.items.some(function(x){return x.source.key===key;}))return null;
  var item={id:'dish-'+s.next++,source:{type:'catalog',key:key},name:food.name,price:food.price};
  s.items.push(item);
  return item;
 };
 M.initial=function(){var s=M.empty();['salad','pizza','juice','ice-cream'].forEach(function(key){M.add(s,key);});return s;};
 M.restore=function(raw){
  if(!raw||raw.schema!==1||!Array.isArray(raw.items)||!Array.isArray(raw.sets))throw Error('Invalid menu');
  var s=M.empty(),seen={},foodKeys={};s.name=name(raw.name,'My Restaurant');
  var design=raw.design||{},paper=design.paper;
  // Backfill the old designs into the closest options in the Shape Builder palette.
  if(paper==='mint')paper='green';
  if((!paper||paper==='default')&&raw.look==='diner')paper='blue';
  if(PaperDesign.valid(PaperDesign.colors,paper))s.design.paper=paper;
  if(PaperDesign.valid(PaperDesign.patterns,design.pattern))s.design.pattern=design.pattern;
  var frame=design.border==='frame'?'classic':design.border;
  if(PaperDesign.valid(PaperDesign.frames,frame))s.design.border=frame;
  // The old rounded key falls back to Modern, the same Trebuchet family.
  var choices={font:['modern','fredoka','serif','handwritten'],decoration:['none','stars','hearts']};
  Object.keys(choices).forEach(function(key){
   if(choices[key].indexOf(design[key])>=0)s.design[key]=design[key];
  });
  raw.items.slice(0,MAX_ITEMS).forEach(function(x){
   if(!x||!/^dish-[1-9][0-9]{0,6}$/.test(x.id)||seen[x.id]||!x.source||x.source.type!=='catalog'||!price(x.price))return;
   var food=C.find(x.source.key);
   if(!food||foodKeys[food.id]||categoryCount(s,food.category)>=MAX_PER_CATEGORY)return;
   seen[x.id]=true;
   foodKeys[food.id]=true;
   var savedName=name(x.name,food.name);
   if(food.id==='soup'&&savedName==='soup')savedName=food.name;
   s.items.push({id:x.id,source:{type:'catalog',key:food.id},name:savedName,price:x.price});
  });
  // Keep older sets with more than five members. The limit applies when saving edits.
  raw.sets.slice(0,MAX_SETS).forEach(function(x){if(!x||!/^set-[1-9][0-9]{0,6}$/.test(x.id)||seen[x.id]||!Array.isArray(x.itemIds)||!price(x.price))return;var ids=x.itemIds.filter(function(id,i,a){return typeof id==='string'&&a.indexOf(id)===i&&s.items.some(function(d){return d.id===id;});});if(ids.length<MIN_SET_ITEMS||ids.length!==x.itemIds.length)return;seen[x.id]=true;s.sets.push({id:x.id,name:name(x.name,'My set',40),price:x.price,itemIds:ids});});
  var highest=0;s.items.concat(s.sets).forEach(function(x){highest=Math.max(highest,+x.id.split('-')[1]);});s.next=typeof raw.next==='number'&&raw.next===Math.floor(raw.next)&&raw.next>highest&&raw.next<=10000000?raw.next:highest+1;return s;
 };
 M.affected=function(s,id){return s.sets.filter(function(set){return set.itemIds.indexOf(id)>=0;});};
 M.remove=function(s,id,confirmed){var affected=M.affected(s,id);if(affected.length&&!confirmed)return false;s.sets=s.sets.filter(function(set){return set.itemIds.indexOf(id)<0;});s.items=s.items.filter(function(x){return x.id!==id;});return true;};
 M.set=function(s,value){
  var ids=value.itemIds.filter(function(id,i,a){return a.indexOf(id)===i&&s.items.some(function(x){return x.id===id;});});
  if(!validSetSize(ids.length)||!price(value.price)||!name(value.name,'',40))throw Error('Check set');
  var existing=s.sets.filter(function(x){return x.id===value.id;})[0];if(!existing&&s.sets.length>=MAX_SETS)throw Error('Set limit');
  var result={id:existing?existing.id:'set-'+s.next++,name:name(value.name,'My set',40),price:value.price,itemIds:ids};
  if(existing)s.sets[s.sets.indexOf(existing)]=result;else s.sets.push(result);return result;
 };
 M.members=function(s,set){return set.itemIds.map(function(id){return s.items.filter(function(x){return x.id===id;})[0];});};
 M.setTotal=function(s,itemIds){
  return s.items.reduce(function(sum,item){return sum+(itemIds.indexOf(item.id)>=0?item.price:0);},0);
 };
 M.copy=copy;M.validPrice=price;M.validSetSize=validSetSize;M.categoryCount=categoryCount;M.maxPerCategory=MAX_PER_CATEGORY;M.maxItems=MAX_ITEMS;M.maxSets=MAX_SETS;M.maxSetItems=MAX_SET_ITEMS;window.RestaurantModel=M;
})();

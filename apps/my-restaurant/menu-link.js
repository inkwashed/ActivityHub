/* Versioned menu snapshots carried in the URL fragment. */
(() => {
 const fields=['paper','pattern','font','border','decoration'];
 const prefix='#menu=';
 const limit=8000;

 function encode(menu){
  const indices=new Map(menu.items.map((item,index)=>[item.id,index]));
  const items=menu.items.map(item=>{
   const key=item.source.key;
   const dish=[key,item.price];
   if(item.name!==window.RestaurantCatalog.find(key).name)dish.push(item.name);
   return dish;
  });
  const sets=menu.sets.map(set=>[set.name,set.price,set.itemIds.map(id=>indices.get(id))]);
  const payload=[1,menu.name,fields.map(key=>menu.design[key]),items,sets];
  const bytes=new TextEncoder().encode(JSON.stringify(payload));
  let binary='';
  for(const byte of bytes)binary+=String.fromCharCode(byte);
  const token=btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  if(token.length>limit)throw Error('Menu link is too large');
  return prefix+token;
 }

 function decode(hash){
  if(!hash.startsWith(prefix))return null;
  const token=hash.slice(prefix.length);
  if(!token||token.length>limit||!/^[\w-]+$/.test(token))throw Error('Invalid menu link');
  const bytes=Uint8Array.from(atob(token.replace(/-/g,'+').replace(/_/g,'/')),char=>char.charCodeAt(0));
  const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(!Array.isArray(data)||data.length!==5||data[0]!==1)throw Error('Unknown menu link format');
  const [,name,looks,dishes,combos]=data;
  const M=window.RestaurantModel,C=window.RestaurantCatalog;
  if(typeof name!=='string'||!Array.isArray(looks)||looks.length!==fields.length||
     !Array.isArray(dishes)||dishes.length>M.maxItems||
     !Array.isArray(combos)||combos.length>M.maxSets)throw Error('Invalid menu');
  const design={};
  fields.forEach((key,index)=>{design[key]=looks[index];});
  const keys=new Set();
  const items=dishes.map((dish,index)=>{
   if(!Array.isArray(dish)||dish.length<2||dish.length>3||
      (dish.length===3&&typeof dish[2]!=='string'))throw Error('Invalid dish');
   const [key,price]=dish;
   const food=C.find(key);
   if(!food||keys.has(key)||!M.validPrice(price))throw Error('Invalid dish');
   keys.add(key);
   return {id:'dish-'+(index+1),source:{type:'catalog',key},name:dish[2]||food.name,price};
  });
  const sets=combos.map((set,index)=>{
   if(!Array.isArray(set)||set.length!==3||typeof set[0]!=='string'||
      !M.validPrice(set[1])||!Array.isArray(set[2])||set[2].length>items.length)throw Error('Invalid set');
   const itemIds=set[2].map(member=>{
    if(!Number.isInteger(member)||!items[member])throw Error('Invalid set member');
    return items[member].id;
   });
   return {id:'set-'+(items.length+index+1),name:set[0],price:set[1],itemIds};
  });
  const menu=M.restore({schema:1,name,design,items,sets});
  if(menu.items.length!==items.length||menu.sets.length!==sets.length)throw Error('Invalid order menu');
  return menu;
 }

 window.RestaurantMenuLink={encode,decode,prefix};
})();

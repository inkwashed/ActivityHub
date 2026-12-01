/* Adapters read maintained lesson data; no full editor or persistence dependency. */
(function(){
 var app=document.body.getAttribute('data-basic-builder'),w=window,config,groups=[],title,prefix='I want ',question='What do you want?';
 function group(id,label,items,single){groups.push({id:id,label:label,items:items,single:!!single});}
 if(app==='avatar'){
  config=w.AvatarConfig;if(!config||!w.renderAvatar)return;
  Object.keys(config.parts).forEach(function(key){group(key,config.labels[key]||key,config.parts[key].map(function(id){return {id:id,label:config.labels[id]||id};}),true);});
  Object.keys(config.palettes).forEach(function(key){group(key,config.labels[key]||key,config.palettes[key].map(function(hex,i){return {id:hex,label:config.colorNames[key][i]};}),true);});
  w.BasicBuilder={title:'My Selfie',groups:groups,defaults:config.defaults,question:'Make your selfie.',prefix:'',render:function(state){var s={};Object.keys(config.defaults).forEach(function(k){s[k]=state[k]&&state[k][0]||config.defaults[k];});return w.renderAvatar(s);}};return;
 }
 if(app==='my-town'){
  if(!w.TownModel||!w.TownArt)return;
  group('places','Choose places',w.TownModel.places.map(function(name){return {id:name,label:name,art:w.TownArt.icon(name),phrase:(/^[aeiou]/i.test(name)?'an ':'a ')+name};}));
  w.BasicBuilder={title:'My Town',groups:groups,prefix:'We have ',question:'What do you have in your town?',town:true};return;
 }
 if(app==='parfait'){config=w.PARFAIT_CONFIG;title='Parfait';}
 else if(app==='pizza'){config=w.PIZZA_CONFIG;title='Pizza';}
 else if(app==='sandwich'||app==='lab'){config=w.SANDWICH_CONFIG;title=app==='lab'?'Builder Lab':'Sandwich';}
 else if(app==='class-supplies'){config=w.Supplies&&w.Supplies.config;title='My Pencil Case';prefix='I have ';question='What do you have?';}
 else if(app==='paper-craft'){config=w.PaperCraft&&w.PaperCraft.config;title='Shape Builder';}
 if(!config)return;
 if(app==='parfait')group('bases','Choose ice cream',config.bases||[]);
 if(app==='paper-craft'){
  ['shapes','letters'].forEach(function(category){group(category,category==='shapes'?'Choose shapes':'Choose letters',config.toppings.filter(function(item){return item.category===category;}).map(function(item){return {id:item.id,label:item.countSingular,phrase:'a '+item.countSingular,art:item.art};}));});
 }else group('toppings',app==='class-supplies'?'Choose supplies':'Choose ingredients',config.toppings.map(function(item){return {id:item.id,label:item.label,art:item.art,phrase:app==='class-supplies'?(/^[aeiou]/i.test(item.label)?'an ':'a ')+item.label:item.label};}));
 if(config.sauces&&config.sauces.length)group('sauces','Choose sauce or syrup',config.sauces,true);
 w.BasicBuilder={title:title,groups:groups,prefix:prefix,question:question};
})();

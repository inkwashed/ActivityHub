(() => {
const catalog=window.AnimalBlogCatalog||[];
const profiles=catalog.filter(profile=>!profile.hidden);
const {habitats,animals,problems,actions,answers}=window.AnimalBlogVocabulary;
window.AnimalBlogConfig={
 id:'myblog-nh6-6',mode:'guided',design:true,designGridColumns:7,separateImageLimits:true,title:'Save the Animals',
 fields:[
  {id:'save',help:'Let’s save the',default:''},
  {id:'animal1',placeholder:'sea turtles',hintNames:answers.animal,default:''},
  {id:'animal2',placeholder:'Sea turtles',hintNames:answers.animal,default:''},
  {id:'live',help:'live in',default:''},
  {id:'habitat',placeholder:'the sea',hintNames:answers.habitat,allowList:true,default:''},
  {id:'problem',placeholder:'Plastic pollution',hintNames:answers.problem,default:''},
  {id:'bigProblem',help:'is a big problem',default:''},
  {id:'weCan',help:'We can',default:''},
  {id:'action',placeholder:'use eco-friendly bags',hintNames:answers.action,default:''}
 ],
 rows:[['save','animal1'],['animal2','live','habitat'],['problem','bigProblem'],['weCan','action']],
 migrateDraft(raw){
  if(Array.isArray(raw?.typedRows)||typeof raw?.fields?.body!=='string')return raw;
  const lines=raw.fields.body.trim().split(/\r?\n/).filter(line=>line.trim());
  const sentences=lines.flatMap(line=>line.replace(/([.!?])\s+/g,'$1\n').split('\n'));
  const rows=[...sentences.slice(0,3),sentences.slice(3).join(' ')];
  return {...raw,showHelp:true,typedRows:rows};
 },
 images:[],
 reading:{
  profiles,
  catalog,
  dictionary:window.AnimalBlogDictionary,
  vocabulary:['nature','sea animals','animals',...habitats,...animals,...problems,...actions,
   'hunted','reused','reduced','recycled','refused'],
  imageFor(profile,section){return window.AnimalBlogImage(profile,section.id);},
  footer:'My Encyclopedia - Animals',
  prompt:'Learn about endangered animals from around the world. Save notes with the {bookmark} button.',
  sections:[
   {id:'habitat',label:'Habitat',question:'Where do {name} live?'},
   {id:'problem',label:'Problem',question:'What’s the problem?'},
   {id:'action',label:'Action',question:'What can we do for the {name}?'}
  ]
 }
};
const {reading,images}=window.AnimalBlogConfig;
for(const profile of catalog){
 for(const section of reading.sections){
  const src=reading.imageFor(profile,section);
  if(src)images.push({id:`${profile.id}:${section.id}`,profile:profile.id,label:section.label,src,alt:`${profile.name}: ${section.label}`});
 }
}
})();

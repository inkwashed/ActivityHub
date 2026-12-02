/* Keep this fallback independent of the full editor and native dialogs. */
(function () {
 var key='letseigo.app.myblog-nh6-6';
 var ja=/^ja/i.test(navigator.language||'');
 try {
  var preference=localStorage.getItem('letseigo.language');
  if(preference==='en'||preference==='ja')ja=preference==='ja';
 } catch(error){}
 document.documentElement.lang=ja?'ja':'en';
 if(ja)Array.prototype.forEach.call(document.querySelectorAll('[data-ja]'),function(node){node.textContent=node.getAttribute('data-ja');});
 if(ja)Array.prototype.forEach.call(document.querySelectorAll('[data-ja-label]'),function(node){node.setAttribute('aria-label',node.getAttribute('data-ja-label'));});

 function node(tag,text,parent){
  var element=document.createElement(tag);
  if(text)element.textContent=text;
  if(parent)parent.appendChild(element);
  return element;
 }
 function picture(src,parent){
  var image=node('img','',parent);
  image.loading='lazy';
  image.src=src;
  image.alt='';
 }
 function readDraft(){
  var stored=localStorage.getItem(key);
  if(stored===null)return {};
  var entry=JSON.parse(stored);
  if(!entry||entry.version!==1||!entry.value||typeof entry.value!=='object'||Array.isArray(entry.value))throw new Error('Unsupported draft');
  return entry.value;
 }
 var status=document.getElementById('basic-save-status');
 var fields=document.querySelectorAll('.basic-sentence');
 var patterns=[/^Let[’']s save the (.*)\.$/,/^(.*?) live in (.*)\.$/,/^(.*) is a big problem\.$/,/^We can (.*)\.$/];
 var templates=["Let’s save the {0}.",'{0} live in {1}.','{0} is a big problem.','We can {0}.'];
 var draft={};
 try {draft=readDraft();}catch(error){}
 var rows=draft.typedRows;
 if(!Array.isArray(rows)){
  var body=(draft.fields&&draft.fields.body)||'';
  var lines=typeof body==='string'?body.trim().split(/\r?\n/).filter(function(line){return line.trim();}):[];
  var sentences=[].concat.apply([],lines.map(function(line){return line.replace(/([.!?])\s+/g,'$1\n').split('\n');}));
  rows=sentences.slice(0,3).concat(sentences.slice(3).join(' '));
 }
 Array.prototype.forEach.call(fields,function(row,index){
  var frame=row.querySelector('.basic-frame');
  var blanks=frame.querySelectorAll('input');
  var free=row.querySelector('textarea');
  var saved=typeof rows[index]==='string'?rows[index].slice(0,320):'';
  var match=patterns[index].exec(saved);
  if(saved&&(!match||match.slice(1).some(function(value){return value.length>140;}))){
   frame.hidden=true;
   free.hidden=false;
   free.value=saved;
   free.addEventListener('input',function(){saveSentence(index,free.value);});
   return;
  }
  Array.prototype.forEach.call(blanks,function(blank,slot){
   blank.value=match?match[slot+1]:'';
   blank.addEventListener('input',function(){
    var values=Array.prototype.map.call(blanks,function(input){return input.value.trim();});
    var sentence=values.some(Boolean)?templates[index].replace(/\{([01])\}/g,function(_,key){return values[key];}):'';
    saveSentence(index,sentence);
   });
  });
 });
 function saveSentence(index,sentence){
   try{
    var latest=readDraft();
    if(!Array.isArray(latest.typedRows)&&latest.fields&&(latest.fields.title||latest.fields.body)){
     localStorage.setItem(key+'.original-writing',JSON.stringify({version:1,value:latest.fields}));
    }
    latest.typedRows=Array.isArray(latest.typedRows)?latest.typedRows.slice(0,4):rows.slice(0,4);
    while(latest.typedRows.length<4)latest.typedRows.push('');
    latest.typedRows[index]=sentence.replace(/[\r\n\t]/g,' ');
    if(!latest.fields||typeof latest.fields!=='object'||Array.isArray(latest.fields))latest.fields={};
    latest.fields.body=latest.typedRows.join('\n');
    localStorage.setItem(key,JSON.stringify({version:1,value:latest}));
    status.textContent=ja?'保存しました。':'Saved on this device.';
   }catch(error){status.textContent=ja?'保存できませんでした。ページを閉じる前に文章をコピーしてください。':'Could not save. Copy your sentences before closing the page.';}
 }

 var profiles=(window.AnimalBlogCatalog||[]).filter(function(profile){return !profile.hidden;});
 var select=document.getElementById('basic-animal');
 var profilePane=document.getElementById('basic-profile');
 profiles.forEach(function(profile,index){node('option',profile.name,select).value=index;});
 var animalGrid=document.getElementById('basic-animals');
 animalGrid.parentNode.addEventListener('toggle',function(){
  if(!this.open||animalGrid.firstChild)return;
  profiles.forEach(function(profile,index){
   var card=node('button','',animalGrid);
   card.type='button';
   card.className='ah-button basic-card';
   card.lang='en';
   picture(profile.image,card);
   node('span',profile.name,card);
   card.onclick=function(){
    select.value=index;
    showProfile();
    profilePane.focus();
    profilePane.scrollIntoView();
   };
  });
 });
 function showProfile(){
  var profile=profiles[select.value];
  profilePane.textContent='';
  if(!profile){node('p',ja?'動物のデータを読み込めませんでした。':'Animal profiles could not load.',profilePane);return;}
  var title=node('h3',profile.name,profilePane);
  title.lang='en';
  node('p',profile.pronunciation,profilePane).lang='ja';
  var cards=node('div','',profilePane);
  cards.className='basic-profile-grid';
  var questions=['Where do '+profile.name+' live?','What’s the problem?','What can we do for the '+profile.name+'?'];
  ['habitat','problem','action'].forEach(function(section,index){
   var card=node('div','',cards);
   card.className='basic-card';
   var image=window.AnimalBlogImage(profile,section);
   if(image)picture(image,card);
   node('h4',questions[index],card).lang='en';
   node('p',[].concat(profile[section].note).join(', '),card).className='basic-tags';
   [].concat(profile[section].fact).forEach(function(fact){node('p',fact,card).lang='en';});
  });
 }
 select.addEventListener('change',showProfile);
 showProfile();

 var search=document.getElementById('basic-search');
 var words=document.getElementById('basic-words');
 var dictionary=window.AnimalBlogDictionary||[];
 function showWords(){
  var query=search.value.trim().toLowerCase();
  words.textContent='';
  dictionary.forEach(function(group){
   var matches=group.terms.filter(function(term){return term[0].toLowerCase().indexOf(query)>=0;});
   if(!matches.length)return;
   node('h3',ja?group.ja:group.en,words);
   var list=node('dl','',words);
   list.className='basic-grid';
   matches.forEach(function(term){
    var card=node('div','',list);
    card.className='basic-card';
    var title=node('dt','',card);
    title.lang='en';
    if(term[3])picture(term[3],title);
    node('span',term[0],title);
    node('dd',term[ja?2:1],card);
   });
  });
  if(!words.firstChild)node('p',ja?'単語が見つかりませんでした。':'No matching words.',words);
 }
 search.addEventListener('input',showWords);
 var dictionaryPanel=document.getElementById('basic-dictionary');
 dictionaryPanel.addEventListener('toggle',function(){if(dictionaryPanel.open&&!words.firstChild)showWords();});
 function openSection(fragment){
  if(fragment==='#dictionary')dictionaryPanel.open=true;
 }
 Array.prototype.forEach.call(document.querySelectorAll('.basic-tabs a'),function(link){
  link.addEventListener('click',function(){openSection(link.hash);});
 });
 window.addEventListener('hashchange',function(){openSection(location.hash);});
 openSection(location.hash);
})();

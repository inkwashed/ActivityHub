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
 function readRecord(storageKey){
  var stored=localStorage.getItem(storageKey);
  if(stored===null)return {};
  var entry=JSON.parse(stored);
  if(!entry||entry.version!==1||!entry.value||typeof entry.value!=='object'||Array.isArray(entry.value))throw new Error('Unsupported draft');
  return entry.value;
 }
 function readDraft(){return readRecord(key);}
 var status=document.getElementById('basic-save-status');
 var fields=document.querySelectorAll('.basic-sentence');
 var patterns=[/^Let[’']s save the (.*)\.$/,/^(.*?) live in (.*)\.$/,/^(.*) is a big problem\.$/,/^We can (.*)\.$/];
 var templates=["Let’s save the {0}.",'{0} live in {1}.','{0} is a big problem.','We can {0}.'];
 var answerSlots=[['animal'],['animal','habitat'],['problem'],['action']];
 var answers=(window.AnimalBlogVocabulary||{}).answers||{};
 function normalizeAnswer(text){
  return text.trim().replace(/\s+/g,' ').replace(/’/g,"'").toLowerCase();
 }
 function highlightBlank(blank,kind){
  var value=normalizeAnswer(blank.value);
  var entries=kind==='habitat'?value.split(/\s*,\s*(?:and\s+)?|\s+and\s+/):[value];
  var known=(answers[kind]||[]).map(normalizeAnswer);
  blank.classList.toggle('basic-vocabulary-match',!!value&&entries.every(function(entry){
   return known.indexOf(entry)>=0;
  }));
 }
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
   var kind=answerSlots[index][slot];
   highlightBlank(blank,kind);
   blank.addEventListener('input',function(){
    highlightBlank(blank,kind);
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
 var animalSearch=document.getElementById('basic-animal-search');
 var profilePane=document.getElementById('basic-profile');
 var animalPicker=document.getElementById('basic-animals');
 var notes=document.getElementById('basic-notes');
 var researchStatus=document.getElementById('basic-research-status');
 var researchKey=key+'.reading';
 var research={};
 var current;
 var keepButton;
 var sections=['habitat','problem','action'];
 try {research=readRecord(researchKey);}catch(error){}

 function label(en,jp){return ja?jp:en;}
 function phrases(profile,section){return [].concat(profile[section].note).join(', ');}
 function bookmarks(){
  return Array.isArray(research.bookmarks)?research.bookmarks:[];
 }
 function updateKeep(){
  if(keepButton)keepButton.setAttribute('aria-pressed',String(bookmarks().indexOf(current.id)>=0));
 }
 function bookmarkButton(parent,title){
  var button=node('button','',parent);
  button.type='button';
  button.className='ah-button ah-button-icon basic-bookmark';
  button.title=title;
  button.setAttribute('aria-label',title);
  button.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M6 4h12v16l-6-4-6 4z"/></svg>';
  return button;
 }
 function renderNotes(){
  notes.textContent='';
  profiles.forEach(function(profile){
   if(bookmarks().indexOf(profile.id)<0)return;
   var row=node('tr','',notes);
   row.lang='en';
   var animal=node('th','',row);
   animal.scope='row';
   var identity=node('div','',animal);
   identity.className='basic-note-animal';
   var name=node('span',profile.name,identity);
   if(ja&&profile.ja)node('small',profile.ja,name).lang='ja';
   var remove=bookmarkButton(identity,label('Remove note','メモを削除')+': '+profile.name);
   remove.onclick=function(){
    var index=row.sectionRowIndex;
    if(!saveBookmark(profile.id,true,remove))return;
    var buttons=notes.querySelectorAll('button');
    (buttons[Math.min(index,buttons.length-1)]||document.getElementById('basic-notes-title')).focus();
   };
   sections.forEach(function(section){node('td',phrases(profile,section),row);});
  });
  if(!notes.firstChild){
   var row=node('tr','',notes);
   node('td',label('Keep notes in Read.','Readでメモを保存しましょう。'),row).colSpan=4;
  }
 }
 function saveBookmark(profileId,removeOnly,control){
  try{
   var latest=readRecord(researchKey);
   var kept=Array.isArray(latest.bookmarks)?latest.bookmarks:[];
   latest.bookmarks=!removeOnly&&kept.indexOf(profileId)<0?kept.concat(profileId):kept.filter(function(id){return id!==profileId;});
   localStorage.setItem(researchKey,JSON.stringify({version:1,value:latest}));
   research=latest;
   researchStatus.textContent='';
   control.removeAttribute('aria-describedby');
   renderNotes();
   updateKeep();
   return true;
  }catch(error){
   researchStatus.textContent=label('Could not save your notes on this device.','この端末にメモを保存できませんでした。');
   control.setAttribute('aria-describedby',researchStatus.id);
   return false;
  }
 }
 function revealDetail(){
  profilePane.focus();
  profilePane.scrollIntoView();
 }
 function detailTitle(parent,name,equivalent,kana){
  var title=node('h3',name,parent);
  title.lang='en';
  if(ja&&equivalent){
   var gloss=node('strong',' ・ '+equivalent,title);
   gloss.className='basic-detail-gloss';
   gloss.lang='ja';
  }
  if(kana){
   var pronunciation=node('small',kana,title);
   pronunciation.className='basic-detail-pronunciation';
   pronunciation.lang='ja';
  }
 }
 function categoryCards(parent,title,language,key,id,query){
  var group=node('details','',parent);
  var collapsed=research[key];
  group.open=!!query||!Array.isArray(collapsed)||collapsed.indexOf(id)<0;
  var summary=node('summary',title,group);
  summary.lang=language;
  summary.onclick=function(){
   if(query)return;
   try{
    var latest=readRecord(researchKey);
    var values=Array.isArray(latest[key])?latest[key]:[];
    latest[key]=values.filter(function(value){return value!==id;});
    if(group.open)latest[key].push(id);
    localStorage.setItem(researchKey,JSON.stringify({version:1,value:latest}));
    research=latest;
   }catch(error){}
  };
  var grid=node('div','',group);
  grid.className='basic-grid';
  return grid;
 }
 function referenceCard(grid,title,image,onSelect){
  var card=node('button','',grid);
  card.type='button';
  card.className='ah-button basic-card';
  card.lang='en';
  if(image&&image.indexOf('art/')===0)picture(image,card);
  else node('span',image||'📖',card).className='basic-reference-placeholder';
  node('span',title,card);
  card.onclick=onSelect;
 }
 function searchValue(input){return input.value.trim().toLowerCase().replace(/\s+/g,' ');}
 function showAnimals(){
  var query=searchValue(animalSearch);
  animalPicker.textContent='';
  var groups=Object.create(null);
  profiles.forEach(function(profile){
   if(query&&![profile.name,profile.ja,profile.pronunciation].some(function(value){
    return value&&value.toLowerCase().indexOf(query)>=0;
   }))return;
   var habitat=[].concat(profile.habitat.note)[0];
   if(!groups[habitat])groups[habitat]=[];
   groups[habitat].push(profile);
  });
  var preferred=['the ice','the sea','forests','rainforests','mountains'];
  preferred.concat(Object.keys(groups).filter(function(habitat){return preferred.indexOf(habitat)<0;}).sort()).forEach(function(habitat){
   if(!groups[habitat])return;
   var title=habitat.replace(/\b\w/g,function(letter){return letter.toUpperCase();});
   var grid=categoryCards(animalPicker,title,'en','collapsedHabitats',habitat,query);
   groups[habitat].forEach(function(profile){
    referenceCard(grid,profile.name,profile.image,function(){
     current=profile;
     showProfile();
     revealDetail();
    });
   });
  });
  if(!animalPicker.firstChild)node('p',label('No matching animals.','一致する動物がいません。'),animalPicker);
 }
 animalSearch.addEventListener('input',showAnimals);
 showAnimals();
 function showProfile(){
  profilePane.textContent='';
  profilePane.hidden=!current;
  if(!current)return;
  var heading=node('div','',profilePane);
  heading.className='basic-profile-heading';
  var identity=node('div','',heading);
  detailTitle(identity,current.name,current.ja,current.pronunciation);
  var category=current.category==='Sea animal'?label('Sea animal','海の生き物'):label('Animal','動物');
  node('span',category,heading).className='basic-category';
  var actions=node('div','',heading);
  actions.className='basic-profile-actions';
  keepButton=bookmarkButton(actions,label('Bookmark animal','動物をブックマーク'));
  keepButton.onclick=function(){saveBookmark(current.id,false,keepButton);};
  updateKeep();
  var cards=node('div','',profilePane);
  cards.lang='en';
  cards.className='basic-profile-grid';
  var questions=['Where do '+current.name+' live?','What’s the problem?','What can we do for the '+current.name+'?'];
  sections.forEach(function(section,index){
   var data=current[section];
   var card=node('div','',cards);
   card.className='basic-card';
   var image=window.AnimalBlogImage(current,section);
   if(image)picture(image,card);
   node('h4',questions[index],card);
   var tags=node('ul','',card);
   tags.className='basic-profile-tags';
   [].concat(data.note).forEach(function(phrase){node('li',phrase,tags);});
   if(Array.isArray(data.fact)){
    var facts=node('ul','',card);
    facts.className='basic-profile-facts';
    data.fact.forEach(function(fact){node('li',fact,facts);});
   }else node('p',data.fact,card);
  });
 }
 current=profiles.filter(function(profile){return profile.id===research.profile;})[0]||profiles[0];
 showProfile();
 renderNotes();
 window.addEventListener('storage',function(event){
  if(event.key!==researchKey&&event.key!==null)return;
  try {research=readRecord(researchKey);}catch(error){return;}
  updateKeep();
  renderNotes();
 });

 var search=document.getElementById('basic-search');
 var words=document.getElementById('basic-words');
 var dictionary=window.AnimalBlogDictionary||[];
 function showWords(){
  var query=searchValue(search);
  words.textContent='';
  dictionary.forEach(function(group){
   var matches=group.terms.filter(function(term){return term[0].toLowerCase().indexOf(query)>=0;});
   if(!matches.length)return;
   var grid=categoryCards(words,label(group.en,group.ja),label('en','ja'),'collapsedWordGroups',group.en,query);
   matches.forEach(function(term){
    referenceCard(grid,term[0],term[3],function(){
     profilePane.hidden=false;
     profilePane.textContent='';
     keepButton=null;
     detailTitle(profilePane,term[0],term[4],term[5]);
     var card=node('div','',profilePane);
     card.className='basic-card basic-word-detail';
     if(term[3]&&term[3].indexOf('art/')===0)picture(term[3],card);
     else if(term[3])node('span',term[3],card).className='basic-reference-placeholder';
     node('p',term[ja?2:1],card).lang=label('en','ja');
     revealDetail();
    });
   });
  });
  if(!words.firstChild)node('p',ja?'単語が見つかりませんでした。':'No matching words.',words);
 }
 search.addEventListener('input',showWords);
 showWords();
})();

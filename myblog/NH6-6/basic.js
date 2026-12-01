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

 function node(tag,text,parent){
  var element=document.createElement(tag);
  if(text)element.textContent=text;
  if(parent)parent.appendChild(element);
  return element;
 }
 function readDraft(){
  var stored=localStorage.getItem(key);
  if(stored===null)return {};
  var entry=JSON.parse(stored);
  if(!entry||entry.version!==1||!entry.value||typeof entry.value!=='object'||Array.isArray(entry.value))throw new Error('Unsupported draft');
  return entry.value;
 }
 var status=document.getElementById('basic-save-status');
 var preview=document.getElementById('basic-preview');
 var fields=document.querySelectorAll('#basic-sentences textarea');
 var draft={};
 try {draft=readDraft();}catch(error){}
 var rows=draft.typedRows;
 if(!Array.isArray(rows)){
  var body=(draft.fields&&draft.fields.body)||'';
  var lines=typeof body==='string'?body.trim().split(/\r?\n/).filter(function(line){return line.trim();}):[];
  var sentences=[].concat.apply([],lines.map(function(line){return line.replace(/([.!?])\s+/g,'$1\n').split('\n');}));
  rows=sentences.slice(0,3).concat(sentences.slice(3).join(' '));
 }
 function renderPreview(){
  preview.textContent='';
  Array.prototype.forEach.call(fields,function(field){if(field.value.trim())node('p',field.value,preview);});
 }
 Array.prototype.forEach.call(fields,function(field,index){
  field.value=typeof rows[index]==='string'?rows[index].slice(0,320):'';
  field.addEventListener('input',function(){
   field.value=field.value.replace(/[\r\n\t]/g,' ');
   renderPreview();
   try{
    var latest=readDraft();
    if(!Array.isArray(latest.typedRows)&&latest.fields&&(latest.fields.title||latest.fields.body)){
     localStorage.setItem(key+'.original-writing',JSON.stringify({version:1,value:latest.fields}));
    }
    latest.typedRows=Array.isArray(latest.typedRows)?latest.typedRows.slice(0,4):rows.slice(0,4);
    while(latest.typedRows.length<4)latest.typedRows.push('');
    latest.typedRows[index]=field.value;
    if(!latest.fields||typeof latest.fields!=='object'||Array.isArray(latest.fields))latest.fields={};
    latest.fields.body=latest.typedRows.join('\n');
    localStorage.setItem(key,JSON.stringify({version:1,value:latest}));
    status.textContent=ja?'保存しました。':'Saved on this device.';
   }catch(error){status.textContent=ja?'保存できませんでした。ページを閉じる前に文章をコピーしてください。':'Could not save. Copy your sentences before closing the page.';}
  });
 });
 renderPreview();

 var profiles=(window.AnimalBlogCatalog||[]).filter(function(profile){return !profile.hidden;});
 var select=document.getElementById('basic-animal');
 var profilePane=document.getElementById('basic-profile');
 profiles.forEach(function(profile,index){node('option',profile.name,select).value=index;});
 function showProfile(){
  var profile=profiles[select.value];
  profilePane.textContent='';
  if(!profile){node('p',ja?'動物のデータを読み込めませんでした。':'Animal profiles could not load.',profilePane);return;}
  var title=node('h3',profile.name,profilePane);
  title.lang='en';
  node('p',profile.pronunciation,profilePane).lang='ja';
  var image=node('img','',profilePane);
  image.src=profile.image;
  image.alt='';
  var questions=['Where do '+profile.name+' live?','What’s the problem?','What can we do for the '+profile.name+'?'];
  ['habitat','problem','action'].forEach(function(section,index){
   node('h3',questions[index],profilePane).lang='en';
   node('p',[].concat(profile[section].note).join(', '),profilePane).lang='en';
   [].concat(profile[section].fact).forEach(function(fact){node('p',fact,profilePane).lang='en';});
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
   matches.forEach(function(term){node('dt',term[0],list).lang='en';node('dd',term[ja?2:1],list);});
  });
  if(!words.firstChild)node('p',ja?'単語が見つかりませんでした。':'No matching words.',words);
 }
 search.addEventListener('input',showWords);
 showWords();
})();

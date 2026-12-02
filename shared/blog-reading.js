/* Optional research workspace for Blog lessons with a profile catalog. */
(() => {
 const bookmarkIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4z"/></svg>';
 const encyclopediaIcon='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="14" r="11.5"/><ellipse cx="16" cy="14" rx="5" ry="11.5"/><path d="M4.5 14h23"/><path fill="var(--ah-surface)" d="M16 21c-4-3-8-4-13-3v10c5-1 9 0 13 2 4-2 8-3 13-2V18c-5-1-9 0-13 3Z"/><path d="M16 21v9"/></svg>';
 function element(tag, className, text){
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text)node.textContent=text;
  return node;
 }
 function english(tag,text,className){
  const node=element(tag,className,text);
  node.lang='en';
  return node;
 }
 function translate(node,key){
  node.dataset.i18n=key;
  node.textContent=window.ActivityHubI18n.t(key);
  return node;
 }
 function button(label,className=''){
  const node=element('button',`ah-button ${className}`);
  node.type='button';
  return translate(node,label);
 }
 function art(src,className){
  const image=element('img',className);
  image.src=src;
  image.alt='';
  return image;
 }
 function referenceDisclosure(label,language,cards,collapsed,onToggle){
  const heading=element('h2');
  const toggle=element('button','ah-button blog-reference-toggle',label);
  toggle.lang=language;
  toggle.type='button';
  toggle.setAttribute('aria-controls',cards.id);
  toggle.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>');
  function update(hidden){
   cards.hidden=hidden;
   toggle.setAttribute('aria-expanded',String(!hidden));
  }
  update(collapsed);
  toggle.onclick=()=>{
   update(!cards.hidden);
   onToggle(cards.hidden);
  };
  heading.append(toggle);
  return heading;
 }
 const bookIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19V5a2 2 0 0 1 2-2h12v14H7a2 2 0 0 0 0 4h12M9 7h6m-6 4h6"/></svg>';
 function dictionaryPicture(picture){
  const thumbnail=element('span','blog-dictionary-picture');
  thumbnail.setAttribute('aria-hidden','true');
  if(picture.startsWith('art/')){
   const image=art(picture);
   image.loading='lazy';
   thumbnail.append(image);
  }else thumbnail.textContent=picture;
  return thumbnail;
 }
 window.BlogReading={mount(config){
  const {sections,profiles,catalog=profiles,starters,prompt,footer,vocabulary=[],dictionary}=config.reading;
  const vocabularyAlternatives=[...vocabulary].sort((a,b)=>b.length-a.length)
   .map(term=>term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');
  const vocabularyPattern=vocabularyAlternatives&&new RegExp(
   `(^|[^\\p{L}\\p{N}_-])(${vocabularyAlternatives})(?![\\p{L}\\p{N}_-])`,'giu'
  );
  function appendFact(node,text){
   let offset=0;
   if(vocabularyPattern)for(const match of text.matchAll(vocabularyPattern)){
    const start=match.index+match[1].length;
    node.append(text.slice(offset,start),element('mark','blog-vocabulary-highlight',match[2]));
    offset=start+match[2].length;
   }
   node.append(text.slice(offset));
  }
  const key=`letseigo.app.${config.id}.reading`;
  const saved=window.ActivityAutosave.read(key,1);
  const kept=new Set(Array.isArray(saved?.bookmarks)?saved.bookmarks:[]);
  const collapsed=new Set(Array.isArray(saved?.collapsedHabitats)?saved.collapsedHabitats.filter(tag=>typeof tag==='string'):[]);
  let current=profiles.find(profile=>profile.id===saved?.profile);
  let readOffset=0;
  let selectedWord;
  const tags=(profile,section)=>[].concat(profile[section].note);
  const habitats=['the ice','the sea','forests','rainforests','mountains'];
  const labelHabitat=tag=>tag.replace(/\b\w/g,letter=>letter.toUpperCase());

  const tabs=document.querySelector('.blog-switch');
  const tab=english('button','Read','ah-button');
  tab.type='button';
  tab.id='tab-read';
  tab.dataset.blogView='read';
  tab.setAttribute('role','tab');
  tab.setAttribute('aria-controls','blog-read');
  tabs.prepend(tab);

  const read=element('section','blog-panel blog-read');
  read.id='blog-read';
  read.dataset.blogPanel='read';
  read.hidden=true;
  read.setAttribute('role','tabpanel');
  read.setAttribute('aria-labelledby',tab.id);
  const readHeading=element('div','blog-read-heading');
  const readHint=element('p','blog-hint');
  function renderReadHint(){
   const [before,after]=window.ActivityHubI18n.t(prompt).split('{bookmark}');
   readHint.textContent=before;
   if(after===undefined)return;
   const bookmark=element('span','blog-hint-bookmark');
   bookmark.setAttribute('role','img');
   bookmark.setAttribute('aria-label',window.ActivityHubI18n.t('bookmark'));
   bookmark.innerHTML=bookmarkIcon;
   readHint.append(bookmark,after);
  }
  renderReadHint();
  const readContent=element('div','blog-read-content');
  readContent.tabIndex=0;
  const reference=element('aside','blog-reference');
  const selector=element('div','blog-reference-selector');
  function referenceButton(label,icon){
   const control=element('button','ah-button');
   control.type='button';
   control.innerHTML=icon;
   control.append(translate(element('span'),label));
   return control;
  }
  const encyclopediaButton=referenceButton('Encyclopedia',encyclopediaIcon);
  const dictionaryButton=referenceButton('Dictionary',bookIcon);
  function referenceSearch(label){
   const field=element('input','blog-reference-search');
   field.type='search';
   field.autocomplete='off';
   field.spellcheck=false;
   field.dataset.i18nAriaLabel=label;
   field.placeholder=window.ActivityHubI18n.t(label);
   field.setAttribute('aria-label',field.placeholder);
   return field;
  }
  const animalPane=element('div','blog-reference-pane');
  animalPane.id='blog-encyclopedia-list';
  const animalSearch=referenceSearch('Search animals');
  const animalList=element('div','blog-reference-list');
  animalPane.append(animalSearch,animalList);
  const wordPane=element('div','blog-reference-pane');
  wordPane.id='blog-dictionary-list';
  const wordSearch=referenceSearch('Search words');
  const wordList=element('div','blog-reference-list');
  wordPane.append(wordSearch,wordList);
  encyclopediaButton.setAttribute('aria-controls',animalPane.id);
  dictionaryButton.setAttribute('aria-controls',wordPane.id);
  selector.append(encyclopediaButton);
  if(dictionary?.length)selector.append(dictionaryButton);
  const navigation=element('div','blog-reference-navigation');
  tabs.before(navigation);
  navigation.append(selector,tabs);
  reference.append(animalPane,wordPane);
  function showReference(words){
   animalPane.hidden=words;
   wordPane.hidden=!words;
   encyclopediaButton.setAttribute('aria-pressed',String(!words));
   dictionaryButton.setAttribute('aria-pressed',String(words));
  }
  encyclopediaButton.onclick=()=>showReference(false);
  dictionaryButton.onclick=()=>showReference(true);
  const collapsedWordGroups=new Set(Array.isArray(saved?.collapsedWordGroups)?saved.collapsedWordGroups.filter(group=>typeof group==='string'):[]);
  function renderWords(){
   const language=document.documentElement.lang==='ja'?'ja':'en';
   wordSearch.placeholder=window.ActivityHubI18n.t('Search words');
   wordSearch.setAttribute('aria-label',wordSearch.placeholder);
   const query=wordSearch.value.trim().toLowerCase().replace(/\s+/g,' ');
   wordList.replaceChildren();
   for(const group of dictionary||[]){
    const matches=group.terms.filter(([term])=>term.toLowerCase().includes(query));
    if(!matches.length)continue;
    const cards=element('div','blog-reference-grid');
    const section=element('section','blog-dictionary-group');
    cards.id=`blog-word-cards-${wordList.childElementCount}`;
    const heading=referenceDisclosure(group[language],language,cards,!query&&collapsedWordGroups.has(group.en),hidden=>{
     if(query)return;
     if(hidden)collapsedWordGroups.add(group.en);
     else collapsedWordGroups.delete(group.en);
     save();
    });
    section.append(heading,cards);
    wordList.append(section);
    for(const entry of matches){
     const [term,,,picture]=entry;
     const choice=english('button',undefined,'ah-button ah-choice blog-reference-card');
     choice.type='button';
     const thumbnail=picture?dictionaryPicture(picture):element('span','blog-dictionary-picture');
     if(!picture)thumbnail.innerHTML=bookIcon;
     choice.append(thumbnail,element('span','',term));
     choice.onclick=()=>{
      selectedWord=entry;
      showReadSelection();
     };
     cards.append(choice);
    }
   }
   if(!wordList.childElementCount)wordList.append(translate(element('p','blog-hint'),'No matching words.'));
  }
  wordSearch.oninput=()=>{renderWords();wordList.scrollTop=0;};
  showReference(false);
  renderWords();
  animalSearch.oninput=()=>{renderAnimalList();animalList.scrollTop=0;};
  read.append(readHeading,readContent);
  if(footer){
   const label=english('p',footer,'blog-read-footer');
   label.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>');
   read.append(label);
  }
  const columns=document.querySelector('.blog-columns');
  columns.classList.add('blog-with-reference');
  columns.prepend(reference,read);

  const writer=document.getElementById('blog-preview');
  const hints=element('div','blog-research');
  const notes=element('section','blog-notes-card');
  const notesTitle=translate(element('h2'),'My Notes');
  notesTitle.id='blog-notes-title';
  notesTitle.tabIndex=-1;
  const noteScroll=element('div','blog-note-list');
  noteScroll.tabIndex=0;
  noteScroll.setAttribute('role','region');
  noteScroll.setAttribute('aria-labelledby',notesTitle.id);
  const table=element('table','blog-notes-table');
  const headers=table.createTHead().insertRow();
  for(const label of ['Animal',...sections.map(section=>section.label)]){
   const header=translate(element('th'),label);
   header.scope='col';
   headers.append(header);
  }
  const noteList=table.createTBody();
  noteScroll.append(table);
  notes.append(notesTitle,noteScroll);
  hints.append(notes);
  if(starters?.length){
   const frames=element('details');
   const examples=element('ul');
   examples.append(...starters.map(text=>english('li',text)));
   frames.append(translate(element('summary'),'Sentence starters'),examples);
   hints.append(frames);
  }
  writer.querySelector('article').before(hints);

  const warning=translate(element('p','blog-research-warning'),'This browser could not save your notes. Keep this tab open.');
  warning.hidden=true;
  warning.setAttribute('role','status');
  document.querySelector('.blog-workspace').append(warning);

  function save(){
   warning.hidden=window.ActivityAutosave.write(key,1,{profile:current?.id,bookmarks:[...kept],collapsedHabitats:[...collapsed],collapsedWordGroups:[...collapsedWordGroups]});
  }
  function name(profile,tag){
   const heading=english(tag,profile.name);
   if(profile.ja){
    const gloss=element('small','blog-animal-gloss',profile.ja);
    gloss.lang='ja';
    heading.append(gloss);
   }
   return heading;
  }
  function renderNotes(){
   noteList.replaceChildren();
   for(const profile of profiles){
    if(!kept.has(profile.id))continue;
    const row=element('tr','blog-animal-notes');
    const animal=element('th');
    animal.scope='row';
    const nameCell=element('div','blog-note');
    const remove=element('button','ah-button ah-button-icon blog-remove-note');
    remove.type='button';
    remove.innerHTML=bookmarkIcon;
    remove.title=window.ActivityHubI18n.t('Remove note');
    remove.setAttribute('aria-label',`${remove.title}: ${profile.name}`);
    remove.onclick=()=>{
     const index=row.sectionRowIndex;
     kept.delete(profile.id);
     save();
     renderNotes();
     updateBookmark();
     const buttons=noteList.querySelectorAll('button');
     (buttons[Math.min(index,buttons.length-1)]||notesTitle).focus();
    };
    nameCell.append(name(profile,'span'),remove);
    animal.append(nameCell);
    row.append(animal);
    for(const section of sections){
     row.insertCell().append(english('span',[].concat(profile[section.id].note).join(', ')));
    }
    noteList.append(row);
   }
   if(!noteList.childElementCount){
    const cell=noteList.insertRow().insertCell();
    cell.colSpan=sections.length+1;
    cell.append(translate(element('span'),'Keep notes in Read.'));
   }
  }
  let bookmarkButton;
  function updateBookmark(){
   bookmarkButton?.setAttribute('aria-pressed',String(kept.has(current?.id)));
  }
  function showReadSelection(){
   tab.click();
   renderRead();
   readContent.scrollTop=0;
   readHeading.querySelector('h1')?.focus({preventScroll:true});
  }
  function renderAnimalList(){
   animalList.replaceChildren();
   const query=animalSearch.value.trim().toLowerCase().replace(/\s+/g,' ');
   const groups=new Map();
   for(const profile of profiles){
    if(query&&![profile.name,profile.ja,profile.pronunciation].some(label=>label?.toLowerCase().includes(query)))continue;
    const primary=tags(profile,'habitat')[0];
    if(!groups.has(primary))groups.set(primary,[]);
    groups.get(primary).push(profile);
   }
   const order=[...habitats,...[...groups.keys()].filter(habitat=>!habitats.includes(habitat)).sort()];
   for(const habitat of order){
    if(!groups.has(habitat))continue;
    const group=element('section','blog-habitat-group');
    const cards=element('div','blog-reference-grid blog-animal-grid');
    cards.id=`blog-habitat-cards-${animalList.childElementCount}`;
    const heading=referenceDisclosure(labelHabitat(habitat),'en',cards,!query&&collapsed.has(habitat),hidden=>{
     if(query)return;
     if(hidden)collapsed.add(habitat);
     else collapsed.delete(habitat);
     save();
    });
    for(const profile of groups.get(habitat)){
     const card=element('button','ah-button ah-choice blog-reference-card blog-animal-card');
     card.type='button';
     card.dataset.animal=profile.id;
     const image=art(profile.image);
     image.loading='lazy';
     card.append(image,name(profile,'span'));
     card.onclick=()=>{
      current=profile;
      selectedWord=undefined;
      save();
      showReadSelection();
     };
     cards.append(card);
    }
    group.append(heading,cards);
    animalList.append(group);
   }
   if(!groups.size)animalList.append(translate(element('p','blog-hint'),'No matching animals.'));
  }
  function detailHeading(name,ja,kana){
   const heading=english('h1',name);
   if(ja){
    const gloss=element('strong','blog-animal-gloss',` ・ ${ja}`);
    gloss.lang='ja';
    heading.append(gloss);
   }
   if(kana){
    const pronunciation=element('small','blog-animal-pronunciation',kana);
    pronunciation.lang='ja';
    heading.append(pronunciation);
   }
   heading.tabIndex=-1;
   return heading;
  }
  function renderRead(){
   bookmarkButton=undefined;
   readHeading.replaceChildren();
   readContent.replaceChildren();
   if(selectedWord){
    const [term,en,ja,picture,equivalent,kana]=selectedWord;
    const heading=detailHeading(term,equivalent,kana);
    const title=element('div','blog-profile-heading');
    title.append(heading);
    readHeading.append(title);
    const detail=element('div','blog-profile-section blog-profile-copy blog-word-detail');
    if(picture)detail.append(dictionaryPicture(picture));
    const language=document.documentElement.lang==='ja'?'ja':'en';
    const definition=element('p','',language==='ja'?ja:en);
    definition.lang=language;
    detail.append(definition);
    readContent.append(detail);
    return;
   }
   if(!current){
    const heading=english('h1',config.title);
    heading.tabIndex=-1;
    readHeading.append(heading,readHint);
    return;
   }

   const profile=current;
   const heading=detailHeading(profile.name,profile.ja,profile.pronunciation);
   const profileHeading=element('div','blog-profile-heading');
   profileHeading.append(heading);
   if(profile.category){
    const badge=translate(element('span','blog-profile-category'),profile.category);
    profileHeading.append(badge);
   }
   const keep=element('button','ah-button ah-button-icon blog-keep-note');
   keep.type='button';
   keep.dataset.i18nAriaLabel='Bookmark animal';
   keep.dataset.i18nTitle='Bookmark animal';
   keep.setAttribute('aria-label',window.ActivityHubI18n.t('Bookmark animal'));
   keep.title=window.ActivityHubI18n.t('Bookmark animal');
   keep.innerHTML=bookmarkIcon;
   keep.onclick=()=>{
    if(kept.has(profile.id))kept.delete(profile.id);
    else kept.add(profile.id);
    save();
    updateBookmark();
    renderNotes();
   };
   bookmarkButton=keep;
   const profileActions=element('div','blog-read-actions');

   profileActions.append(keep);
   profileHeading.append(profileActions);
   readHeading.append(profileHeading);
   const content=element('div','blog-profile-sections');
   for(const section of sections){
    const data=profile[section.id];
    const block=element('section','blog-profile-section');
    const tags=[].concat(data.note);
    const figure=config.reading.imageFor(profile,section);
    const media=element('div','blog-profile-media');
    if(figure)media.append(art(figure,'blog-profile-art'));
    const copy=element('div','blog-profile-copy');
    const question=english('h2',section.question.replace('{name}',profile.name));
    question.id=`blog-question-${section.id}`;
    const words=element('ul','blog-reading-words');
    words.append(...tags.map(tag=>english('li',tag)));
    const fact=Array.isArray(data.fact)?english('ul',undefined,'blog-profile-facts'):english('p');
    if(Array.isArray(data.fact)){
     for(const text of data.fact){
      const item=element('li');
      appendFact(item,text);
      fact.append(item);
     }
    }else appendFact(fact,data.fact);
    copy.append(question,words,fact);
    block.append(media,copy);
    content.append(block);
   }
   readContent.append(content);
   updateBookmark();
  }

  const openGallery=element('button','ah-button blog-bookmark-open');
  openGallery.innerHTML=bookmarkIcon;
  openGallery.append(translate(element('span'),'Images'));
  openGallery.type='button';
  openGallery.hidden=true;
  openGallery.setAttribute('aria-haspopup','dialog');
  document.querySelector('.design-heading').after(openGallery);
  const gallery=element('dialog','ah-dialog blog-image-dialog blog-bookmark-gallery');
  const galleryHeading=element('h2');
  galleryHeading.innerHTML=bookmarkIcon;
  galleryHeading.append(translate(element('span'),'Images'));
  galleryHeading.id='blog-bookmark-heading';
  gallery.setAttribute('aria-labelledby',galleryHeading.id);
  const galleryHeader=element('header','dialog-heading');
  const galleryTitle=element('div','blog-image-dialog-title');
  const limitHint=translate(element('p','blog-hint'),'You can select up to 3 images.');
  limitHint.hidden=true;
  galleryTitle.append(galleryHeading,limitHint);
  const done=translate(element('button','ah-button'),'Done');
  done.type='button';
  const galleryBody=element('div','blog-image-dialog-body');
  galleryHeader.append(galleryTitle,done);
  gallery.append(galleryHeader,galleryBody);
  document.body.append(gallery);
  openGallery.onclick=()=>gallery.showModal();
  done.onclick=()=>gallery.close();
  gallery.addEventListener('close',()=>openGallery.focus());
  function renderDesign(images,busy,atLimit,imageName,toggle){
   limitHint.hidden=!atLimit;
   const addedIds=new Set(images.map(image=>image.id));
   const available=config.images.filter(image=>addedIds.has(image.id)||(kept.has(image.profile)&&profiles.some(profile=>profile.id===image.profile)));
   openGallery.hidden=!available.length;
   const scrollTop=galleryBody.scrollTop;
   galleryBody.replaceChildren();
   if(openGallery.hidden)return;
   const list=element('div','blog-bookmark-images');
   for(const profile of catalog){
    const choices=available.filter(image=>image.profile===profile.id);
    if(!choices.length)continue;
    const group=element('div','blog-bookmark-animal');
    group.append(name(profile,'h4'));
    for(const image of choices){
     const added=addedIds.has(image.id);
     const choice=element('button','ah-button ah-choice');
     choice.type='button';
     choice.disabled=busy||(!added&&atLimit);
     choice.setAttribute('aria-pressed',String(added));
     choice.setAttribute('aria-label',`${profile.name}: ${window.ActivityHubI18n.t(image.label)}`);
     const thumbnail=art(image.src);
     thumbnail.loading='lazy';
     const preview=element('span','blog-bookmark-preview');
     const indicator=element('span','blog-bookmark-indicator');
     indicator.setAttribute('aria-hidden','true');
     indicator.innerHTML=added?'−':'+';
     preview.append(thumbnail,indicator);
     choice.append(preview,translate(element('span'),image.label));
     if(added)choice.append(element('span','',imageName(images.findIndex(item=>item.id===image.id))));
     choice.onclick=()=>{
      toggle(image.id);
      const next=[...galleryBody.querySelectorAll('button')].find(button=>button.getAttribute('aria-label')===choice.getAttribute('aria-label'));
      (next&&!next.disabled?next:done).focus({preventScroll:true});
     };
     group.append(choice);
    }
    list.append(group);
   }
   galleryBody.append(list);
   galleryBody.scrollTop=scrollTop;
  }

  renderAnimalList();
  renderRead();
  renderNotes();
  document.addEventListener('activityhub:languagechange',renderNotes);
  document.addEventListener('activityhub:languagechange',()=>{
   renderReadHint();
   animalSearch.placeholder=window.ActivityHubI18n.t('Search animals');
   renderWords();
   if(selectedWord)renderRead();
  });
  return {
   renderDesign,
   placeNotes(container=hints){container.prepend(notes);},
   beforeView(){if(!read.hidden)readOffset=readContent.scrollTop;},
   afterView(){if(!read.hidden)readContent.scrollTop=readOffset;}
  };
 }};
})();

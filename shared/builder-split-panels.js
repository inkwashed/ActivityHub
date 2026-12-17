/* Shared opt-in Create/Listen panels. Move live controls, retaining listeners. */
window.BuilderListenCollapse=(root,listen,sentence)=>{
 sentence.id=sentence.id||'builder-listen-sentence';
 window.ActivityHubI18n?.register?.({'Listen sentence':'発音する文'});
 const toggle=document.createElement('button');
 toggle.type='button';
 toggle.className='ah-button ah-button-icon builder-listen-toggle';
 toggle.dataset.i18nAriaLabel='Listen sentence';
 toggle.setAttribute('aria-label','Listen sentence');
 toggle.setAttribute('aria-controls',sentence.id);
 toggle.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
 const setCollapsed=collapsed=>{
  sentence.hidden=collapsed;
  toggle.setAttribute('aria-expanded',String(!collapsed));
  if(collapsed)root.setAttribute('data-listen-collapsed','');
  else root.removeAttribute('data-listen-collapsed');
 };
 setCollapsed(true);
 toggle.onclick=()=>setCollapsed(!sentence.hidden);
 listen.append(toggle);
 return setCollapsed;
};

// Measure the natural text height independently of its scroll region.
window.BuilderPanePriority=({column,create,options,actions,listen,sentence})=>{
 const createPanel=create.parentElement,listenPanel=listen.parentElement;
 const content=document.createElement('div');
 content.className='builder-listen-content';
 content.append(...sentence.childNodes);
 sentence.append(content);
 const toggle=document.createElement('button');
 toggle.type='button';
 toggle.className='ah-button ah-button-icon builder-create-toggle';
 const label=create.querySelector('h2').dataset.i18n||'Create';
 const sectionLabel=label==='Explore'?'Explore options':'Create options';
 window.ActivityHubI18n?.register?.({'Create options':'作成オプション','Explore options':'探索オプション'});
 toggle.dataset.i18nAriaLabel=sectionLabel;
 toggle.setAttribute('aria-label',window.ActivityHubI18n?.t(sectionLabel)||sectionLabel);
 options.id=options.id||'builder-create-options';
 if(actions)actions.id=actions.id||'builder-create-actions';
 toggle.setAttribute('aria-controls',[options.id,actions?.id].filter(Boolean).join(' '));
 toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
 create.append(toggle);
 const stacked=matchMedia('(max-width:739px),(max-height:380px)');
 let manualCreate=null, collapsed=false, frame=0;
 const height=node=>node?.getBoundingClientRect().height||0;
 const borders=node=>node.offsetHeight-node.clientHeight;
 const pixels=value=>parseFloat(value)||0;
 const setCreateCollapsed=value=>{
  collapsed=value;
  if(value)column.style.setProperty('--builder-create-row','max-content');
  else column.style.removeProperty('--builder-create-row');
  options.classList.toggle('builder-priority-hidden',value);
  actions?.classList.toggle('builder-priority-hidden',value);
  createPanel.toggleAttribute('data-create-collapsed',value);
  toggle.setAttribute('aria-expanded',String(!value));
 };
 function layout(){
  frame=0;
  const listenCanGrow=!stacked.matches&&!sentence.hidden&&!listenPanel.hidden;
  if(!listenCanGrow){
   if(manualCreate===true)manualCreate=null;
   column.style.removeProperty('--builder-listen-height');
   setCreateCollapsed(manualCreate===false);
   return;
  }
  const available=column.clientHeight-pixels(getComputedStyle(column).rowGap);
  const sentenceStyle=getComputedStyle(sentence);
  const listenChrome=[...listenPanel.children].filter(node=>node!==sentence).reduce((sum,node)=>sum+height(node),borders(listenPanel));
  // Round up after measuring so fractional line heights fit in the scroll pane.
  const wanted=Math.ceil(listenChrome+height(content)+pixels(sentenceStyle.paddingTop)+pixels(sentenceStyle.paddingBottom));
  const createHeader=height(create)+borders(createPanel);
  // Cache the action row while visible. It is removed from layout when collapsed.
  if(!collapsed)actionHeight=height(actions);
  const initial=Math.max(140,available/4,listenChrome);
  const withCreate=Math.max(initial,available-createHeader-actionHeight-96);
  const focusInCreate=options.contains(document.activeElement)||actions?.contains(document.activeElement);
  const canCollapse=available-createHeader>withCreate;
  setCreateCollapsed(manualCreate===false||(manualCreate===null&&canCollapse&&!focusInCreate&&wanted>withCreate+1));
  const listenHeight=collapsed?available-createHeader:Math.min(Math.max(initial,wanted),withCreate);
  column.style.setProperty('--builder-listen-height',Math.floor(Math.max(0,listenHeight))+'px');
 }
 let actionHeight=height(actions);
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(layout);};
 toggle.onclick=()=>{
  if(!collapsed&&(options.contains(document.activeElement)||actions?.contains(document.activeElement))){
   toggle.focus({preventScroll:true});
  }
  manualCreate=collapsed;
  layout();
 };
 const resize=new ResizeObserver(schedule);
 for(const node of [column,create,content,...listenPanel.children,actions].filter(Boolean))resize.observe(node);
 const disclosure=new MutationObserver(schedule);
 for(const node of [sentence,listenPanel])disclosure.observe(node,{attributes:true,attributeFilter:['hidden']});
 stacked.addEventListener('change',schedule);
 column.addEventListener('focusout',schedule);
 layout();
};

(() => {
 const app=document.currentScript.dataset.panelApp;
 if(!app)return;
 const root=document.getElementById('builder'),menu=document.getElementById(app+'-menu');
 const output=root.querySelector('.builder-output');
 menu.classList.add('builder-create-panel');
 if(document.currentScript.dataset.panelDirect!=='true')menu.parentElement.classList.add('builder-create-container');
 const header=(title,id)=>{
  const row=document.createElement('div');row.className='builder-panel-header';
  const heading=document.createElement('h2');heading.id=id;heading.dataset.i18n=title;heading.textContent=title;
  row.append(heading);return row;
 };
 const create=header('Create','builder-create-title'),listen=header('Listen','builder-listen-title');
 // App-by-app trial: keep the existing picker node and its change handler.
 if(document.currentScript.dataset.headerPicker==='true')create.append(menu.querySelector('#piece-picker-wrap'));
 create.append(menu.querySelector('.build-mode-controls'));
 const options=document.createElement('div');options.className='builder-options-scroll';options.tabIndex=0;
 options.setAttribute('role','region');options.setAttribute('aria-labelledby','builder-create-title');
 const actions=menu.querySelector('.pizza-actions,.builder-actions');actions.classList.add('builder-panel-actions');
 for(const node of [...menu.children])if(node!==actions)options.append(node);
 menu.append(create,options,actions);menu.setAttribute('aria-labelledby','builder-create-title');
 listen.append(output.querySelector('.pronunciation-speaker'));
 const difficulty=menu.querySelector('.'+app+'-difficulty-controls')||menu.querySelector('.difficulty-controls');
 if(difficulty)listen.append(difficulty);
 const sentence=document.createElement('div');sentence.className='builder-sentence-scroll';sentence.tabIndex=0;
 sentence.setAttribute('role','region');sentence.setAttribute('aria-labelledby','builder-listen-title');
 while(output.firstChild)sentence.append(output.firstChild);
 output.append(listen,sentence);output.setAttribute('aria-labelledby','builder-listen-title');output.removeAttribute('aria-label');output.removeAttribute('data-i18n-aria-label');
 window.BuilderListenCollapse(root,listen,sentence);
 root.classList.add('builder-split-panels');
 if(typeof ResizeObserver==='function'){
  window.BuilderPanePriority({column:output.parentElement,create,options,actions,listen,sentence});
 }
 // The new options scroller owns its own overflow cue; the outer column no longer scrolls.
 window.BuilderScrollCue(options,options.firstElementChild);
 window.ActivityHubI18n?.apply?.();
})();

/* Shared opt-in Create/Listen panels. Move live controls, retaining listeners. */
(() => {
 const app=document.currentScript.dataset.panelApp;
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
 root.classList.add('builder-split-panels');
 // The new options scroller owns its own overflow cue; the outer column no longer scrolls.
 window.BuilderScrollCue(options,options.firstElementChild);
 window.ActivityHubI18n?.apply?.();
})();

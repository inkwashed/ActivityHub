const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const events={},panel={tagName:'DETAILS',open:false,parentNode:null},target={tagName:'SECTION',getAttribute:k=>k==='data-basic-expand'?'panel':null,scrollIntoView(){this.scrolled=true},parentNode:null};
const nested={tagName:'INPUT',getAttribute:()=>null,parentNode:panel,scrollIntoView(){this.scrolled=true}},links=[{hash:'#dictionary',addEventListener:(k,f)=>events.click=f}],full={href:'index.html?theme=blue&basic=1&other=2#write',getAttribute(){return this.href},setAttribute(k,v){this.href=v}};
const location={hash:'#dictionary'},window={addEventListener:(k,f)=>events[k]=f},document={getElementById:id=>({dictionary:target,panel,nested})[id],querySelectorAll:s=>s==='.basic-tabs a'?links:[full]};
vm.runInNewContext(fs.readFileSync('shared/basic-navigation.js','utf8'),{document,window,location});
assert(panel.open&&target.scrolled,'initial fragment expands linked details');assert.equal(full.href,'index.html?theme=blue&other=2#write');panel.open=false;events.click();assert(panel.open,'click expands before native navigation');panel.open=false;location.hash='#nested';events.hashchange();assert(panel.open&&nested.scrolled,'history/hash navigation expands ancestors');location.hash='#%zz';assert.doesNotThrow(events.hashchange);
for(const folder of ['apps/pizza','apps/parfait','apps/sandwich','apps/class-supplies','apps/paper-craft','apps/my-town','apps/avatar','_dev/builder','myblog/NH6-6']){
 const html=fs.readFileSync(folder+'/basic.html','utf8');assert.match(html,/shared\/basic-shell.css/);assert.match(html,/shared\/basic-navigation.js/);assert.match(html,/class="[^"]*basic-shell/);assert.match(html,/class="basic-content"/);assert.match(html,/data-basic-full/);assert(!/role="tab"|aria-selected=/.test(html));
 if(folder!=='myblog/NH6-6'){assert.match(html,/href="#basic-create"/);assert.match(html,/id="basic-create"/);assert.match(html,/href="#basic-choices"/);assert.match(html,/id="basic-choices"/);assert.match(html,/class="basic-mode-notice"/);}
}
console.log('PASS shared initial/click/history details expansion, safe fragments, clean full-mode retry and nine native-anchor shell consumers.');

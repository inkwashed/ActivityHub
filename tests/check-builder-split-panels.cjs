/* DOM relocation contract: preserve live nodes/listeners and separate scroll owners. */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let lookup;
class Node{
 constructor(){this.children=[];this.attrs={};this.dataset={};this.classList={add:x=>this.added=x};}
 append(...nodes){for(const n of nodes){assert.ok(n);if(n.parentElement)n.parentElement.children.splice(n.parentElement.children.indexOf(n),1);this.children.push(n);n.parentElement=this;}}
 get firstChild(){return this.children[0]||null;}get firstElementChild(){return this.firstChild;}
 setAttribute(k,v){this.attrs[k]=v;}removeAttribute(k){delete this.attrs[k];}
 querySelector(s){return lookup[s];}
}
for(const app of ['pizza','parfait','supplies','craft','town','sandwich']){
const root=new Node(),menu=new Node(),output=new Node(),column=new Node(),mode=new Node(),difficulty=new Node(),speaker=new Node(),actions=new Node(),sauce=new Node(),toppings=new Node(),order=new Node();
lookup={'.builder-output':output,'.build-mode-controls':mode,[['supplies','craft'].includes(app)?'.difficulty-controls':'.'+app+'-difficulty-controls']:difficulty,'.pizza-actions,.builder-actions':actions,'.pronunciation-speaker':speaker};
sauce.append(mode);toppings.append(difficulty);order.append(speaker);menu.append(sauce,toppings,actions);output.append(order);const container=new Node();container.append(menu);column.append(container,output);
if(app==='town'){column.append(menu);}
const picker=new Node();picker.onchange=()=>73;lookup['#piece-picker-wrap']=picker;toppings.append(picker);
const handler=()=>42;speaker.onclick=handler;let applied=0,cue;
vm.runInNewContext(fs.readFileSync('shared/builder-split-panels.js','utf8'),{document:{currentScript:{dataset:{panelApp:app,panelDirect:app==='town'?'true':undefined,headerPicker:app==='craft'?'true':undefined,collapsibleListen:app==='craft'?'true':undefined}},getElementById:id=>({builder:root,[app+'-menu']:menu}[id]),createElement:()=>new Node()},window:{BuilderScrollCue:(node)=>cue=node,ActivityHubI18n:{apply:()=>applied++}}});
const [header,options,footer]=menu.children,[listen,sentence]=output.children;
assert.equal(header.children[app==='craft'?2:1],mode);
if(app==='craft'){assert.equal(header.children[1],picker);assert.equal(picker.onchange(),73);}else assert.equal(picker.parentElement,toppings);assert.equal(footer,actions);assert.deepEqual(options.children,[sauce,toppings]);assert.equal(cue,options);
assert.deepEqual(listen.children.slice(1,3),[speaker,difficulty]);assert.equal(speaker.onclick,handler);assert.equal(speaker.onclick(),42);assert.equal(sentence.children[0],order);assert.equal(order.children.length,0);assert.equal(applied,1);
if(app==='craft'){
 const toggle=listen.children[3];
 assert.equal(toggle.attrs['aria-controls'],sentence.id);
 assert.equal(sentence.hidden,true);
 assert.equal(toggle.attrs['aria-expanded'],'false');
 assert.ok('data-listen-collapsed' in root.attrs);
 toggle.onclick();
 assert.equal(sentence.hidden,false);
 assert.equal(toggle.attrs['aria-expanded'],'true');
 assert.ok(!('data-listen-collapsed' in root.attrs));
 toggle.onclick();
 assert.equal(sentence.hidden,true);
 assert.equal(toggle.attrs['aria-expanded'],'false');
 assert.ok('data-listen-collapsed' in root.attrs);
}else assert.equal(listen.children.length,3);
assert.equal(options.attrs['aria-labelledby'],'builder-create-title');assert.equal(sentence.attrs['aria-labelledby'],'builder-listen-title');
console.log('PASS '+app+' shared panels relocates existing controls intact, isolates option/sentence scroll contents, and labels both regions.');

}

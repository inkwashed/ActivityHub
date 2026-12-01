const fs=require('fs'),vm=require('vm'),assert=require('assert');
class Element {
 constructor(){this.children=[];this.dataset={};this.attrs={};this.style={setProperty(){}};this.dots=[];this.listeners={};this.classList={toggle(){}};}
 set innerHTML(v){this.html=v;if(v.includes('class="dots"'))this.dots=[new Element(),new Element(),new Element()];}
 append(child){child.parent=this;this.children.push(child)}
 get lastElementChild(){return this.children.at(-1)}
 remove(){this.parent.children.splice(this.parent.children.indexOf(this),1)}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,v){this.listeners[k]=v}
 querySelector(s){return this.reveal ||= new Element()}
 querySelectorAll(s){return s==='.dots i'?this.dots:[]}
}
const elements=Object.fromEntries(['#advanced-mode','#pieces','#sauce-options','#topping-options','#clear','#sauce','#sentence','#pizza','#announcement'].map(id=>[id,new Element()]));
const root={querySelector:s=>elements[s],querySelectorAll:s=>s==='[data-sauce]'?elements['#sauce-options'].children:[]};
let frames=new Map(), frameId=0, reduce=false;
const context={requestAnimationFrame:fn=>{frames.set(++frameId,fn);return frameId},cancelAnimationFrame:id=>frames.delete(id),window:{matchMedia:()=>({matches:reduce})},document:{querySelector:s=>s==='#builder'?root:elements[s],createElement:()=>new Element()}};
vm.createContext(context);
for(const file of ['apps/pizza/config.js','shared/builder.js','apps/pizza/builder.js'])vm.runInContext(fs.readFileSync(file,'utf8'),context);
const app=context.window.pizzaBuilder;
const expectedOrder=['cheese','pepperoni','sausage','tomatoes','green-peppers','mushrooms','onions','pineapples','corn'];
assert.deepEqual(Array.from(app.config.toppings,x=>x.id),expectedOrder);
assert.deepEqual(Array.from(app.buttons.keys()),expectedOrder);
expectedOrder.forEach((id,i)=>assert.equal(app.groups.get(id).style.zIndex,i+1));
[...expectedOrder].reverse().forEach(id=>app.setLevel(id,1));
expectedOrder.forEach((id,i)=>assert.equal(app.groups.get(id).style.zIndex,i+1));
app.clear();
assert.equal(app.config.toppings.length,9);assert(app.config.toppings.some(x=>x.id==='sausage'));assert(app.config.toppings.some(x=>x.id==='pepperoni'));assert.equal(app.state.sauce,null);assert.equal(elements['#sauce'].hidden,true);assert.equal(app.config.toppings[0].id,'cheese');
for(const item of app.config.toppings){
 const button=app.buttons.get(item.id),group=app.groups.get(item.id);
 button.listeners.click();assert.equal(group.children.length,item.counts[1]);
 const first=group.children.slice(),styles=first.map(x=>x.style.cssText);
 button.listeners.click();assert.equal(group.children.length,item.counts[2]);
 first.forEach((x,i)=>{assert.equal(group.children[i],x);assert.equal(x.style.cssText,styles[i])});
 button.listeners.click();assert.equal(group.children.length,item.counts[3]);
 button.listeners.click();assert.equal(group.children.length,0);
 for(const p of app.placements(item))assert(Math.hypot(p.x-50,p.y-50)<=37);
}
for(const sauce of app.config.sauces){app.setSauce(sauce.id);assert.equal(app.state.sauce,sauce.id);assert.equal(elements['#sauce-options'].children.filter(x=>x.attrs['aria-pressed']==='true').length,1)}
app.setSauce('tomato');assert.equal(elements['#sauce'].hidden,false);assert(elements['#sauce'].html.includes('sauce-reveal'));
const surface=elements['#sauce'];
const revealPath=surface.html.match(/class="sauce-reveal" d="([^"]+)"/)[1];
const pointsForCheck=[...revealPath.matchAll(/[ML]([\d.-]+) ([\d.-]+)/g)].map(m=>[+m[1],+m[2]]);
const renderedLength=pointsForCheck.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-pointsForCheck[i][0],p[1]-pointsForCheck[i][1]),0);
const dashSpanForCheck=+surface.html.match(/stroke-dasharray="([\d.]+)/)[1];
assert(Math.abs(dashSpanForCheck-renderedLength-32)<1e-8,'dash uses rounded rendered geometry plus safety margin');
for(const visible of [0,1,100,renderedLength])assert(dashSpanForCheck+visible>renderedLength,'next dash cannot appear anywhere on the spiral');

const step=t=>{const pending=[...frames.values()];frames.clear();pending.forEach(fn=>fn(t))};
step(0);assert.equal(surface.reveal.attrs['stroke-width'],'0');
step(200);const early=Number(surface.reveal.attrs['stroke-dashoffset']);assert(early>0);
step(900);assert(Number(surface.reveal.attrs['stroke-dashoffset'])<early);assert.equal(surface.reveal.attrs.d,undefined,'animation never rewrites path geometry');
step(1900);assert(Math.abs(Number(surface.reveal.attrs['stroke-dashoffset'])-32)<1e-8);assert(surface.html.includes('clip-path=')&&surface.html.includes('stroke-dasharray='));assert.equal(surface.reveal.attrs['stroke-width'],'19');assert.equal(frames.size,0);
app.setSauce('bbq');assert.equal(frames.size,1);
app.setSauce('none');assert.equal(frames.size,0);assert.equal(elements['#sauce'].hidden,true);
reduce=true;app.setSauce('alfredo');assert.equal(frames.size,0);assert.equal(surface.reveal.attrs['stroke-width'],'19');reduce=false;
app.setSauce('none');assert.equal(elements['#sauce'].hidden,true);app.setLevel('cheese',1);assert.equal(elements['#sentence'].textContent,'I want cheese with no sauce.');
for(const item of app.config.toppings)app.setLevel(item.id,3);
app.clear();assert.equal(app.state.sauce,null);assert([...app.groups.values()].every(x=>x.children.length===0));assert.equal(elements['#sentence'].textContent,'I want …. '.trim());
console.log('PASS: continuous spiral progression, animation cancellation, reduced motion, all nine topping cycles, cumulative counts, preserved piece identity and placement, boundary limits, sauce selection, and full reset.');

const toggle=elements['#advanced-mode'];
const sentence=()=>elements['#sentence'].textContent;
const advanced=value=>{toggle.checked=value;toggle.listeners.change()};
for(const sauce of app.config.sauces){
 app.clear();app.setSauce(sauce.id);assert.equal(sentence(),`I want a pizza with ${sauce.label}.`);
 app.setLevel('pepperoni',1);assert.equal(sentence(),`I want pepperoni with ${sauce.label}.`);
 advanced(true);assert.equal(sentence(),`I want a little bit of pepperoni with ${sauce.label}.`);
 app.setLevel('pepperoni',3);assert.equal(sentence(),`I want a lot of pepperoni with ${sauce.label}.`);
 app.setLevel('pepperoni',2);assert.equal(sentence(),`I want some pepperoni with ${sauce.label}.`);
 for(const level of [1,2,3]){
  for(const item of app.config.toppings)app.setLevel(item.id,level);
  assert.equal(sentence(),`I want ${['','a little bit of','some of','a lot of'][level]} everything with ${sauce.label}.`);
 }
 advanced(false);assert.equal(sentence(),`I want everything with ${sauce.label}.`);
 app.setLevel('cheese',1);assert.equal(sentence(),`I want everything with ${sauce.label}.`);
 advanced(true);assert(!sentence().includes('everything'));assert(sentence().includes('a little bit of cheese'));
 app.setLevel('corn',0);assert(!sentence().includes('everything'));
 advanced(false);
}
app.clear();app.setLevel('pepperoni',1);advanced(true);assert.equal(sentence(),'I want a little bit of pepperoni.');
const before=app.groups.get('pepperoni').children[0];advanced(false);assert.equal(app.groups.get('pepperoni').children[0],before);
advanced(true);app.clear();assert.equal(app.advancedMode,true);assert.equal(sentence(),'I want ….');
console.log('PASS: basic/advanced sentences, all sauce options, uniform and mixed everything cases, partial selections, live toggle without moving toppings, and mode preserved after clear.');

app.clear();advanced(true);
for(const id of ['pepperoni','sausage','mushrooms'])app.setLevel(id,1);
for(const id of ['green-peppers','corn'])app.setLevel(id,2);
for(const id of ['cheese','tomatoes','pineapples'])app.setLevel(id,3);
assert.equal(sentence(),'I want a little bit of pepperoni, sausage, and mushrooms, some green peppers and corn, and a lot of cheese, tomatoes, and pineapples.');
app.setSauce('tomato');assert(sentence().endsWith('with tomato sauce.'));
app.clear();app.setLevel('cheese',1);app.setLevel('corn',1);assert.equal(sentence(),'I want a little bit of cheese and corn.');
app.setLevel('corn',3);assert.equal(sentence(),'I want a little bit of cheese and a lot of corn.');
app.setLevel('cheese',0);assert.equal(sentence(),'I want a lot of corn.');
app.setLevel('corn',2);assert.equal(sentence(),'I want some corn.');
advanced(false);assert.equal(sentence(),'I want corn.');
console.log('PASS: grouped amounts, list punctuation, empty groups, sauce suffix, and unchanged Basic Mode.');

// Exercise the real translation helper with builder state already populated.
const events={};const label={dataset:{i18n:'Reset'},textContent:'Reset'};
context.document.documentElement={lang:'en'};
context.document.addEventListener=(name,fn)=>{events[name]=fn};
context.document.dispatchEvent=event=>events[event.type]?.();
context.document.querySelectorAll=selector=>selector==='[data-i18n]'?[label]:[];
context.Event=class{constructor(type){this.type=type}};
for(const file of ['shared/i18n.js','shared/ui-ja.js','apps/pizza/ui-ja.js'])vm.runInContext(fs.readFileSync(file,'utf8'),context);
const englishOrder=sentence(),pizzaState=JSON.stringify(app.state),piece=app.groups.get('corn').children[0];
context.window.ActivityHubI18n.setLanguage('ja');
assert.equal(label.textContent,'リセット');assert.equal(context.document.documentElement.lang,'ja');
assert.equal(context.window.ActivityHubI18n.t('Add your toppings'),'トッピングをのせよう');
assert.equal(sentence(),englishOrder);assert.equal(JSON.stringify(app.state),pizzaState);assert.equal(app.groups.get('corn').children[0],piece);
app.setSauce('tomato');assert.equal(sentence(),'I want corn with tomato sauce.');
context.window.ActivityHubI18n.setLanguage('en');assert.equal(label.textContent,'Reset');
assert.equal(context.window.ActivityHubI18n.t('Add your toppings'),'Add your toppings');
context.window.ActivityHubI18n.setLanguage('invalid');assert.equal(context.window.ActivityHubI18n.language,'en');
console.log('PASS: Japanese/English interface switching, English order preservation, activity state/placements unchanged, and invalid language handling.');

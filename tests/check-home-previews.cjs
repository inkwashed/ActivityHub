const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {generate}=require('../scripts/generate-home-previews.cjs');
const first=generate(),second=generate();assert.deepEqual(first,second,'Generation must be deterministic');
assert.deepEqual(Object.keys(first.outputs),['pizza','parfait','sandwich','class-supplies','my-town','paper-craft','my-restaurant']);
const mounted=[];const context={window:{},document:{querySelector:()=>({insertAdjacentHTML:(where,html)=>mounted.push([where,html])})}};
vm.runInNewContext(fs.readFileSync('apps/parfait/glass-art.js','utf8'),context);
const {back,front}=context.window.ParfaitGlass,svg=first.outputs.parfait;
assert.equal(mounted.length,2);assert.ok(svg.includes(back)&&svg.includes(front));
assert.ok(svg.indexOf(back)<svg.indexOf('scoop-syrup')&&svg.indexOf('scoop-syrup')<svg.indexOf(front),'Glass must enclose ingredients');
assert.ok(!svg.includes('non-scaling-stroke'),'No stale glass stroke behavior');
for(const [name,art] of Object.entries(first.outputs)){
 assert.equal(art,fs.readFileSync(`assets/${name}-preview.svg`,'utf8'),`${name}: regenerate previews`);
 assert.match(art,/viewBox="[-\d.]+ [-\d.]+ [\d.]+ [\d.]+"/);assert.ok(!/NaN|undefined|<script|(?:href|src)="https?:/.test(art));
 assert.ok(Buffer.byteLength(art)<100000,'Preview unexpectedly large');
}
assert.deepEqual(first.manifest,JSON.parse(fs.readFileSync('assets/home-previews.json','utf8')),'Sources changed: regenerate previews');
assert.match(fs.readFileSync('apps/class-supplies/index.html','utf8'),/src="sharing.js/);
assert.match(fs.readFileSync('scripts/build-pizza-preview.cjs','utf8'),/require\('\.\/generate-home-previews.cjs'\)/);
const receipt=first.outputs['my-restaurant'];
assert.match(receipt,/>Café Maple<.*>Receipt<.*>2 ×<.*>Maple lunch set<.*>Total<.*>¥1630</);
const home=fs.readFileSync('index.html','utf8');
const nh5=home.match(/<section\b[^>]*id="new-horizon-5"[\s\S]*?<\/section>/)[0];
assert.match(nh5,/<img src="assets\/my-restaurant-preview\.svg\?v=[\da-f]+"[^>]*width="600" height="428">/);
assert.match(nh5,/<h3 lang="en">My Restaurant<\/h3>[\s\S]*?href="apps\/my-restaurant\/"/);
console.log('PASS: seven deterministic production previews, My Restaurant card and receipt, glass layering, and bounded static assets.');

assert.ok(first.outputs["paper-craft"].includes(">H</text>")&&first.outputs["paper-craft"].includes(">I</text>"));assert.ok(!first.outputs["paper-craft"].includes("var(--ah-selected-border)"));

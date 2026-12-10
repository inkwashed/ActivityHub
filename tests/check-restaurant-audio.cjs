const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const w={};vm.runInNewContext(fs.readFileSync('apps/my-restaurant/catalog.js','utf8'),{window:w});
const app=fs.readFileSync('apps/my-restaurant/app.js','utf8'),context={C:w.RestaurantCatalog};vm.createContext(context);vm.runInContext(app.slice(app.indexOf(' function orderPhrase('),app.indexOf(' function renderListen(')),context);
for(const base of ['https://example.test/assets/audio/library.js','file:///example/assets/audio/library.js']){
 const window={};vm.runInNewContext(fs.readFileSync('assets/audio/library.js','utf8'),{window,document:{currentScript:{src:base}},URL});const lib=window.ActivityHubAudio;
 const ids=text=>Array.from(lib.resolveSequence(text)||[lib.resolve(text)],u=>{assert.ok(u,text);return new URL(u).pathname.split('/').pop().split('.')[0]});
 for(const food of w.RestaurantCatalog.all)for(let n=1;n<=99;n++){
  const phrase=context.orderPhrase({source:{key:food.id},name:food.name},n);
  ids('I’d like '+phrase+'.');ids("I'd like "+phrase+'.');
 }
 assert.deepEqual(ids('I’d like a tomato soup and a pizza.'),['id-like','a','tomato-soup','and','a','pizza']);
 assert.deepEqual(ids('I’d like 2 orders of spaghetti.'),['id-like','number-2','orders-of','spaghetti']);
 assert.deepEqual(ids('What would you like?'),['what-would-you-like']);
 assert.equal(lib.resolveSequence('I’d like a Super Special combo.'),null);
 assert.ok(lib.resolve('a').includes('/a.mp3?'));assert.ok(!lib.resolve('a').includes('letter-a'));
}
assert.match(fs.readFileSync('apps/my-restaurant/index.html','utf8'),/data-pronunciation-question>What would you like\?/);
console.log('PASS: all 33 foods at quantities 1–99, straight/curly apostrophes, correct article a, repeat-order prefix, question and custom-name fallback on hosted/file paths.');

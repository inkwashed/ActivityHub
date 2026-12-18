const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const {pathToFileURL, fileURLToPath} = require('node:url');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname, '..');
const app = path.join(root, 'apps/school-tour');
const context = {window: {}, URL, document: {currentScript: {src: ''}}};
vm.createContext(context);
function load(file) {
 context.document.currentScript.src = pathToFileURL(path.join(root,file)).href;
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'), context);
 Object.assign(context,context.window);
}
load('assets/audio/library.js'); load('apps/school-tour/rooms.js');
load('apps/school-tour/route.js'); load('apps/school-tour/route-audio.js');
const {SchoolTour:school,SchoolTourRoute:route,SchoolTourRouteAudio:audio} = context;
const manifest = JSON.parse(fs.readFileSync(path.join(app,'audio-manifest.json')));
assert.equal(manifest.length,72);
assert.deepEqual(fs.readdirSync(path.join(app,'audio')).filter(f=>f.endsWith('.mp3')).sort(),manifest.map(c=>c.file).sort());
for(const clip of manifest) assert.equal(createHash('sha256').update(fs.readFileSync(path.join(app,'audio',clip.file))).digest('hex'),clip.sha256);
const nodes=route.build(school.mapRows); let count=0;
for(const a of school.rooms) for(const b of school.rooms) {
 if(a===b)continue;
 const text=route.directions(route.pathBetween(nodes,a.id,b.id),b.label).map(s=>s.text).join(' ');
 const urls=audio.resolve(text); assert.ok(urls?.length,text);
 for(const url of urls) {assert.ok(!url.includes('/work/')); assert.ok(fs.statSync(fileURLToPath(url)).size>0,url);}
 count++;
}
for(const text of ['', 'Go straight. Unknown sentence.', 'The unknown room is on your left.', 'Turn left. unfinished']) assert.equal(audio.resolve(text),null,text);
assert.equal(audio.resolve('Turn left.')[0],context.ActivityHubAudio.resolve('Turn left.'));
// Exercise the existing local entry/media/route checks without launching a browser.
const source=fs.readFileSync(path.join(root,'tests/check-school-tour-browser.cjs'),'utf8').split('async function verify(')[0];
vm.runInNewContext(source+'\nverifyLocalFiles();',{require,__dirname,URL,console});
console.log(`PASS: 72 hashes, local assets/media versions, ${count} complete routes, shared turns, whole-route rejection.`);
// Exercise the app's actual clip/fallback functions with media failures and cancellation.
(async () => {
 const appSource=fs.readFileSync(path.join(app,'app.js'),'utf8');
 let reject,spoken=[],stops=0;
 const player={pause(){},play(){return new Promise((_,fail)=>{reject=fail})}};
 const status={textContent:''};
 const harness={player,rooms:school.rooms,targetAudio:school.targetAudio,targetSentence:{textContent:'This is my favorite place.'},requestedAudio:0,
  get:()=>status,t:x=>x,routeSpeaker:{stop(){stops++},speak(text){harness.requestedAudio++;player.pause();spoken.push(text)}}};
 vm.createContext(harness);
 vm.runInContext(appSource.slice(appSource.indexOf('  function stopAudio()'),appSource.indexOf('  function renderMap()')),harness);
 harness.play(school.rooms[0].audio.model);reject(new Error('missing'));await Promise.resolve();
 assert.equal(spoken.pop(),school.rooms[0].model.join(' '));
 harness.play(school.rooms[1].audio.phrase);player.onerror();assert.equal(spoken.pop(),school.rooms[1].phrase);
 harness.play(school.targetAudio);harness.stopAudio();reject(new Error('late'));await Promise.resolve();assert.equal(spoken.length,0);
 harness.play(school.rooms[0].audio.name);const previous=reject;harness.play(school.rooms[1].audio.name);previous(new Error('stale'));await Promise.resolve();assert.equal(spoken.length,0);
 assert.ok(stops>=5);
 console.log('PASS: model/phrase whole-text fallback, stale failures, interruption and shared-player cancellation (mock media).');
})().catch(error=>{console.error(error);process.exitCode=1});

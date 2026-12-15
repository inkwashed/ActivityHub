const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
(async()=>{const root=path.resolve(__dirname,'..');const server=http.createServer((req,res)=>{try{let file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);if(file!==root&&!file.startsWith(root+path.sep))throw Error();if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.html':'text/html'})[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404);res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
let browser;try{browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});const context=await browser.newContext(),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
const routes=['apps/pizza','apps/parfait','apps/sandwich','apps/class-supplies','apps/paper-craft','apps/avatar','apps/my-town','apps/school-tour','apps/my-restaurant','apps/post','apps/sentence-explorer','myblog/NH1-5','myblog/NH2-4','myblog/NH6-5','myblog/NH6-6','myblog/journal','_dev/builder'];
for(const route of routes){
 await page.setViewportSize({width:1194,height:834});await page.goto(base+'/'+route+'/');await page.waitForFunction(()=>window.ActivityWorkFiles);assert.equal(await page.locator('#work-file-status').count(),1,route);assert.equal(await page.locator('#work-file-status use').count(),0);await page.locator('#work-file-status').click();
 assert.ok(await page.locator('#work-file-dialog').evaluate(el=>el.open),route);assert.equal(await page.locator('#work-import').isVisible(),false,route+' hidden internal picker');assert.equal(await page.locator('#work-tab-manual img').evaluate(el=>el.complete&&el.naturalWidth>0),true,route+' backup icon');
 const request=page.waitForEvent('download');await page.locator('#work-download').click();const download=await request,archive=JSON.parse(fs.readFileSync(await download.path(),'utf8'));assert.equal(archive.app,'letseigo-work-file');assert.ok(Object.keys(archive.records).length>0,route+' saved data');
 await page.locator('#work-import').setInputFiles({name:'selected-work.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(archive))});await page.locator('#work-file-review').waitFor();assert.equal(await page.locator('#work-import').isVisible(),false,route+' picker stays hidden after selection');assert.match(await page.locator('#work-review-filename').textContent(),/selected-work.json/);assert.equal(await page.locator('#work-restore').textContent(),'Overwrite & Reload');assert.equal(await page.locator('#work-cancel-import').textContent(),'Cancel');const overwrite=await page.locator('#work-restore').boundingBox(),cancel=await page.locator('#work-cancel-import').boundingBox();assert.ok(Math.abs(overwrite.width-cancel.width)<1);assert.ok(Math.abs(overwrite.height-cancel.height)<1);assert.match(await page.locator('#work-review-text').textContent(),/Close all other Let's EiGo! apps before continuing\./);await page.locator('#work-cancel-import').click();
 await page.locator('#work-tab-sync').click();await page.evaluate(()=>ActivityHubI18n.setLanguage('ja',false));assert.equal(await page.locator('#work-file-title').textContent(),'保存と同期');await page.keyboard.press('Escape');assert.ok(await page.locator('#work-file-status').evaluate(el=>el===document.activeElement));
 await page.setViewportSize({width:390,height:664});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' document width');await page.locator('#work-file-status').click();assert.ok(await page.locator('#work-file-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth),route+' phone');await page.keyboard.press('Escape');
}
// Sentence Explorer imports display preferences and keeps entered sentences in the tab.
await page.goto(base+'/apps/sentence-explorer/');
await page.evaluate(()=>{
 localStorage.setItem('letseigo.sentence-explorer.view','both');
 localStorage.setItem('letseigo.sentence-explorer.filters',JSON.stringify({possessive:false}));
});
await page.reload();
assert.equal(await page.locator('[data-view="both"]').getAttribute('aria-pressed'),'true');
await page.locator('#sentence').fill('The dog’s legs aren’t long.');
await page.locator('#sentence-form button[type="submit"]').click();
await page.locator('#work-file-status').click();
const explorerDownload=page.waitForEvent('download');
await page.locator('#work-download').click();
const explorerArchive=JSON.parse(fs.readFileSync(await (await explorerDownload).path(),'utf8'));
const explorerView='letseigo.app.sentence-explorer.view',explorerFilters='letseigo.app.sentence-explorer.filters';
assert.equal(JSON.parse(explorerArchive.records[explorerView]),'both');
assert.equal(JSON.parse(explorerArchive.records[explorerFilters]).possessive,false);
assert.ok(!JSON.stringify(explorerArchive).includes('The dog’s legs'));
explorerArchive.records[explorerView]=JSON.stringify('words');
explorerArchive.records[explorerFilters]=JSON.stringify({possessive:true});
await page.locator('#work-import').setInputFiles({name:'diagram-preferences.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(explorerArchive))});
await page.locator('#work-file-review').waitFor();
await Promise.all([page.waitForNavigation(),page.locator('#work-restore').click()]);
assert.equal(await page.locator('[data-view="words"]').getAttribute('aria-pressed'),'true');
await page.locator('#history button').click();
assert.equal(await page.locator('#diagram .word-possessive-marker').count(),1);

// A live Blog's pagehide persistence must not overwrite imported replacement text.
await page.goto(base+'/myblog/NH1-5/');await page.waitForFunction(()=>window.ActivityWorkFiles);await page.locator('#work-file-status').click();await page.evaluate(()=>ActivityHubI18n.setLanguage('en',false));
const records=await page.evaluate(()=>ActivityWorkFiles.snapshot());const key='letseigo.app.myblog-nh1-5',draft=JSON.parse(records[key]);draft.value.fields.body='Restored from the work file.';records[key]=JSON.stringify(draft);
await page.locator('#work-import').setInputFiles({name:'restore.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'letseigo-work-file',version:1,records}))});await page.locator('#work-file-review').waitFor();await Promise.all([page.waitForNavigation(),page.locator('#work-restore').click()]);assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).value.fields.body,key),'Restored from the work file.');
// POST uses its own delayed/pagehide writer rather than ActivityAutosave.
await page.goto(base+'/apps/post/');await page.waitForFunction(()=>window.ActivityWorkFiles);await page.locator('#work-file-status').click();const postRecords=await page.evaluate(()=>ActivityWorkFiles.snapshot()),post=JSON.parse(postRecords['little-postcard-draft-v1']);post.heading='RESTORED';postRecords['little-postcard-draft-v1']=JSON.stringify(post);
await page.locator('#work-import').setInputFiles({name:'post.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'letseigo-work-file',version:1,records:postRecords}))});await page.locator('#work-file-review').waitFor();await Promise.all([page.waitForNavigation(),page.locator('#work-restore').click()]);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('little-postcard-draft-v1')).heading),'RESTORED');
for(const route of routes.filter(route=>!['apps/post','apps/school-tour','myblog/journal','myblog/NH1-5','myblog/NH2-4','myblog/NH6-5'].includes(route))){const basic=route+'/basic.html';if(!fs.existsSync(path.join(root,basic)))continue;await page.goto(base+'/'+basic);assert.equal(await page.locator('#basic-work-files').count(),1);assert.match(await page.locator('#basic-work-files').getAttribute('href'),/save-sync=1/);}
const sibling=await context.newPage();await sibling.goto(base);await sibling.waitForFunction(()=>window.ActivityWorkFiles);
await page.goto(base+'/apps/pizza/');await page.locator('#work-file-status').click();const anotherDownload=page.waitForEvent('download');await page.locator('#work-download').click();const exported=await anotherDownload;await sibling.waitForFunction(name=>document.querySelector('#work-last-file').textContent.includes(name),exported.suggestedFilename());await sibling.close();
await page.goto(base+'/?save-sync=1');await page.locator('#work-file-dialog').waitFor({state:'visible'});
await page.goto(require('node:url').pathToFileURL(path.join(root,'apps/pizza/index.html')).href);await page.locator('#work-file-status').click();assert.equal(await page.locator('#work-tab-manual img').evaluate(el=>el.complete&&el.naturalWidth>0),true);await page.keyboard.press('Escape');
assert.deepEqual(errors,[]);console.log('PASS 17 app entrypoints: modal, export, icons, Japanese, keyboard, phone; Sentence Explorer preferences; live Blog/POST import persistence; Basic links; local-file loading.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1});

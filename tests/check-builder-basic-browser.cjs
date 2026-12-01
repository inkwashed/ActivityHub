const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const routes=['apps/pizza','apps/parfait','apps/sandwich','apps/class-supplies','apps/paper-craft','apps/my-town','apps/avatar','_dev/builder'];
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});try{
 for(const route of routes)for(const mode of ['missing-dialog','blocked-core']){
  const p=await browser.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(missing=>{localStorage.setItem('full-draft-sentinel','keep');if(missing)HTMLDialogElement.prototype.showModal=undefined;},mode==='missing-dialog');
  if(mode==='blocked-core'){const core=/pizza|parfait|sandwich/.test(route)?'builder.js':route==='_dev/builder'?'lab.js':'app.js';await p.route('**/'+core+'*',r=>r.abort());}
  await p.goto('file://'+path.resolve(route+'/index.html'));await p.waitForURL('**/basic.html');assert.ok(await p.locator('[data-basic-item]').count()>0,route);assert.equal(await p.locator('dialog').count(),0);
  await p.locator('[data-basic-item]').first().click();assert.ok(await p.locator('#basic-preview svg').count(),route+' preview');assert.equal(await p.evaluate(()=>localStorage.getItem('full-draft-sentinel')),'keep');
  await p.reload();await p.locator('[data-basic-item]').first().waitFor();assert.ok(await p.locator('[aria-pressed="true"]').count()>0);await p.locator('#basic-reset').click();assert.equal(await p.evaluate(()=>localStorage.getItem('full-draft-sentinel')),'keep');await p.close();
 }
 console.log('PASS all eight Builder missing-dialog/failed-dependency redirects, basic interactions, reload/reset and preserved full storage.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});

const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const folders=['apps/pizza','apps/parfait','apps/sandwich','apps/class-supplies','apps/paper-craft','apps/my-town','apps/avatar','_dev/builder','myblog/NH6-6'];
(async()=>{const b=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});let cases=0;try{
for(const folder of folders)for(const [width,height] of [[1133,744],[768,1024],[390,844],[844,240]]){
 const p=await b.newPage({viewport:{width,height}});await p.goto(pathToFileURL(path.resolve(folder+'/basic.html')).href);await p.locator('.basic-tabs a').first().waitFor();
 for(const enlarged of [false,true]){
  await p.evaluate(enlarged=>{document.documentElement.style.fontSize=enlarged?'200%':'';},enlarged);
  const layout=await p.evaluate(()=>{const main=document.querySelector('.basic-content'),nav=document.querySelector('.basic-navigation');return {width:document.documentElement.scrollWidth,viewport:innerWidth,navBottom:nav.getBoundingClientRect().bottom,mainTop:main.getBoundingClientRect().top,overflow:getComputedStyle(main).overflowY};});
  assert(layout.width<=layout.viewport+1,folder+' horizontal overflow');assert(layout.mainTop>=layout.navBottom-1,folder+' navigation overlaps content');
  if(height>300){
   const split=folder==='myblog/NH6-6'&&width>=864&&height>=512;
   assert.equal(layout.overflow,split?'hidden':'auto');
   const before=await p.locator('.basic-navigation').boundingBox();
   if(split){
    const reference=p.locator('.basic-reference-pane');
    const writing=p.locator('.basic-writing-pane');
    const referenceBox=await reference.boundingBox();
    const writingBox=await writing.boundingBox();
    assert.equal(referenceBox.y,writingBox.y);
    const referenceTabs=await p.locator('.basic-reference-tabs').boundingBox();
    const writingTabs=await p.locator('.basic-tab-group').last().boundingBox();
    assert.equal(referenceTabs.x,referenceBox.x);
    assert.equal(referenceTabs.width,referenceBox.width);
    assert.equal(writingTabs.x,writingBox.x);
    assert.equal(writingTabs.width,writingBox.width);
    assert(Math.abs(referenceBox.width/(referenceBox.width+writingBox.width)-0.3)<0.01);
    await reference.evaluate(pane=>{pane.scrollTop=0;});
    await writing.evaluate(pane=>{pane.scrollTop=0;});
    await reference.evaluate(pane=>{pane.scrollTop=pane.scrollHeight;});
    assert(await reference.evaluate(pane=>pane.scrollTop>0));
    assert.equal(await writing.evaluate(pane=>pane.scrollTop),0);
    await p.locator('.basic-tabs a[href="#write"]').click();
    assert(await writing.evaluate(pane=>pane.scrollTop>0));
   }else{
    await p.evaluate(()=>{const main=document.querySelector('.basic-content');main.scrollTop=main.scrollHeight;});
   }
   assert.deepEqual(await p.locator('.basic-navigation').boundingBox(),before,folder+' nav stays visible');
   assert.equal(await p.evaluate(()=>scrollY),0);
  }
  const sectionLink=folder==='myblog/NH6-6'?p.locator('.basic-tabs a[href="#dictionary"]'):p.locator('.basic-tabs a').last();
  await sectionLink.focus();await p.keyboard.press('Enter');
  const fragment=await sectionLink.getAttribute('href');assert.equal(await p.evaluate(()=>location.hash),fragment);if(folder==='myblog/NH6-6')assert(await p.locator('#dictionary > h2').isVisible());
  const href=await p.locator('[data-basic-full]').getAttribute('href');assert(!/[?&]basic=/.test(href));cases++;
 }
 await p.close();
}
console.log('PASS '+cases+' Basic shell geometry/enlarged-text cases, native section keys/fragments, and clean full retry.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});

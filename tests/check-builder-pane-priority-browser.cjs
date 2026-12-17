const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 try{
  const pages=['pizza','parfait','sandwich','class-supplies','paper-craft','my-town','school-tour','my-restaurant'];
  for(const app of pages){
   const page=await browser.newPage({viewport:{width:1133,height:744}});
   await page.goto(pathToFileURL(path.resolve(__dirname,'../apps',app,'index.html')).href);
   if(app==='my-restaurant')await page.locator('#serve-mode').check();
   const listen=page.locator('.builder-listen-toggle');
   const toggle=page.locator('.builder-create-toggle');
   const createOptions=page.locator(app==='school-tour'?'.explore-body':'.builder-options-scroll');
   await toggle.waitFor({state:'visible'});
   if(app!=='school-tour'){
    assert.equal(await listen.getAttribute('aria-expanded'),'false',app);
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'),'false',app+' folds while Listen is closed');
    assert.equal(await createOptions.isVisible(),false);
    await toggle.click();
    assert.equal(await createOptions.isVisible(),true);
    await listen.click();
   }
   const content=page.locator('.builder-listen-content');
   await toggle.waitFor({state:'visible'});
   const pane=content.locator('..');
   await content.evaluate(el=>el.textContent='Go straight.');
   await page.waitForFunction(()=>document.querySelector('.builder-create-toggle').getAttribute('aria-expanded')==='true');
   const before=await pane.evaluate(el=>el.clientHeight);
   if(app==='my-town'){
    await content.evaluate(el=>{el.style.minHeight='173.375px';});
    await page.waitForFunction(before=>document.querySelector('.builder-listen-content').parentElement.clientHeight>before,before);
    assert.ok(await pane.evaluate(el=>{
     const style=getComputedStyle(el);
     const required=el.firstElementChild.getBoundingClientRect().height+parseFloat(style.paddingTop)+parseFloat(style.paddingBottom);
     return el.getBoundingClientRect().height>=required;
    }),'Listen fits fractional-height route steps when Create has room');
    await content.evaluate(el=>{el.style.minHeight='';});
    await page.waitForFunction(before=>document.querySelector('.builder-listen-content').parentElement.clientHeight===before,before);
   }
   await content.evaluate(el=>el.textContent=('Go straight and turn left at the next corner. ').repeat(5));
   await page.waitForFunction(before=>document.querySelector('.builder-listen-content').parentElement.clientHeight>before,before);
   const middle=await pane.evaluate(el=>el.clientHeight);
   assert.equal(await toggle.getAttribute('aria-expanded'),'true',app+' keeps Create open for medium text');
   await createOptions.focus();
   await content.evaluate(el=>el.textContent=('Go straight and turn right at the next corner. ').repeat(100));
   await page.waitForFunction(middle=>document.querySelector('.builder-listen-content').parentElement.clientHeight>middle,middle);
   assert.equal(await toggle.getAttribute('aria-expanded'),'true',app+' keeps focused options open');
   await pane.focus();
   await page.waitForFunction(()=>document.querySelector('.builder-create-toggle').getAttribute('aria-expanded')==='false');
   assert.ok(await pane.evaluate((el,middle)=>el.scrollHeight>el.clientHeight&&el.clientHeight>=middle,middle),app);
   await toggle.click();
   assert.equal(await toggle.getAttribute('aria-expanded'),'true',app);
   await page.waitForFunction(middle=>document.querySelector('.builder-listen-content').parentElement.clientHeight>middle,middle);
   assert.ok(await createOptions.isVisible(),app+' allows both expanded panes');
   const grown=await pane.evaluate(el=>el.clientHeight);
   await content.evaluate(el=>el.textContent='Go straight.');
   await page.waitForFunction(grown=>document.querySelector('.builder-listen-content').parentElement.clientHeight<grown,grown);
   await content.evaluate(el=>el.textContent=('Go straight and turn right at the next corner. ').repeat(100));
   await listen.click();
   await toggle.waitFor({state:'visible'});
   await listen.click();
   await page.waitForFunction(()=>document.querySelector('.builder-create-toggle').getAttribute('aria-expanded')==='false');
   await content.evaluate(el=>el.textContent='Go straight.');
   await page.waitForFunction(()=>document.querySelector('.builder-create-toggle').getAttribute('aria-expanded')==='true');
   await page.setViewportSize({width:390,height:800});
   await toggle.waitFor({state:'visible'});
   assert.ok(await pane.isVisible(),app+' keeps Listen available in stacked layout');
   await toggle.click();
   assert.equal(await createOptions.isVisible(),false,app+' folds on phones');
   await listen.click();
   assert.equal(await createOptions.isVisible(),false,app+' keeps explicit fold when Listen closes');
   await toggle.click();
   assert.equal(await createOptions.isVisible(),true,app+' reopens on phones');
   await page.setViewportSize({width:844,height:360});
   await toggle.waitFor({state:'visible'});
   console.log('PASS',app,{before,middle});
   await page.close();
  }
  const guide=await browser.newPage({viewport:{width:1133,height:744}});
  await guide.goto(pathToFileURL(path.resolve(__dirname,'../docs/style-guide.html')).href);
  await guide.locator('#listen-demo-length').click();
  await guide.waitForFunction(()=>document.querySelector('.builder-create-toggle').getAttribute('aria-expanded')==='false');
  console.log('PASS interactive style guide demonstrates Create folding for long text.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

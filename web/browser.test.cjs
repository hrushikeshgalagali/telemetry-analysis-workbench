'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1100,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve('web/index.html')).href);
  await page.getByRole('status').waitFor();
  assert.match(await page.locator('#message').innerText(),/9 samples analyzed/);
  assert.equal(await page.locator('#events tr').count(),2);
  await page.locator('#limit').fill('50');await page.locator('#run').click();
  assert.match(await page.locator('#events').innerText(),/No threshold excursions/);
  await page.locator('#file').setInputFiles({name:'capture.csv',mimeType:'text/csv',buffer:Buffer.from('time_s,value\n0,60\n1,70')});
  await page.getByText('capture.csv · 2 samples analyzed').waitFor();
  assert.match(await page.locator('#events').innerText(),/Open at last sample/);
  await page.locator('#file').setInputFiles({name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from('time_s,value\n0,1\n0,2')});
  await page.getByText('Timestamps must increase strictly').waitFor();
  assert.equal(await page.locator('#metrics .metric').count(),0);
  await page.getByRole('button',{name:'Load example'}).click();
  await page.locator('#limit').fill('30');await page.locator('#run').click();
  assert.equal(await page.locator('#events tr').count(),2);
  await page.screenshot({path:'dashboard-desktop.png',fullPage:true});
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.screenshot({path:'dashboard-mobile.png',fullPage:true});
  assert.deepEqual(errors,[]);
  console.log('PASS: example, threshold, file upload, invalid input, recovery, mobile width, no JS errors');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

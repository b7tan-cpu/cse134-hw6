const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium,expect}=require('@playwright/test');
const endpoint='https://api.github.com/repos/b7tan-cpu/cse134-hw5/commits?per_page=3';
const origin=process.env.TEST_BASE_URL || 'http://127.0.0.1:8086/';
const url=new URL('projects/accessible-portfolio/',origin).href;
const fixture=[{sha:'a'.repeat(40),commit:{message:'<img src=x onerror=alert(1)>\nDetails',committer:{date:'2026-11-23T12:00:00Z'}}}];

test('component safely renders, recovers, persists preferences and works without JS',async()=>{
 const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL || 'chrome',headless:true});
 try {
 const context=await browser.newContext(); const page=await context.newPage();
 let mode='success';
 await page.route(endpoint,async route=>{
  if(mode==='network')return route.abort('failed');
  return route.fulfill({status:mode==='http'?403:200,contentType:'application/json',body:JSON.stringify(mode==='bad'?{invalid:true}:fixture)});
 });
 await page.goto(url);
 const widget=page.locator('repo-activity');
 await widget.getByText('Loaded 1 recent commits from GitHub.',{exact:true}).waitFor();
 assert.equal(await widget.locator('li a').textContent(),fixture[0].commit.message.split('\n')[0]);
 assert.equal(await widget.locator('img').count(),0);
 // Operate the surrounding control and the shadow-DOM button using the keyboard.
 const compact=page.locator('[data-activity-compact]');
 await compact.focus(); await page.keyboard.press('Enter');
 assert.equal(await compact.getAttribute('aria-pressed'),'true');
 assert.equal(await widget.locator('time').isVisible(),false);
 await page.reload();
 await widget.getByText('Loaded 1 recent commits from GitHub.',{exact:true}).waitFor();
 assert.equal(await compact.getAttribute('aria-pressed'),'true');
 for(const failure of ['http','bad','network']){
  mode=failure;
  await widget.getByRole('button').focus(); await page.keyboard.press('Enter');
  await widget.getByText(/Could not refresh/).waitFor();
  assert.equal(await widget.locator('li').count(),1);
  assert.equal(await widget.getByRole('button').textContent(),'Try again');
  mode='success'; await widget.getByRole('button').click();
  await widget.getByText('Loaded 1 recent commits from GitHub.',{exact:true}).waitFor();
 }
 mode='network'; await page.reload(); await widget.getByText(/Could not load/).waitFor();
 assert.equal(await widget.locator('li').count(),0);
 mode='success'; await widget.getByRole('button').click(); await widget.getByText(/Loaded 1/).waitFor();
 await page.locator('[data-theme-toggle]').click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 const dark=await widget.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.panel')).backgroundColor);
 await page.locator('[data-theme-toggle]').click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','light');
 assert.notEqual(await widget.evaluate(el=>getComputedStyle(el.shadowRoot.querySelector('.panel')).backgroundColor),dark);
 await page.setViewportSize({width:375,height:812});
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 require('node:fs').mkdirSync('test-results',{recursive:true});
 await page.screenshot({path:'test-results/component-mobile.png',fullPage:true});
 const noJS=await browser.newContext({javaScriptEnabled:false}); const staticPage=await noJS.newPage();
 await staticPage.goto(url); assert(await staticPage.getByRole('heading',{name:'Accessible Portfolio',exact:true}).isVisible());
 assert(await staticPage.getByRole('link',{name:'Browse the foundation’s commit history on GitHub'}).isVisible());
 await staticPage.getByRole('link',{name:'Projects',exact:true}).click();
 assert.equal(await staticPage.locator('main article').count(),3);
 for(const href of await staticPage.locator('main article h2 a').evaluateAll(as=>as.map(a=>a.href))){
  await staticPage.goto(href); assert(await staticPage.getByRole('link',{name:'Return to all projects'}).isVisible());
 }
 await noJS.close();
 // Blocked storage must leave controls usable.
 const blocked=await browser.newContext(); await blocked.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})});
 const blockedPage=await blocked.newPage(); await blockedPage.route(endpoint,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(fixture)}));
 await blockedPage.goto(url); await blockedPage.locator('[data-activity-compact]').click();
 assert.equal(await blockedPage.locator('repo-activity').getAttribute('compact'),'');
 await blocked.close(); await context.close();
 }finally{await browser.close()}
});

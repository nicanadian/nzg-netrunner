'use strict';
const assert=require('node:assert/strict');
const {createServer}=require('../server.cjs');
const {chromium}=require('playwright-core');
const api=require('../engine/deck-document.js');
const base=require('../engine/deck-catalog.js');
(async()=>{
  const {gatewayNetDecks:decks}=await import('../app/gateway-net-decks.mjs');
  const {gatewayVariants}=await import('../app/ready-made-decks.mjs');
  const all=[...base.catalog,...gatewayVariants,...decks];
  assert.equal(new Set(all.map(d=>api.contentKey(d.document||{...d,pool:'gateway-v1'}))).size,25);
  for(const d of decks){
    assert(Object.isFrozen(d.document.cards));
    assert(api.validate(d.document).valid);
    assert(d.document.source.url.endsWith(d.document.source.externalId));
    for(const id of d.guide.keys)assert(d.cards.some(([code])=>code===id));
  }
  const server=createServer();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome'});
    const errors=[];
    for(const d of decks){
      const p=await browser.newPage({viewport:{width:1366,height:768}});
      p.setDefaultTimeout(6000);
      p.on('pageerror',e=>errors.push(e.message));
      await p.goto('http://127.0.0.1:'+server.address().port);
      await p.click('#net-deck-button');
      await p.click('[data-guide-side="'+d.side+'"]');
      assert.equal(await p.locator('.net-library article').count(),5);
      const tile=p.locator('article').filter({has:p.locator('[data-play-guide="'+d.id+'"]')});
      await tile.locator('.net-keys button').first().click();
      await p.click('[data-preview-close]');
      await tile.locator('[data-play-guide]').click();
      assert.equal(await p.inputValue('#your-deck'),d.id);
      await p.click('#your-character-summary [data-open-plan]');
      await p.waitForSelector('#deck-dialog .net-guide[open]');
      await p.keyboard.press('Escape');
      await p.click('#start-button');
      await p.waitForFunction(()=>window.localTable?.state?.decision);
      assert.equal(await p.evaluate(side=>localTable.state[side].identity.number,d.side),d.identity);
      await p.click('#menu-button');
      await p.click('#matchup-decks-button');
      await p.click('#deck-dialog .net-guide summary');
      assert((await p.innerText('#deck-dialog .net-guide')).includes(d.guide.combo));
      await p.close();
    }
    const p=await browser.newPage({viewport:{width:390,height:844}});
    await p.goto('http://127.0.0.1:'+server.address().port);
    await p.click('#build-deck-button');
    await p.click('[data-guides]');
    assert(await p.locator('.deck-builder').evaluate(el=>el.scrollWidth<=el.clientWidth));
    await p.locator('.net-library [data-edit]').first().click();
    await p.click('.deck-builder .net-guide summary');
    await p.locator('.net-guide .net-keys button').last().click();
    await p.click('[data-preview-close]');
    assert.equal(await p.inputValue('#builder-name'),'Fundamentals · custom');
    assert.deepEqual(errors,[]);
    console.log('PASS ten distinct Gateway net-decks, card previews, both sides, live matchup guides and mobile tuning');
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

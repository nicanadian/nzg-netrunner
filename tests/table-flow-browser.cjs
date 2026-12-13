'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const {createServer}=require('../server.cjs');
const {session}=require('../eval/click-audit/runner.json');

(async()=>{
  const server=createServer();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({channel:'chrome'});
    const errors=[];
    async function open(version,choices=session.choices){
      const page=await browser.newPage({viewport:{width:1366,height:768}});
      page.setDefaultTimeout(6000);
      page.on('pageerror',e=>errors.push(e.message));
      await page.addInitScript(save=>localStorage.setItem('netrunner-local-table-v1',JSON.stringify(save)),
        {...session,choices:choices.filter(c=>c.version<version)});
      await page.goto('http://127.0.0.1:'+server.address().port);
      await page.click('#resume-button');
      await page.waitForFunction(v=>localTable.state?.version===v&&!localTable.busy,version);
      return page;
    }
    const initial=await open(31);
    await initial.click('#hand [data-card="c61"]');
    await initial.click('[data-inspect-command="install"]');
    await initial.click('#hand [data-card="c58"]');
    await initial.waitForSelector('#inspect-pending');
    await initial.waitForSelector('[data-inspect-command="install"]');
    await initial.keyboard.press('Escape');
    await initial.click('#menu-button');
    await initial.selectOption('#playback-speed','decisions');
    await initial.reload();
    await initial.waitForFunction(()=>document.querySelector('#playback-speed').value==='decisions');
    await initial.close();

    const agenda=await open(204);
    assert.match(await agenda.innerText('.agenda-reveal'),/Send a Message.*3 points/s);
    assert.match(await agenda.innerText('#access-card'),/Corp may rez/);
    await agenda.click('[data-command="steal"]');
    await agenda.waitForSelector('#match-event.score');
    assert.match(await agenda.innerText('#match-event'),/Runner steals.*Send a Message/s);
    await agenda.close();

    const encounter=await open(339);
    assert.match(await encounter.innerText('.encounter-tool:first-of-type'),/Botulus/);
    await encounter.click('.encounter-tool .ability-action');
    await encounter.waitForFunction(()=>!localTable.busy&&localTable.state.version===340);
    assert.equal(await encounter.evaluate(()=>localTable.state.decision.commands[0].options.length),2);
    await encounter.close();
    // Move Botulus to Palisade and run that remote instead of HQ.
    const branch=session.choices.map(c=>c.version===331?{...c,index:2}:c.version===334?{...c,index:3}:c);
    const single=await open(339,branch);
    await single.click('[data-single-virus]');
    await single.waitForFunction(()=>!localTable.busy&&localTable.state.phase.identifier==='Run 4.3');
    assert.equal(await single.evaluate(()=>localTable.state.run.card.subroutines[0].broken),true);
    await single.waitForSelector('#run-footer [data-command="jack"]');
    await single.close();

    const late=await open(402);
    assert.match(await late.innerText('.run-risk'),/ends the run/);
    assert.equal(await late.evaluate(()=>document.querySelector('#rig').scrollWidth<=document.querySelector('#rig').clientWidth),true);
    await late.click('[data-plan-review="c58"]');
    await late.waitForFunction(()=>!localTable.busy&&localTable.state.phase.identifier==='Run 4.3');
    await late.close();
    assert.deepEqual(errors,[]);
    console.log('PASS Chrome inspector refresh, playback preference, agenda access and scoring, encounter choices');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),{createGame,CORE_SCRIPTS}=require('../engine/runtime.cjs');
const plain=v=>JSON.parse(JSON.stringify(v));
const disabled=createGame({queryOptimizations:false});try{assert.equal(disabled.context.NRQueryPerformance.settings.traversal,false);assert.equal(disabled.context.NRQueryPerformance.settings.triggers,false);assert.equal(disabled.context.InstalledCards,disabled.context.NRQueryPerformance.references.InstalledCards);assert.equal(disabled.context.ChoicesActiveTriggers,disabled.context.NRQueryPerformance.references.ChoicesActiveTriggers);}finally{disabled.close();}
for(const mode of ['gateway','core','vantage']){
 const g=createGame({core:mode==='core',vantage:mode==='vantage'});
 try{const pool=mode==='gateway'?'gateway-v1':mode==='core'?'core-v1':'vantage-preview-v1',rules=mode==='gateway'?'26.03-local-2':mode==='core'?'26.03-core-2':'26.03-vantage-3',decks=require('../engine/deck-catalog.js'),docs=require('../engine/deck-profiles.cjs').forPool(pool).documents;
  g.api.boot({side:'runner',control:'scripted',seed:'query-'+mode,rulesVersion:rules,...(mode!=='gateway'?{cardPool:pool}:{}),deckDocuments:Object.fromEntries(['runner','corp'].map(side=>[side,docs.normalize({...decks.catalog.find(d=>d.id===decks.defaults[side]),pool})]))});
  const ctx=g.context,refs=ctx.NRQueryPerformance.references;
  function compare(){for(const p of [null,ctx.runner,ctx.corp]){assert.deepEqual(Array.from(ctx.InstalledCards(p)),Array.from(refs.InstalledCards(p)),mode+' installed order');assert.deepEqual(Array.from(ctx.AllCards(p)),Array.from(refs.AllCards(p)),mode+' all order');}for(const name of ['testCallback','modifyHasAbilities','modifyStrength','responseOnRunSuccessful'])for(const p of [null,ctx.runner,ctx.corp]){const a=ctx.ChoicesActiveTriggers(name,p),b=refs.ChoicesActiveTriggers(name,p);assert.deepEqual(Array.from(a,x=>[x.card,x.label]),Array.from(b,x=>[x.card,x.label]),mode+' '+name);}}
  vm.runInContext(`var first=runner.grip[0],second=runner.grip[1];MoveCard(first,runner.rig.resources);MoveCard(second,runner.rig.resources);first.testCallback={text:'first',Resolve(){}};second.testCallback={text:'second',Resolve(){}};`,ctx);compare();
  const list=ctx.InstalledCards();list.reverse();list.length=0;compare();
  vm.runInContext(`runner.rig.resources.reverse();`,ctx);compare();
  vm.runInContext(`delete first.testCallback;second.testCallback={text:'new',Resolve(){}};`,ctx);compare();
  vm.runInContext(`MoveCard(second,runner.heap);second.testCallback.availableWhenInactive=true;`,ctx);compare();
  vm.runInContext(`var host=corp.HQ.cards.find(c=>c.cardType==='ice');MoveCard(host,corp.RnD.ice);MoveCard(first,host.hostedCards=[]);first.host=host;first.testCallback={Resolve(){}};`,ctx);compare();
  vm.runInContext(`host.rezzed=true;host.testCallback={text:'host',Resolve(){}};`,ctx);compare();vm.runInContext(`host.rezzed=false;`,ctx);compare();
  vm.runInContext(`var linger={testCallback:{text:'linger',Resolve(){}}};lingeringEffects.push(linger);`,ctx);compare();vm.runInContext(`lingeringEffects.pop();`,ctx);compare();
  // Eligibility modifier mutates another callback during native traversal.
  vm.runInContext(`var gate=runner.rig.resources[0]||second;MoveCard(gate,runner.rig.resources);gate.modifyHasAbilities={Resolve(card){if(card===host)second.testCallback={text:'changed live',availableWhenInactive:true,Resolve(){}};return true;}};`,ctx);compare();
  vm.runInContext(`host.rezzed=true;var late=runner.grip[0];delete late.testCallback;gate.modifyHasAbilities.Resolve=function(card){if(card===host)late.testCallback={text:'added during scan',availableWhenInactive:true,Resolve(){}};return true;};`,ctx);
  const indexed=Array.from(ctx.ChoicesActiveTriggers('testCallback'),x=>[x.card,x.label]);vm.runInContext(`delete late.testCallback;`,ctx);const native=Array.from(refs.ChoicesActiveTriggers('testCallback'),x=>[x.card,x.label]);assert.deepEqual(indexed,native,mode+' eligibility adds a later callback during lookup');assert(indexed.some(x=>x[0]===ctx.late));
  vm.runInContext(`delete gate.modifyHasAbilities;`,ctx);compare();
  if(mode==='core'){
   vm.runInContext(`first.notInstalled=true;var nested=runner.grip[0];MoveCard(nested,first.hostedCards=[]);nested.host=first;var aside=corp.HQ.cards[0];MoveCard(aside,corp.identityCard.setAsideCards=[]);aside.testCallback={availableWhenInactive:true,Resolve(){}};`,ctx);compare();
   assert(!ctx.InstalledCards().includes(ctx.first));assert(ctx.AllCards().includes(ctx.first));assert(ctx.AllCards().includes(ctx.nested));assert(ctx.AllCards().includes(ctx.aside));
  }
 }finally{g.close();}
}
// Browser Gateway workers load Core wrappers after the adapter/query module.
// Compare against a separate unoptimized runtime with that same load order.
{
 const pair=[createGame(),createGame({queryOptimizations:false})];
 try{for(const g of pair){for(const file of CORE_SCRIPTS)vm.runInContext(fs.readFileSync(file,'utf8'),g.context);g.api.boot({side:'runner',control:'scripted',seed:'query-late-core',cardPool:'core-v1',rulesVersion:'26.03-core-2',deckIds:{runner:'phoenix-core-v1',corp:'precision-design-core-v1'}});vm.runInContext(`AllCards().forEach((c,i)=>c.queryKey=i);var h=runner.grip[0],child=corp.HQ.cards[0],aside=corp.HQ.cards[1];MoveCard(h,runner.rig.hardware);MoveCard(child,h.hostedCards=[]);child.host=h;child.notInstalled=true;child.testCallback={availableWhenInactive:true,text:'held',Resolve(){}};MoveCard(aside,corp.identityCard.setAsideCards=[]);aside.testCallback={availableWhenInactive:true,text:'aside',Resolve(){}};`,g.context);}
  const [a,b]=pair.map(g=>g.context);for(const side of [null,'runner','corp']){const p=c=>side?c[side]:null;for(const name of ['InstalledCards','AllCards'])assert.deepEqual(Array.from(a[name](p(a)),c=>c.queryKey),Array.from(b[name](p(b)),c=>c.queryKey),'late Core '+name);assert.deepEqual(Array.from(a.ChoicesActiveTriggers('testCallback',p(a)),x=>[x.card.queryKey,x.label]),Array.from(b.ChoicesActiveTriggers('testCallback',p(b)),x=>[x.card.queryKey,x.label]),'late Core callback order');}
 }finally{pair.forEach(g=>g.close());}
}
console.log('PASS allocation/query parity across pools: canonical order, fresh arrays, moves, foreign hosted cards, rez state, callback add/delete/text changes, inactive abilities, lingering order and mid-query eligibility mutation fallback.');

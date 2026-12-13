'use strict';
const {fixture,choices,assert}=require('./vantage-harness.cjs');
const {makeGame}=require('./engine-smoke.cjs');

(async()=>{
 const {lessons,lessonStart,outcome,review}=await import('../app/practice.mjs');
 const {assistedChoice}=await import('../app/interaction.mjs');
 const {matchEvent}=await import('../app/activity.mjs');
 for(const lesson of lessons){
  const g=makeGame();
  try{
   const {config,choices:prefix}=lessonStart(lesson);
   const moves=lesson.id==='hq'?[...prefix,...['run','n','access'].map(command=>({command,index:0}))]
     :require('../eval/click-audit/'+config.side+'.json').session.choices;
   assert.deepEqual(prefix,moves.slice(0,lesson.at));
   g.api.boot(config);
   let s=await g.api.advance();
   for(let [i,c] of moves.entries()){
    if(i===lesson.at)assert.equal(outcome(lesson,s),'');
    g.api.choose({version:s.version,...c});
    s=await g.api.advance();
    if(i>=lesson.at&&outcome(lesson,s))break;
   }
   assert.equal(outcome(lesson,s),'Complete',lesson.id);
   if(lesson.id==='hq'){
    g.api.choose({version:s.version,command:'n',index:0});
    s=await g.api.advance();
    const open=assistedChoice(s);
    assert.equal(open?.command,'trigger');
    assert.equal(assistedChoice(s,{streamline:false}),null);
    g.api.choose({version:s.version,command:open.command,index:open.index});
    s=await g.api.advance();
    assert.equal(choices(s).length,2);
    assert.equal(assistedChoice(s),null);
   }
  }finally{g.close();}
 }
 const g=fixture('attackedServer=corp.archives;card(30067,corp.archives.cards);card(30072,corp.archives.cards);card(30073,corp.archives.cards);ChangePhase(phases.runBreachServer)');
 try{
  let s=await g.api.advance();
  for(let i=0;i<3;i++){
   assert.equal(assistedChoice(s),null);
   assert.equal(assistedChoice(s,{archives:true,hold:true}),null);
   const next=assistedChoice(s,{archives:true});
   assert.equal(next?.command,'access');
   g.api.choose({version:s.version,command:next.command,index:next.index});
   s=await g.api.advance();
  }
  assert.equal(assistedChoice(s,{archives:true}),null);
  assert.equal(choices(s)[0].command,'steal');
 }finally{g.close();}
 const history=['Send a Message stolen','Run initiated attacking Archives','Offworld Office stolen'].map(text=>({text,turn:6}));
 const state={side:'corp',terminal:{winner:'runner'},history,historyCount:3,
  corp:{points:1,score:[]},runner:{points:7,score:[{id:1,title:'Send a Message'},{id:2,title:'Offworld Office'}]}};
 assert.match(review(state).moment,/Send a Message .* Offworld Office stolen .*Archives/);
 assert.match(review(state).advice,/discarded/);
 assert.match(matchEvent({...state,runner:{points:2,score:[]}},state).detail,/Send a Message .* Offworld Office/);
 console.log('PASS seven solvable lessons, optional income, Archives stop on steal, multi-agenda review');
})().catch(e=>{console.error(e);process.exitCode=1;});

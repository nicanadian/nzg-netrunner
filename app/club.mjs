// Local, scripted voices. Only use the same visible events and decisions as
// the player's game log. Returning to a move always uses its recorded index.
import {lessons} from './practice.mjs';

const routes={
  hq:['barrier','botulus'],barrier:['botulus','finish'],botulus:['finish','barrier'],
  finish:['lock','score'],score:['tempo','lock'],tempo:['lock','finish'],lock:['finish','barrier']
};
export function nextChallenge(id,completed){
  const related=routes[id]||[];
  const ids=[...related,...lessons.map(l=>l.id)];
  const next=ids.find(i=>i!==id&&!completed.includes(i))||related[0];
  return lessons.find(l=>l.id===next);
}

export function clubReview(state,choices){
  const runner=state.side==='runner',won=state.terminal.winner===state.side;
  const events=state.history||[];
  const swing=events.findLast(e=>e.damage||/ (scored|stolen)$/.test(e.text));
  const turn=Math.ceil((swing?.turn??state.turn)/2);
  const run=events.findLast(e=>e.turn===swing?.turn&&e.text.startsWith('Run initiated attacking '));
  const server=run?.text.slice('Run initiated attacking '.length);
  const stolen=swing?.text.endsWith(' stolen');
  const prior=choices.filter(c=>c.turn&&c.turn<=turn);
  const pivot=prior.findLast(c=>c.defense&&c.turn===turn)||
    prior.findLast(c=>runner?c.command==='run'||c.command==='play':['rez','install','advance','play'].includes(c.command))||
    prior.at(-1)||choices.at(-1);
  let question=runner?'Which server would you check first with this opening hand?':'Which server would you protect with your first ice?';
  let tactic=runner?'Price a second route before you spend your last credits.':'Leave enough credits to rez a defense after advancing.';
  if(swing?.damage){
    question=`On turn ${turn}, could the Runner afford ${swing.damage.amount} ${swing.damage.type} damage?`;
    tactic=`The Runner had ${swing.damage.gripBefore} cards before the hit. Count grip after paying for a run event.`;
  }else if(stolen){
    question=`${swing.text.slice(0,-7)} was stolen${server?' on '+server:''}. What made that run worth taking?`;
    tactic=runner?'Try another route and compare how many clicks and credits you have left.':
      'Count the Runner’s remaining clicks as well as credits. A bioroid can be passed without paying a breaker.';
    if(server==='Archives')tactic='Check which agendas went to Archives before spending more cards from HQ.';
    if(server==='R&D'||server==='HQ')tactic=`How many runs on ${server} could the Runner afford? Price a second layer of ice against one more access.`;
  }else if(swing){
    question=`When ${swing.text.slice(0,-7)} scored on turn ${turn}, how early could the Runner have checked that server?`;
    tactic='Count the advances the Corp could buy next turn. With Seamless Launch even an unadvanced card may be within reach.';
    if(state.corp.identity.number!==30035)tactic='Compare the agenda’s advancement requirement with the clicks and credits the Corp had to spend.';
  }
  if(pivot?.defense)tactic=`Revisit the rez window for ${pivot.defense}. Compare the cost of defending now with the credits needed to score.`;
  const identity=state[state.side].identity.title.split(':')[0];
  const challenge=won?`Can you beat ${identity} with the other side of this matchup?`:
    `Take the winning deck. Can you spot an opening against ${identity}?`;
  return {question,tactic,pivot,challenge};
}

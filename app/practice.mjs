import {runner,corp} from './practice-positions.mjs';

const opening={
  config:{...runner.config,seed:'practice-0',iceInstallVersion:1,aiPolicy:'pressure-v1',
    deckIds:{runner:'zahya-v2',corp:'precision-design-v2'}},
  moves:[[2,'n',0]]
};
export const lessons=[
  {id:'hq',title:'First contact',position:opening,at:1,turn:2,
    goal:'Access a card from HQ on your first turn.',
    hint:'Choose Run, then HQ. Continue past the jack-out window to see a card from the Corp’s hand.',
    success:s=>s.run?.server==='HQ'&&!!s.access},
  {id:'barrier',title:'Breaking in',position:runner,at:40,turn:8,
    goal:'Steal the agenda behind Palisade this turn.',
    hint:'Palisade stops the run. Use Cleaver to raise strength and break its subroutine, then continue to the server.',
    success:s=>s.runner.points>=3},
  {id:'botulus',title:'Pick your battles',position:runner,at:90,turn:12,
    goal:'Reach HQ through Whitespace on this run.',
    hint:'Botulus can break one subroutine. Losing credits hurts, but only the second subroutine ends the run.',
    success:s=>s.run?.server==='HQ'&&!!s.access,ended:s=>!s.run},
  {id:'finish',title:'Find the winning run',position:runner,at:98,turn:14,
    goal:'Win from five points before the turn ends.',
    hint:'Check your credits and the ice you’ve already seen. Which remote can Cleaver open?',
    success:s=>s.terminal?.winner==='runner'},
  {id:'score',title:'Protect the goods',position:corp,at:11,turn:5,
    goal:'Score Offworld Office this turn.',
    hint:'The agenda has two advancements. Advance twice or play Seamless Launch on it, then choose Score. Scoring costs no click.',
    success:s=>s.corp.score.some(c=>c.title==='Offworld Office')},
  {id:'tempo',title:'Behind schedule',position:corp,at:24,turn:9,
    goal:'Score Luminal Transubstantiation and gain its bonus clicks this turn.',
    hint:'Use Seamless Launch on the agenda you installed last turn. Score, then resolve its three-click ability.',
    success:s=>s.corp.points>=4&&s.corp.clicks>=5},
  {id:'lock',title:'Close the door',position:corp,at:79,turn:20,
    goal:'Defend the remote and win on your next turn.',
    hint:'Check the Runner’s credits. Whitespace drains three before testing for six or fewer. Keep enough to finish your agenda.',
    success:s=>s.terminal?.winner==='corp',until:21}
];
export function lessonStart(lesson){
  const {config,moves}=lesson.position;
  return {config,choices:moves.slice(0,lesson.at).map(([version,command,index])=>({version,command,index}))};
}
export function outcome(lesson,s){
  if(s.turn>(lesson.until??lesson.turn))return 'Try again';
  if(lesson.success(s))return 'Complete';
  if(s.terminal||lesson.ended?.(s))return 'Try again';
  return '';
}

const key='netrunner-practice-v1';
export function progress(){
  try{
    const data=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(data?.lessons)&&Array.isArray(data.matches))return data;
  }catch{}
  return {lessons:[],matches:[]};
}
export function recordResult(session,s){
  const data=progress();
  if(session.practice){
    const id=session.practice.lesson?.id;
    if(!id||session.practice.result!=='Complete'||data.lessons.includes(id))return;
    data.lessons.push(id);
  }else{
    if(!s.terminal||session.imported||data.matches.some(m=>m.seed===session.config.seed))return;
    const other=s.side==='runner'?'corp':'runner';
    data.matches.push({seed:session.config.seed,id:s[s.side].identity.number,
      against:s[other].identity.number,won:s.terminal.winner===s.side});
  }
  try{localStorage.setItem(key,JSON.stringify(data));}catch{}
}
export function mastery(id,data=progress()){
  const played=data.matches.filter(m=>m.id===id),wins=played.filter(m=>m.won);
  const rivals=new Set(wins.map(m=>m.against)).size;
  return played.length?[played.length+' played',wins.length+' won',
    rivals>=3?'Versatile · beat '+rivals+' identities':wins.length?'First win ✓':'First win pending'].join(' · '):'';
}
export function review(s){
  const runner=s.side==='runner',won=s.terminal.winner===s.side;
  const events=s.history.filter(e=>e.damage||/ (scored|stolen)$/.test(e.text));
  const last=events.at(-1);
  const finalTurn=last?s.history.filter(e=>e.turn===last.turn):[];
  const steals=finalTurn.filter(e=>/ stolen$/.test(e.text));
  const run=finalTurn.findLast(e=>e.text.startsWith('Run initiated attacking '));
  const server=run?.text.slice('Run initiated attacking '.length);
  const swing=steals.length>1?steals.map(e=>e.text.replace(/ stolen$/,'')).join(' + ')+' stolen':last?.text;
  const moment=last?'Turn '+Math.ceil(last.turn/2)+' · '+swing+(server&&/ stolen$/.test(last.text)?' · Last run on '+server:''):'';
  const advice=s.terminal.damage
    ? runner?'Build a larger grip before risking a remote.':'Try scoring behind the same ice you used to protect a trap.'
    : !runner&&!won&&server==='Archives'?'An agenda in Archives is vulnerable. Review what you discarded or spent on abilities, then check how much it costs to defend Archives.'
    : !runner&&!won&&['HQ','R&D'].includes(server)?'Your last breach was on '+server+'. Try placing a stopping ice there before investing in another remote.'
    : !runner&&!won&&steals.length>1?'Several agendas went in one turn. Try saving enough credits to rez ice on a second run.'
    : runner?(won?'Try the Corp side and defend the servers you exploited.':'Compare the cost of a remote run with a central breach before committing clicks.')
    : won?'Switch sides and see how early you can pressure this defense.':'Before advancing, reserve enough credits to rez ice that can stop the run.';
  return {moment,advice,
    suggestion:runner?(won?'finish':'barrier'):(won?'lock':'score')};
}

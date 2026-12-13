// Only offer defenses the engine has actually quoted for this priority window.
export function iceRezWarning(state) {
  const {run,phase}=state||{};
  if(!run||state.terminal||state.side!=='corp'||state.active!=='corp'||state.access||state.viewed||
    !['Run 2.1','Run 4.5'].includes(phase?.identifier))return null;
  const commands=state.decision?.commands||[];
  const pass=commands.find(c=>c.command==='n'&&c.options.length===1&&!c.options[0].card&&!c.options[0].multi);
  if(!pass)return null;
  const options=commands.find(c=>c.command==='rez')?.options||[];
  const ice=run.card,approach=phase.identifier==='Run 2.1';
  const inactive=approach&&ice&&!ice.hidden&&!ice.rezzed&&ice.type==='ice';
  const rez=inactive&&options.find(o=>o.card?.id===ice.id);
  const base={version:state.version,command:'n',index:pass.options[0].index};
  const quote=o=>({command:'rez',index:o.index,cost:o.cost?.credits});
  if(rez)return {...base,card:ice,rez:quote(rez),confirm:true,
    label:`Let the Runner pass ${ice.title} unrezzed…`,
    detail:`${ice.title} is inactive. Without rezzing it, the Runner will pass it without an encounter. Its subroutines will not fire.`,
    availability:'Rez it now to make the Runner encounter it, or explicitly allow the pass.'};

  const root=state.corp?.servers?.find(s=>s.name===run.server)?.root||[];
  const upgrade=run.ice<=0&&options.find(o=>o.card&&!o.card.hidden&&[30042,30050].includes(o.card.number)&&
    root.some(c=>c.id===o.card.id));
  if(upgrade){
    const card=upgrade.card;
    return {...base,card,rez:quote(upgrade),upgrade:true,confirm:!approach,
      label:approach?'Continue without rezzing '+card.title:'Pass before server approach…',
      detail:approach?'You can rez this upgrade now. Passing lets the encounter proceed and could change what you can afford.':
        'Passing can move the Runner to the server before this upgrade is active.',
      availability:card.number===30042?'Manegarm makes the Runner spend 2 clicks or 5 credits to continue.':
        'Anoetic Void can end the run for 2 credits and 2 cards from HQ after rez.'};
  }
  if(!inactive)return null;
  const q=run.rezStatus;
  return {...base,card:ice,rez:null,confirm:false,label:'Pass · '+ice.title+' inactive',
    detail:'The Runner will pass without an encounter.',
    availability:q&&q.available<q.cost?`Cannot rez: ${q.cost} credits required; ${q.available} eligible credits available.`:'Rez unavailable in this window.'};
}

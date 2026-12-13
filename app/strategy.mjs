export const iceRole={
  30038:'Denies steals and trashing. The Runner can spend clicks to break it.',
  30039:'Two stops. The Runner can spend one click per subroutine.',
  30046:'Deals damage. Stops the run if the trashed card has an odd printed cost.',
  30047:'Up to four damage. The Runner can leave after the first two.',
  30054:'Forces a tag to continue. The next tag costs four credits to avoid.',
  30055:'Tags on rez during a run here. Stops the run if unbroken.',
  30062:'Trashes a program or stops the run.',
  30063:'Two stops and a tag. Gets stronger at three advancements.',
  30072:'Stops the run. Stronger on a remote.',
  30073:'Deals damage and earns a credit. Does not stop the run.',
  30074:'Drains three credits, then stops a Runner with six or fewer.'
};
export function profile(deck){
  if(deck.guide)return deck.guide.level+' · '+deck.guide.style;
  const level={30001:'Intermediate',30010:'Start here',30019:'Intermediate',
    30035:'Start here',30043:'Advanced',30051:'Advanced',30059:'Intermediate'}[deck.identity];
  return level&&deck.style?level+' · '+deck.style:'';
}

// Card counts and attribution from the public NetrunnerDB v2 decklist endpoints.
// The play guides are Local Table teaching notes, not quotations from the authors.
const plans = {
  64583: {
    "title": "Stolen Goods",
    "style": "Profitable runs",
    "level": "Start here",
    "description": "Build an income engine around repeated central runs.",
    "keys": [
      30018,
      30014,
      30028
    ],
    "opening": "Start with Red Team. Pick an open central and take the payout before buying expensive breakers.",
    "combo": "Pennyshaver grows on successful runs. Pair Jailbreak with Zahya to collect credits for multiple accesses.",
    "caution": "Red Team needs a central you haven’t run this turn. Use it before a normal run there."
  },
  64584: {
    "title": "Planning Ahead",
    "style": "Click economy",
    "level": "Intermediate",
    "description": "Fund a rig with last-click events and build pressure on R&D.",
    "keys": [
      30020,
      30017,
      30024
    ],
    "opening": "Reserve your last click for Creative Commission. Earlier in the turn, install an income source or a breaker.",
    "combo": "When an agenda changes hands, use Tao to move the easier ice onto R&D. Run repeatedly with Conduit.",
    "caution": "Tranquilizer takes time. Target a costly piece of ice before you need the server."
  },
  64585: {
    "title": "Discretion Advised",
    "style": "Bluff and score",
    "level": "Intermediate",
    "description": "Make an agenda and a trap look identical until scoring day.",
    "keys": [
      30040,
      30067,
      30045
    ],
    "opening": "Protect a remote and install Nico Campaign there. Make the Runner pay to check your next install.",
    "combo": "Leave Offworld Office unadvanced for a turn. Play Seamless Launch, advance twice and score. Recover the operation with Precision Design.",
    "caution": "Seamless Launch cannot target a card installed this turn. Budget the two normal advancements as well."
  },
  64587: {
    "title": "Hyper Velocity",
    "style": "Tags and damage",
    "level": "Advanced",
    "description": "Turn a successful run into a tagging opportunity and threaten a flatline.",
    "keys": [
      30057,
      30068,
      30049
    ],
    "opening": "Put Ping on a busy server. Keep enough money to play Public Trail after a successful run.",
    "combo": "Prepare Orbital Superiority in advance. Score while the Runner is tagged, then use Neurospike before they can refill their grip.",
    "caution": "Check their credits before spending yours. A Runner with money can avoid Public Trail or remove a tag."
  },

  64566: {
    title:'Fundamentals', style:'Run early and often', level:'Start here',
    description:'Turn successful runs into income and extra cards from HQ or R&D.',
    keys:[30018,30028,30011],
    opening:'Look for Sure Gamble and Red Team. Use Red Team to run an open central server before spending clicks on your rig.',
    combo:'Play Jailbreak on HQ or R&D. A successful breach normally accesses two cards, so Zahya can collect 2 credits when the run ends. Save her once-per-turn ability for your bigger run.',
    caution:'Only one copy of each specialist breaker is in the deck. After a successful run, Mutual Favor can find and install the one you need. Mayfly is a temporary fix.'
  },
  64582: {
    title:'Party Hard', style:'Grow viruses', level:'Intermediate',
    description:'Grow your economy with viruses and turn spare cards into ways to trash Corp cards.',
    keys:[30007,30022,30003],
    opening:'Look for Fermenter and DZMZ Optimizer. Install the hardware first to discount your first program each turn. Fermenter builds up while you do other things.',
    combo:'Use Carnivore to trade two spare cards for an expensive trash during access. The first time you trash an accessed card each turn, Loup draws a card and gains 1 credit.',
    caution:'Cash out Fermenter before a purge wipes its counters. Keep enough cards in hand to survive damage after using Carnivore.'
  },
  64693: {
    title:'Master of Reality', style:'Rearrange the defenses', level:'Advanced',
    description:'Use agenda scores on either side to move ice and open a route into R&D.',
    keys:[30023,30024,30022],
    opening:'Look for economy and Pantograph. Keep a useful program in hand so you can install it when either side takes an agenda.',
    combo:'Use Tāo to swap a tough piece of ice on R&D with one you can pass elsewhere. Each successful R&D run can grow Conduit. Use its own run ability for extra accesses.',
    caution:'Check both servers before swapping. Moving a barrier away from R&D can make a scoring remote harder to reach.'
  },
  64533: {
    title:'Honest Haas', style:'Build a scoring server', level:'Start here',
    description:'Fund one protected remote, score an agenda and recover a useful card from Archives.',
    keys:[30037,30040,30067],
    opening:'Look for Hedge Fund, affordable ice and Nico Campaign. Protect a central server, then put Nico in a remote and rez it before your next turn for income.',
    combo:'Install Offworld Office behind ice. Next turn, play Seamless Launch and advance twice to reach four counters. After scoring, Precision Design can return Seamless Launch from Archives to HQ.',
    caution:'Seamless Launch cannot target a card installed this turn. Keep credits available to rez your ice while the agenda sits in the server.'
  },
  64588: {
    title:'Quick and Dirty', style:'Score before the rig is ready', level:'Intermediate',
    description:'Use Weyland’s first advancement reward to fund early scores and expensive defenses.',
    keys:[30063,30057,30065],
    opening:'Look for Hedge Fund, Palisade and a low-cost agenda. Use cheap ice to protect a remote. The first advance on a card with no counters earns 2 credits from Built to Last.',
    combo:'Score Offworld Office for 7 credits to help pay for Pharos. If the Runner made a successful run last turn, Public Trail can force a choice between paying 8 credits and taking a tag.',
    caution:'Check for a tag before playing Retribution. If the Runner paid to avoid the tag, use their smaller credit pool as a chance to score.'
  },
  64586: {
    title:'Advanced Yomi', style:'Bluff with advanced cards', level:'Advanced',
    description:'Make a trap, a threat and a real agenda look alike until the Runner commits.',
    keys:[30045,30061,30050],
    opening:'Look for income, affordable ice and a card you can advance. A facedown card in Archives at the end of your discard phase earns 1 credit from Restoring Humanity.',
    combo:'Advance Urtica Cipher twice and it deals 4 net damage on access while installed. If the Runner starts ignoring your remotes, advance Clearinghouse instead and trash it at the start of your turn for damage.',
    caution:'Protect a real agenda with Anoetic Void. Reserve 2 credits and two cards in HQ to end the run. Save that defense when you want the Runner to access your trap.'
  }
};

const snapshots = [
  [64566, {"provider": "NetrunnerDB v2 public", "url": "https://netrunnerdb.com/en/decklist/bfdd13d7-def8-4293-911a-769c6d5e6cdd", "externalId": "bfdd13d7-def8-4293-911a-769c6d5e6cdd", "author": "EwMatias", "updatedAt": "2023-05-02T13:55:12+00:00", "fetchedAt": "2026-12-12T00:48:00.354Z", "originalTitle": "[System Gateway] Fundamentals"},
    30010, "runner", [[30002,3],[30005,1],[30008,3],[30011,3],[30012,2],[30013,2],[30014,2],[30015,1],[30016,1],[30017,2],[30018,3],[30021,2],[30024,1],[30028,3],[30029,3],[30030,3],[30032,3],[30034,2]]],
  [64582, {"provider": "NetrunnerDB v2 public", "url": "https://netrunnerdb.com/en/decklist/4d5bc20d-5ff2-4792-bc79-226d3bb2de8f", "externalId": "4d5bc20d-5ff2-4792-bc79-226d3bb2de8f", "author": "CritHitd20", "updatedAt": "2026-11-01T20:12:10+00:00", "fetchedAt": "2026-12-12T00:48:00.363Z", "originalTitle": "Party Hard (SG Only)"},
    30001, "runner", [[30002,3],[30003,3],[30004,3],[30005,2],[30006,2],[30007,3],[30008,2],[30009,3],[30013,2],[30015,2],[30022,3],[30029,3],[30030,3],[30033,3],[30034,3]]],
  [64693, {"provider": "NetrunnerDB v2 public", "url": "https://netrunnerdb.com/en/decklist/21c74caf-5924-4fc2-9ffc-37728c205cd7", "externalId": "21c74caf-5924-4fc2-9ffc-37728c205cd7", "author": "EwMatias", "updatedAt": "2021-11-03T11:14:51+00:00", "fetchedAt": "2026-12-12T00:48:00.363Z", "originalTitle": "[System Gateway] Master of Reality"},
    30019, "runner", [[30004,2],[30008,3],[30016,2],[30018,2],[30020,3],[30021,3],[30022,3],[30023,2],[30024,2],[30025,2],[30026,2],[30028,3],[30029,3],[30030,3],[30032,3],[30034,2]]],
  [64533, {"provider": "NetrunnerDB v2 public", "url": "https://netrunnerdb.com/en/decklist/1c40375a-a5ad-4d16-acb2-35693df1be35", "externalId": "1c40375a-a5ad-4d16-acb2-35693df1be35", "author": "EwMatias", "updatedAt": "2024-04-22T00:41:33+00:00", "fetchedAt": "2026-12-12T00:48:00.364Z", "originalTitle": "[System Gateway] Honest Haas"},
    30035, "corp", [[30036,1],[30037,3],[30038,2],[30039,2],[30040,3],[30041,2],[30042,2],[30046,2],[30048,2],[30053,3],[30062,2],[30064,1],[30067,3],[30069,3],[30070,1],[30072,3],[30073,3],[30074,3],[30075,3]]],
  [64588, {"provider": "NetrunnerDB v2 public", "url": "https://netrunnerdb.com/en/decklist/5c7d19c1-ce7b-40ab-811e-e4481078751c", "externalId": "5c7d19c1-ce7b-40ab-811e-e4481078751c", "author": "CritHitd20", "updatedAt": "2026-10-23T22:50:00+00:00", "fetchedAt": "2026-12-12T00:48:00.364Z", "originalTitle": "Quick and Dirty (SG Only)"},
    30059, "corp", [[30041,2],[30054,2],[30056,3],[30057,3],[30060,1],[30062,3],[30063,3],[30064,3],[30065,3],[30066,2],[30067,3],[30068,2],[30069,2],[30072,3],[30073,3],[30074,3],[30075,3]]],
  [64586, {"provider": "NetrunnerDB v2 public", "url": "https://netrunnerdb.com/en/decklist/c0122ed3-c9b7-446c-bf2b-01e207f22982", "externalId": "c0122ed3-c9b7-446c-bf2b-01e207f22982", "author": "CritHitd20", "updatedAt": "2026-10-29T11:20:34+00:00", "fetchedAt": "2026-12-12T00:48:00.364Z", "originalTitle": "Advanced Yomi (SG Only)"},
    30043, "corp", [[30038,1],[30044,1],[30045,3],[30046,3],[30047,3],[30048,3],[30050,2],[30053,3],[30061,3],[30067,3],[30068,2],[30069,2],[30071,3],[30072,3],[30073,3],[30074,3],[30075,3]]],
  [64583,{"provider":"NetrunnerDB v2 public","url":"https://netrunnerdb.com/en/decklist/e6cfb890-c28d-453b-a8aa-57cda3a7ebf8","externalId":"e6cfb890-c28d-453b-a8aa-57cda3a7ebf8","author":"CritHitd20","updatedAt":"2026-10-29T10:08:23+00:00","fetchedAt":"2026-12-12T23:28:08.248Z","originalTitle":"Stolen Goods (SG Only)"},30010,"runner",[[30005,2],[30008,2],[30011,2],[30012,3],[30013,2],[30014,3],[30015,2],[30016,2],[30018,3],[30021,3],[30024,1],[30028,3],[30029,3],[30030,3],[30031,1],[30033,3],[30034,2]]],
  [64584,{"provider":"NetrunnerDB v2 public","url":"https://netrunnerdb.com/en/decklist/d14197a6-74dd-47d0-a6e7-886d75153d8d","externalId":"d14197a6-74dd-47d0-a6e7-886d75153d8d","author":"CritHitd20","updatedAt":"2026-10-23T22:49:45+00:00","fetchedAt":"2026-12-12T23:28:08.260Z","originalTitle":"Planning Ahead (SG Only)"},30019,"runner",[[30006,2],[30012,2],[30017,3],[30020,3],[30021,3],[30022,3],[30023,2],[30024,2],[30025,2],[30026,2],[30027,3],[30028,3],[30030,3],[30032,2],[30033,3],[30034,2]]],
  [64585,{"provider":"NetrunnerDB v2 public","url":"https://netrunnerdb.com/en/decklist/2e178470-fafa-4dfd-b797-b2413b5cc613","externalId":"2e178470-fafa-4dfd-b797-b2413b5cc613","author":"CritHitd20","updatedAt":"2026-10-27T15:48:49+00:00","fetchedAt":"2026-12-12T23:28:08.261Z","originalTitle":"Discretion Advised (SG Only)"},30035,"corp",[[30036,1],[30037,3],[30038,3],[30039,2],[30040,2],[30041,2],[30042,2],[30045,3],[30056,3],[30063,1],[30064,3],[30067,3],[30069,3],[30070,1],[30072,3],[30073,3],[30074,3],[30075,3]]],
  [64587,{"provider":"NetrunnerDB v2 public","url":"https://netrunnerdb.com/en/decklist/c8f08617-26df-4deb-8fab-415c9dddd9e1","externalId":"c8f08617-26df-4deb-8fab-415c9dddd9e1","author":"CritHitd20","updatedAt":"2026-10-28T14:52:27+00:00","fetchedAt":"2026-12-12T23:28:08.261Z","originalTitle":"Hyper Velocity (SG Only)"},30051,"corp",[[30042,2],[30048,3],[30049,2],[30052,1],[30053,3],[30054,3],[30055,3],[30056,3],[30057,3],[30058,2],[30068,3],[30069,3],[30070,1],[30072,3],[30073,3],[30074,3],[30075,3]]],
];

function freeze(value){
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

export const gatewayNetDecks=freeze(snapshots.map(([id,source,identity,side,cards])=>{
  const guide=plans[id],pool='gateway-v1';
  const document={schemaVersion:1,name:source.originalTitle,identity:String(identity),side,pool,source,
    cards:cards.map(([code,count])=>({id:String(code),count}))};
  return {id:'gateway-nrdb-'+id+'-v1',identity,side,pool,cards,document,guide,
    name:guide.title,loadoutName:guide.title,style:guide.style,description:guide.description};
}));

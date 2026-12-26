/* ================================================================
   team.js — Analizator zespołu PvP + Teambuilder AI + Meta Teams
   ================================================================ */

let teamSlots=[];

function loadTeam(){try{var s=localStorage.getItem(TEAM_KEY);teamSlots=s?JSON.parse(s):[];}catch(e){teamSlots=[];}}
function saveTeam(){localStorage.setItem(TEAM_KEY,JSON.stringify(teamSlots));}
function clearTeam(){teamSlots=[];localStorage.removeItem(TEAM_KEY);renderTeamPage();}
function removeFromTeam(idOrKey){teamSlots=teamSlots.filter(function(s){return String(s.buildKey||s.id)!==String(idOrKey);});saveTeam();renderTeamPage();}

/* ================================================================
   RECOMMENDATION POOL — rozszerzony, z rolami i atakami ofensywnymi
   ================================================================ */
var TEAM_REC_POOL = [
  {id:6,   name:'charizard',   types:['fire','flying'],     atk:['fire','flying'],           role:'sp-atk'},
  {id:3,   name:'venusaur',    types:['grass','poison'],    atk:['grass','poison'],           role:'sp-atk'},
  {id:9,   name:'blastoise',   types:['water'],             atk:['water','ice'],              role:'defense'},
  {id:34,  name:'nidoking',    types:['poison','ground'],   atk:['poison','ground','ice'],    role:'sp-atk'},
  {id:36,  name:'clefable',    types:['fairy'],             atk:['fairy'],                    role:'support'},
  {id:59,  name:'arcanine',    types:['fire'],              atk:['fire'],                     role:'ph-atk'},
  {id:65,  name:'alakazam',    types:['psychic'],           atk:['psychic'],                  role:'sp-atk'},
  {id:68,  name:'machamp',     types:['fighting'],          atk:['fighting'],                 role:'ph-atk'},
  {id:94,  name:'gengar',      types:['ghost','poison'],    atk:['ghost','poison'],           role:'sp-atk'},
  {id:113, name:'chansey',     types:['normal'],            atk:['normal'],                   role:'support'},
  {id:130, name:'gyarados',    types:['water','flying'],    atk:['water','flying'],           role:'ph-atk'},
  {id:131, name:'lapras',      types:['water','ice'],       atk:['water','ice'],              role:'defense'},
  {id:143, name:'snorlax',     types:['normal'],            atk:['normal'],                   role:'defense'},
  {id:149, name:'dragonite',   types:['dragon','flying'],   atk:['dragon','flying'],          role:'ph-atk'},
  {id:196, name:'espeon',      types:['psychic'],           atk:['psychic'],                  role:'sp-atk'},
  {id:197, name:'umbreon',     types:['dark'],              atk:['dark'],                     role:'defense'},
  {id:212, name:'scizor',      types:['bug','steel'],       atk:['bug','steel'],              role:'ph-atk'},
  {id:214, name:'heracross',   types:['bug','fighting'],    atk:['bug','fighting'],           role:'ph-atk'},
  {id:227, name:'skarmory',    types:['steel','flying'],    atk:['steel','flying'],           role:'defense'},
  {id:242, name:'blissey',     types:['normal'],            atk:['normal'],                   role:'support'},
  {id:248, name:'tyranitar',   types:['rock','dark'],       atk:['rock','dark'],              role:'ph-atk'},
  {id:257, name:'blaziken',    types:['fire','fighting'],   atk:['fire','fighting'],          role:'ph-atk'},
  {id:260, name:'swampert',    types:['water','ground'],    atk:['water','ground'],           role:'defense'},
  {id:282, name:'gardevoir',   types:['psychic','fairy'],   atk:['psychic','fairy'],          role:'sp-atk'},
  {id:350, name:'milotic',     types:['water'],             atk:['water','ice'],              role:'defense'},
  {id:373, name:'salamence',   types:['dragon','flying'],   atk:['dragon','flying','fire'],   role:'ph-atk'},
  {id:376, name:'metagross',   types:['steel','psychic'],   atk:['steel','psychic'],          role:'ph-atk'},
  {id:392, name:'infernape',   types:['fire','fighting'],   atk:['fire','fighting'],          role:'ph-atk'},
  {id:445, name:'garchomp',    types:['dragon','ground'],   atk:['ground','dragon'],          role:'ph-atk'},
  {id:448, name:'lucario',     types:['fighting','steel'],  atk:['fighting','steel'],         role:'ph-atk'},
  {id:450, name:'hippowdon',   types:['ground'],            atk:['ground'],                   role:'defense'},
  {id:461, name:'weavile',     types:['dark','ice'],        atk:['dark','ice'],               role:'ph-atk'},
  {id:462, name:'magnezone',   types:['electric','steel'],  atk:['electric','steel'],         role:'sp-atk'},
  {id:468, name:'togekiss',    types:['fairy','flying'],    atk:['fairy','flying'],           role:'sp-atk'},
  {id:471, name:'glaceon',     types:['ice'],               atk:['ice'],                      role:'sp-atk'},
  {id:473, name:'mamoswine',   types:['ice','ground'],      atk:['ice','ground'],             role:'ph-atk'},
  {id:497, name:'serperior',   types:['grass'],             atk:['grass'],                    role:'sp-atk'},
  {id:530, name:'excadrill',   types:['ground','steel'],    atk:['ground','steel'],           role:'ph-atk'},
  {id:534, name:'conkeldurr',  types:['fighting'],          atk:['fighting'],                 role:'ph-atk'},
  {id:553, name:'krookodile',  types:['ground','dark'],     atk:['ground','dark'],            role:'ph-atk'},
  {id:591, name:'amoonguss',   types:['grass','poison'],    atk:['grass','poison'],           role:'support'},
  {id:598, name:'ferrothorn',  types:['grass','steel'],     atk:['grass','steel'],            role:'defense'},
  {id:609, name:'chandelure',  types:['ghost','fire'],      atk:['ghost','fire'],             role:'sp-atk'},
  {id:612, name:'haxorus',     types:['dragon'],            atk:['dragon'],                   role:'ph-atk'},
  {id:635, name:'hydreigon',   types:['dark','dragon'],     atk:['dark','dragon','fire'],     role:'sp-atk'},
  {id:637, name:'volcarona',   types:['bug','fire'],        atk:['bug','fire'],               role:'sp-atk'},
  {id:658, name:'greninja',    types:['water','dark'],      atk:['water','dark','ice'],       role:'sp-atk'},
  {id:663, name:'talonflame',  types:['fire','flying'],     atk:['fire','flying'],            role:'ph-atk'},
  {id:681, name:'aegislash',   types:['steel','ghost'],     atk:['steel','ghost'],            role:'defense'},
  {id:700, name:'sylveon',     types:['fairy'],             atk:['fairy'],                    role:'sp-atk'},
  {id:748, name:'toxapex',     types:['water','poison'],    atk:['water','poison'],           role:'defense'},
  {id:778, name:'mimikyu',     types:['ghost','fairy'],     atk:['ghost','fairy'],            role:'ph-atk'},
  {id:812, name:'rillaboom',   types:['grass'],             atk:['grass'],                    role:'ph-atk'},
  {id:815, name:'cinderace',   types:['fire'],              atk:['fire'],                     role:'ph-atk'},
  {id:818, name:'inteleon',    types:['water'],             atk:['water','ice'],              role:'sp-atk'},
  {id:823, name:'corviknight',  types:['flying','steel'],   atk:['flying','steel'],           role:'defense'},
  {id:858, name:'hatterene',   types:['psychic','fairy'],   atk:['psychic','fairy'],          role:'sp-atk'},
  {id:861, name:'grimmsnarl',  types:['dark','fairy'],      atk:['dark','fairy'],             role:'support'},
  {id:887, name:'dragapult',   types:['dragon','ghost'],    atk:['dragon','ghost'],           role:'sp-atk'},
  {id:892, name:'urshifu',     types:['fighting','dark'],   atk:['fighting','dark'],          role:'ph-atk'}
];

/* ================================================================
   TOP 10 META TEAMS
   ================================================================ */
var META_TEAMS = [
  {
    label: {pl:'Rain Team', en:'Rain Team'},
    desc: {pl:'Deszczowa druzyna z szybkimi atakami Wody i wsparciem Swift Swim.', en:'Rain-boosted Water attacks with Swift Swim sweepers.'},
    members: [
      {id:260, name:'swampert', types:['water','ground']},
      {id:130, name:'gyarados', types:['water','flying']},
      {id:658, name:'greninja', types:['water','dark']},
      {id:598, name:'ferrothorn', types:['grass','steel']},
      {id:887, name:'dragapult', types:['dragon','ghost']},
      {id:462, name:'magnezone', types:['electric','steel']}
    ]
  },
  {
    label: {pl:'Sun Team', en:'Sun Team'},
    desc: {pl:'Sloneczna druzyna z poteznym Ogniem i Chlorophyll sweperami.', en:'Sun-boosted Fire attacks and Chlorophyll sweepers.'},
    members: [
      {id:6,   name:'charizard', types:['fire','flying']},
      {id:3,   name:'venusaur', types:['grass','poison']},
      {id:637, name:'volcarona', types:['bug','fire']},
      {id:445, name:'garchomp', types:['dragon','ground']},
      {id:468, name:'togekiss', types:['fairy','flying']},
      {id:681, name:'aegislash', types:['steel','ghost']}
    ]
  },
  {
    label: {pl:'Sand Team', en:'Sand Team'},
    desc: {pl:'Piaskowa burza ze wzmocnionymi typami Skalnym i Stalowym.', en:'Sandstorm team with boosted Rock/Steel/Ground types.'},
    members: [
      {id:248, name:'tyranitar', types:['rock','dark']},
      {id:530, name:'excadrill', types:['ground','steel']},
      {id:445, name:'garchomp', types:['dragon','ground']},
      {id:598, name:'ferrothorn', types:['grass','steel']},
      {id:748, name:'toxapex', types:['water','poison']},
      {id:887, name:'dragapult', types:['dragon','ghost']}
    ]
  },
  {
    label: {pl:'Hyper Offense', en:'Hyper Offense'},
    desc: {pl:'Pelna agresja — szybkie KO i momentum z U-turn/Volt Switch.', en:'Full aggression — fast KOs and momentum with VoltTurn.'},
    members: [
      {id:257, name:'blaziken', types:['fire','fighting']},
      {id:461, name:'weavile', types:['dark','ice']},
      {id:887, name:'dragapult', types:['dragon','ghost']},
      {id:530, name:'excadrill', types:['ground','steel']},
      {id:212, name:'scizor', types:['bug','steel']},
      {id:658, name:'greninja', types:['water','dark']}
    ]
  },
  {
    label: {pl:'Balance', en:'Balance'},
    desc: {pl:'Zbalansowana druzyna z dobrym pokryciem ofensywnym i defensywnym.', en:'Balanced team with solid offensive and defensive coverage.'},
    members: [
      {id:445, name:'garchomp', types:['dragon','ground']},
      {id:823, name:'corviknight', types:['flying','steel']},
      {id:748, name:'toxapex', types:['water','poison']},
      {id:609, name:'chandelure', types:['ghost','fire']},
      {id:468, name:'togekiss', types:['fairy','flying']},
      {id:598, name:'ferrothorn', types:['grass','steel']}
    ]
  },
  {
    label: {pl:'Stall Team', en:'Stall Team'},
    desc: {pl:'Defensywna strategia — wyczerpuj przeciwnika statusami i hazardami.', en:'Defensive stalling with status, hazards, and recovery.'},
    members: [
      {id:748, name:'toxapex', types:['water','poison']},
      {id:227, name:'skarmory', types:['steel','flying']},
      {id:242, name:'blissey', types:['normal']},
      {id:598, name:'ferrothorn', types:['grass','steel']},
      {id:197, name:'umbreon', types:['dark']},
      {id:36,  name:'clefable', types:['fairy']}
    ]
  },
  {
    label: {pl:'Trick Room', en:'Trick Room'},
    desc: {pl:'Odwrocona szybkosc — wolne tanki atakuja pierwsze.', en:'Reversed Speed — slow tanks move first.'},
    members: [
      {id:858, name:'hatterene', types:['psychic','fairy']},
      {id:376, name:'metagross', types:['steel','psychic']},
      {id:534, name:'conkeldurr', types:['fighting']},
      {id:143, name:'snorlax', types:['normal']},
      {id:609, name:'chandelure', types:['ghost','fire']},
      {id:591, name:'amoonguss', types:['grass','poison']}
    ]
  },
  {
    label: {pl:'Volt-Turn', en:'Volt-Turn'},
    desc: {pl:'Kontrola momentum przez ciagle rotacje z Volt Switch i U-Turn.', en:'Momentum control with Volt Switch and U-Turn pivots.'},
    members: [
      {id:212, name:'scizor', types:['bug','steel']},
      {id:462, name:'magnezone', types:['electric','steel']},
      {id:663, name:'talonflame', types:['fire','flying']},
      {id:445, name:'garchomp', types:['dragon','ground']},
      {id:350, name:'milotic', types:['water']},
      {id:861, name:'grimmsnarl', types:['dark','fairy']}
    ]
  },
  {
    label: {pl:'Dragon Spam', en:'Dragon Spam'},
    desc: {pl:'Smoki z pelnym pokryciem typow i Fairy-killerami.', en:'Dragon-heavy with full type coverage and Fairy answers.'},
    members: [
      {id:445, name:'garchomp', types:['dragon','ground']},
      {id:149, name:'dragonite', types:['dragon','flying']},
      {id:635, name:'hydreigon', types:['dark','dragon']},
      {id:887, name:'dragapult', types:['dragon','ghost']},
      {id:462, name:'magnezone', types:['electric','steel']},
      {id:212, name:'scizor', types:['bug','steel']}
    ]
  },
  {
    label: {pl:'Fairy Core', en:'Fairy Core'},
    desc: {pl:'Bajkowe trio z odpornosciami na Smoka plus stalowe wsparcie.', en:'Fairy core with Dragon immunity plus Steel-type support.'},
    members: [
      {id:468, name:'togekiss', types:['fairy','flying']},
      {id:282, name:'gardevoir', types:['psychic','fairy']},
      {id:36,  name:'clefable', types:['fairy']},
      {id:681, name:'aegislash', types:['steel','ghost']},
      {id:445, name:'garchomp', types:['dragon','ground']},
      {id:748, name:'toxapex', types:['water','poison']}
    ]
  }
];

/* ================================================================
   DEFENSIVE ANALYSIS
   ================================================================ */
function computeTeamDefense(){
  var result={};
  ALL_TYPES.forEach(function(at){result[at]={weak:0,weak2:0,weak4:0,resist:0,immune:0,neutral:0};});
  teamSlots.forEach(function(slot){
    ALL_TYPES.forEach(function(at){
      var mult=1;
      slot.types.forEach(function(dt){
        if(!TYPE_EFF[dt])return;
        if(TYPE_EFF[dt].weak.includes(at))mult*=2;
        else if(TYPE_EFF[dt].resist.includes(at))mult*=0.5;
        else if(TYPE_EFF[dt].immune.includes(at))mult*=0;
      });
      if(mult===0)result[at].immune++;
      else if(mult>=4){result[at].weak++;result[at].weak4++;}
      else if(mult>1){result[at].weak++;result[at].weak2++;}
      else if(mult<1)result[at].resist++;
      else result[at].neutral++;
    });
  });
  return result;
}

/* ================================================================
   OFFENSIVE COVERAGE — jakie typy druzyna moze atakowac
   ================================================================ */
function computeTeamOffense(){
  var covered={};
  ALL_TYPES.forEach(function(def){covered[def]=0;});
  teamSlots.forEach(function(slot){
    var atkTypes=[];
    var curated = slot.buildKey ? findCompetitiveBuildByKey(slot.buildKey) : findCompetitiveBuildForPokemon(slot);
    if (curated) {
      (curated.moves || []).forEach(function(move) {
        var moveData = MOVE_DATA[move.toLowerCase().replace(/[^a-z0-9]+/g, '-')];
        if (moveData && moveData[0] > 0 && atkTypes.indexOf(moveData[1]) === -1) atkTypes.push(moveData[1]);
      });
    }
    var poolEntry=TEAM_REC_POOL.find(function(r){return r.id===slot.id;});
    if(!atkTypes.length && poolEntry) atkTypes=poolEntry.atk;
    else if(!atkTypes.length) atkTypes=slot.types;
    atkTypes.forEach(function(at){
      ALL_TYPES.forEach(function(def){
        var eff=TYPE_EFF[def];
        if(!eff)return;
        if(eff.weak.includes(at))covered[def]++;
      });
    });
  });
  return covered;
}

/* ================================================================
   ROLE ANALYSIS — jakie role sa w druzynie
   ================================================================ */
function getTeamRoles(){
  var roles={'ph-atk':0,'sp-atk':0,'defense':0,'support':0};
  var roleMap={'Sweeper':'ph-atk','Wallbreaker':'sp-atk','Pivot':'support','Tank':'defense','Hazard / Support':'support'};
  teamSlots.forEach(function(slot){
    var build=getTeamSlotBuild(slot);
    var entry=TEAM_REC_POOL.find(function(r){return r.id===slot.id;});
    var role=(build&&roleMap[build.role])||(entry&&entry.role)||'ph-atk';
    if(roles[role]!==undefined) roles[role]++;
    else roles['ph-atk']++;
  });
  return roles;
}

function getTeamSlotBuild(slot) {
  return slot.buildKey ? findCompetitiveBuildByKey(slot.buildKey) : findCompetitiveBuildForPokemon(slot);
}

function getDetailedTeamRoles() {
  var roles = {};
  COMPETITIVE_ROLES.forEach(function(role) { roles[role] = 0; });
  var roleMap = {'ph-atk':'Sweeper','sp-atk':'Wallbreaker',defense:'Tank',support:'Hazard / Support'};
  teamSlots.forEach(function(slot) {
    var build = getTeamSlotBuild(slot);
    var poolEntry = TEAM_REC_POOL.find(function(entry) { return entry.id === slot.id; });
    var role = (build && build.role) || slot.role || (poolEntry && roleMap[poolEntry.role]) || 'Sweeper';
    if (Object.prototype.hasOwnProperty.call(roles, role)) roles[role]++;
  });
  return roles;
}

function setCompetitiveCatalogFilter(kind, value) {
  if (kind === 'category') teamBuildCategoryFilter = value;
  if (kind === 'role') teamBuildRoleFilter = value;
  renderTeamPage();
}

function filterCompetitiveCatalog(query) {
  teamBuildSearchFilter = String(query || '').trim().toLowerCase();
  var cards = document.querySelectorAll('.competitive-catalog-card');
  cards.forEach(function(card) {
    var matches = !teamBuildSearchFilter || card.dataset.search.includes(teamBuildSearchFilter);
    card.hidden = !matches;
  });
}

function escapeTeamAttribute(value) {
  return String(value || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

var teamBuildCategoryFilter = 'all';
var teamBuildRoleFilter = '';
var teamBuildSearchFilter = '';

function addCompetitiveBuild(key) {
  var build = findCompetitiveBuildByKey(key);
  if (!build || teamSlots.length >= 6 || teamSlots.some(function(slot) { return slot.buildKey === key; })) return;
  teamSlots.push({id:build.id,name:build.name.toLowerCase(),types:build.types.slice(),role:build.role,buildKey:build.key});
  saveTeam();
  renderTeamPage();
}

function copyTeamShowdown() {
  if (!teamSlots.length) {
    setStatus(currentLang === 'en' ? 'Add a Pokémon before exporting the team.' : 'Dodaj Pokémona przed eksportem zespołu.', false);
    return;
  }
  var sets = teamSlots.map(function(slot) {
    var build = getTeamSlotBuild(slot);
    return build ? formatShowdownSet(build) : slot.name;
  });
  copyShowdownText(sets.join('\n\n')).then(function() {
    setStatus(currentLang === 'en' ? 'Team copied as Showdown sets.' : 'Skopiowano zespół jako sety Showdown.', false);
  }).catch(function(error) {
    console.error('Could not copy Showdown team:', error);
    setStatus(currentLang === 'en' ? 'Could not copy the Showdown team.' : 'Nie udało się skopiować zespołu Showdown.', false);
  });
}

var ROLE_LABELS={
  'ph-atk':  {pl:'Fizyczny Atakujacy',en:'Physical Attacker'},
  'sp-atk':  {pl:'Specjalny Atakujacy',en:'Special Attacker'},
  'defense': {pl:'Defensywny',en:'Defensive'},
  'support': {pl:'Wsparcie',en:'Support'}
};

function getDailyTeam(seed) {
  var roles = ['defense', 'support', 'ph-atk', 'sp-atk', 'ph-atk', 'sp-atk'];
  var value = Number(seed);
  if (!value) {
    var today = new Date().toISOString().slice(0, 10);
    value = today.split('').reduce(function(total, character) { return total * 31 + character.charCodeAt(0); }, 7);
  }
  function next() { value = (value * 9301 + 49297) % 233280; return value / 233280; }
  var used = {};
  return roles.map(function(role) {
    var candidates = TEAM_REC_POOL.filter(function(member) { return member.role === role && !used[member.id]; });
    var member = candidates[Math.floor(next() * candidates.length)] || TEAM_REC_POOL.find(function(candidate) { return !used[candidate.id]; });
    used[member.id] = true;
    return { id: member.id, name: member.name, types: member.types, role: member.role };
  });
}

function loadDailyTeamIntoAnalyzer(team) {
  teamSlots = team.map(function(member) { return { id: member.id, name: member.name, types: member.types }; });
  saveTeam();
  showPage('team-analyzer');
}

/* ================================================================
   TEAMBUILDER AI — algorytm rekomendacji
   ================================================================ */
function getTeamRecommendations(){
  if(teamSlots.length===0||teamSlots.length>=6) return [];
  var defense=computeTeamDefense();
  var offense=computeTeamOffense();
  var roles=getTeamRoles();
  /* Typy na ktore druzyna jest slaba (wiecej weak niz resist+immune) */
  var weakTypes=ALL_TYPES.filter(function(tp){return defense[tp].weak>defense[tp].resist+defense[tp].immune;});
  /* Typy ktore druzyna nie pokrywa ofensywnie */
  var uncoveredOff=ALL_TYPES.filter(function(tp){return offense[tp]===0;});
  /* Brakujace role */
  var missingRoles=[];
  var totalSlots=teamSlots.length;
  if(roles['defense']===0 && totalSlots>=2) missingRoles.push('defense');
  if(roles['support']===0 && totalSlots>=3) missingRoles.push('support');
  if(roles['sp-atk']===0 && totalSlots>=2) missingRoles.push('sp-atk');
  if(roles['ph-atk']===0 && totalSlots>=2) missingRoles.push('ph-atk');

  var teamIds=teamSlots.map(function(s){return s.id;});
  var scored=[];

  TEAM_REC_POOL.forEach(function(cand){
    if(teamIds.includes(cand.id)) return;
    var score=0;
    var reasons=[];

    /* 1. Pokrywa slabosci defensywne — glowny czynnik */
    var coversWeak=0;
    cand.types.forEach(function(ct){
      var eff=TYPE_EFF[ct];
      if(!eff) return;
      weakTypes.forEach(function(wt){
        if(eff.resist.includes(wt)){score+=4;coversWeak++;}
        if(eff.immune.includes(wt)){score+=6;coversWeak++;}
      });
    });
    if(coversWeak>0){
      var coveredNames=[];
      cand.types.forEach(function(ct){
        var eff=TYPE_EFF[ct]; if(!eff) return;
        weakTypes.forEach(function(wt){
          if(eff.resist.includes(wt)||eff.immune.includes(wt)){
            if(coveredNames.indexOf(typeName(wt))<0) coveredNames.push(typeName(wt));
          }
        });
      });
      reasons.push((currentLang==='en'?'Covers weakness: ':'Pokrywa slabosci: ')+coveredNames.join(', '));
    }

    /* 2. Pokrywa braki ofensywne */
    var coversOff=0;
    cand.atk.forEach(function(at){
      uncoveredOff.forEach(function(def){
        var eff=TYPE_EFF[def]; if(!eff) return;
        if(eff.weak.includes(at)){score+=3;coversOff++;}
      });
    });
    if(coversOff>0){
      reasons.push((currentLang==='en'?'Adds offensive coverage':'Dodaje pokrycie ofensywne'));
    }

    /* 3. Spelnia brakujaca role */
    if(missingRoles.includes(cand.role)){
      score+=5;
      var rl=ROLE_LABELS[cand.role];
      reasons.push((currentLang==='en'?'Fills role: ':'Pełni role: ')+(rl?rl[currentLang]||rl.pl:cand.role));
    }

    /* 4. Synergia typow — nie duplikuje typow juz w druzynie */
    var teamTypes=[];
    teamSlots.forEach(function(s){s.types.forEach(function(tp){if(teamTypes.indexOf(tp)<0)teamTypes.push(tp);});});
    var isUnique=cand.types.every(function(ct){return teamTypes.indexOf(ct)<0;});
    if(isUnique){score+=2;reasons.push(currentLang==='en'?'Unique typing':'Unikalny typ');}

    if(score>0) scored.push({id:cand.id,name:cand.name,types:cand.types,role:cand.role,score:score,reasons:reasons});
  });

  scored.sort(function(a,b){return b.score-a.score;});
  return scored.slice(0,6);
}

/* ================================================================
   SEARCH
   ================================================================ */
let teamSearchTimeout=null;

function onTeamSearch(input){
  clearTimeout(teamSearchTimeout);
  var q=input.value.trim().toLowerCase();
  var results=document.getElementById('team-search-results');
  if(q.length<2){results.classList.remove('open');return;}
  teamSearchTimeout=setTimeout(function(){
    var matches=allPokemon.filter(function(p){return p.name.includes(q)||String(p.id).includes(q);}).slice(0,8);
    if(!matches.length){results.innerHTML='<div class="team-search-item" style="color:#666">'+t('gen.noResults')+'</div>';results.classList.add('open');return;}
    results.innerHTML=matches.map(function(p){
      return '<div class="team-search-item" onclick="addTeamPokemon('+p.id+',\''+p.name+'\')">'
        +'<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'+p.id+'.png"/>'
        +'<span>'+p.name+'</span><span style="color:#666;margin-left:auto">#'+String(p.id).padStart(3,'0')+'</span></div>';
    }).join('');
    results.classList.add('open');
  },200);
}

async function addTeamPokemon(id,name){
  if(teamSlots.length>=6||teamSlots.some(function(s){return s.id===id;}))return;
  var results=document.getElementById('team-search-results');
  if(results) results.classList.remove('open');
  var inp=document.getElementById('team-search-input');
  if(inp) inp.value='';
  try{
    var data=detailCache[id];
    if(!data){var res=await fetch('https://pokeapi.co/api/v2/pokemon/'+id);var p=await res.json();data={p:p};detailCache[id]=data;}
    var types=data.p.types.map(function(t){return t.type.name;});
    teamSlots.push({id:id,name:name,types:types});
    saveTeam();renderTeamPage();
  }catch(e){teamSlots.push({id:id,name:name,types:['normal']});saveTeam();renderTeamPage();}
}

/* ================================================================
   LOAD META TEAM
   ================================================================ */
function loadMetaTeam(idx){
  var mt=META_TEAMS[idx];
  if(!mt) return;
  teamSlots=mt.members.map(function(m){return {id:m.id,name:m.name,types:m.types};});
  saveTeam();
  renderTeamPage();
  /* Scroll to team slots */
  var el=document.querySelector('.team-slots');
  if(el) el.scrollIntoView({behavior:'smooth',block:'center'});
}

function teamRoleLabel(role) {
  if (currentLang === 'en') return role;
  var labels = {
    'Sweeper':'Sweeper',
    'Wallbreaker':'Łamacz ścian',
    'Pivot':'Pivot',
    'Tank':'Tank',
    'Hazard / Support':'Hazardy / Wsparcie'
  };
  return labels[role] || role;
}

function renderCompetitiveCatalog() {
  var filtered = COMPETITIVE_BUILD_DATA.filter(function(build) {
    return (teamBuildCategoryFilter === 'all' || build.category === teamBuildCategoryFilter)
      && (!teamBuildRoleFilter || build.role === teamBuildRoleFilter);
  });
  var categoryOptions = COMPETITIVE_CATEGORIES.map(function(category) {
    return '<option value="'+category.key+'"'+(category.key === teamBuildCategoryFilter ? ' selected' : '')+'>'
      +(category[currentLang] || category.pl)+'</option>';
  }).join('');
  var roleOptions = '<option value="">'+(currentLang === 'en' ? 'All roles' : 'Wszystkie role')+'</option>'
    +COMPETITIVE_ROLES.map(function(role) {
      return '<option value="'+role+'"'+(role === teamBuildRoleFilter ? ' selected' : '')+'>'+teamRoleLabel(role)+'</option>';
    }).join('');
  var cards = filtered.map(function(build) {
    var category = COMPETITIVE_CATEGORIES.find(function(entry) { return entry.key === build.category; });
    var categoryName = category ? (category[currentLang] || category.pl) : build.category;
    var typeBadges = build.types.map(function(type) {
      return '<span class="type-badge type-'+type+'">'+typeName(type)+'</span>';
    }).join('');
    var searchText = [build.name,build.apiName,build.category,build.role,build.format].concat(build.moves).join(' ').toLowerCase();
    var imageUrl = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'+build.id+'.png';
    var tera = build.tera ? '<span class="curated-badge">Tera: '+build.tera+'</span>' : '';
    return '<article class="competitive-catalog-card"'+(teamBuildSearchFilter && searchText.indexOf(teamBuildSearchFilter) === -1 ? ' hidden' : '')+' data-search="'+searchText.replace(/"/g, '&quot;')+'">'
      +'<div class="competitive-catalog-heading"><img src="'+imageUrl+'" loading="lazy" alt=""/><div><h4>'+build.name+'</h4><div class="competitive-catalog-types">'+typeBadges+'</div></div></div>'
      +'<div class="curated-build-meta"><span class="curated-badge">'+categoryName+'</span><span class="curated-badge">'+teamRoleLabel(build.role)+'</span>'+tera+'</div>'
      +'<div class="competitive-catalog-format">'+build.format+'</div>'
      +'<div class="competitive-catalog-details"><strong>'+build.item+'</strong> · '+build.ability+' · '+natureName(build.nature)+'<br>'+build.evs
      +'<br>'+build.moves.join(' / ')+'</div>'
      +'<div class="competitive-catalog-actions"><button type="button" class="mc-btn" onclick="addCompetitiveBuild(\''+build.key+'\')">'
      +(currentLang === 'en' ? 'Add to team' : 'Dodaj do zespołu')+'</button>'
      +'<button type="button" class="mc-btn" onclick="copyCompetitiveBuild(\''+build.key+'\')">'
      +(currentLang === 'en' ? 'Copy Showdown set' : 'Kopiuj set Showdown')+'</button></div></article>';
  }).join('');
  var empty = currentLang === 'en' ? 'No builds match these filters.' : 'Brak buildów dla wybranych filtrów.';
  return '<section class="competitive-catalog"><h3>'+(currentLang === 'en' ? 'Competitive build catalog' : 'Katalog buildów competitive')+' <span>('+filtered.length+')</span></h3>'
    +'<div class="competitive-catalog-filters"><label>'+(currentLang === 'en' ? 'Category' : 'Kategoria')
    +'<select class="mc-input" onchange="setCompetitiveCatalogFilter(\'category\',this.value)">'+categoryOptions+'</select></label>'
    +'<label>'+(currentLang === 'en' ? 'Role' : 'Rola')
    +'<select class="mc-input" onchange="setCompetitiveCatalogFilter(\'role\',this.value)">'+roleOptions+'</select></label>'
    +'<label>'+(currentLang === 'en' ? 'Search builds' : 'Szukaj buildów')
    +'<input class="mc-input" type="search" value="'+escapeTeamAttribute(teamBuildSearchFilter)+'" oninput="filterCompetitiveCatalog(this.value)" placeholder="Pokémon / move..."/></label></div>'
    +'<div class="competitive-catalog-grid">'+(cards || '<div class="empty-state">'+empty+'</div>')+'</div></section>';
}

function renderTeamSynergy(analysis) {
  var roles = getDetailedTeamRoles();
  var missingRoles = COMPETITIVE_ROLES.filter(function(role) { return roles[role] === 0; });
  var knownMoves = [];
  teamSlots.forEach(function(slot) {
    var build = getTeamSlotBuild(slot);
    if (build) knownMoves = knownMoves.concat(build.moves);
  });
  var moveSlugs = knownMoves.map(function(move) { return move.toLowerCase().replace(/[^a-z0-9]+/g, '-'); });
  var hasHazardRemoval = ['rapid-spin','defog','mortal-spin','court-change'].some(function(move) { return moveSlugs.includes(move); });
  var hasSpeedControl = ['tailwind','sticky-web','icy-wind','electroweb','thunder-wave','trick-room'].some(function(move) { return moveSlugs.includes(move); });
  var weakTypes = ALL_TYPES.filter(function(type) {
    return analysis[type].weak > analysis[type].resist + analysis[type].immune;
  });
  var notes = [];
  if (missingRoles.length) notes.push((currentLang === 'en' ? 'Missing roles: ' : 'Brak ról: ')+missingRoles.map(teamRoleLabel).join(', '));
  if (!hasHazardRemoval) notes.push(currentLang === 'en' ? 'No hazard removal (Rapid Spin / Defog)' : 'Brak usuwania hazardów (Rapid Spin / Defog)');
  if (!hasSpeedControl) notes.push(currentLang === 'en' ? 'No speed control' : 'Brak speed control');
  if (weakTypes.length) notes.push((currentLang === 'en' ? 'Team is vulnerable to: ' : 'Słabość zespołu na: ')+weakTypes.map(typeName).join(', '));
  var vulnerabilities = ALL_TYPES.filter(function(type) {
    return analysis[type].weak2 || analysis[type].weak4;
  }).map(function(type) {
    var parts = [];
    if (analysis[type].weak2) parts.push('2× '+analysis[type].weak2);
    if (analysis[type].weak4) parts.push('4× '+analysis[type].weak4);
    return '<span class="team-synergy-type">'+typeName(type)+' ('+parts.join(', ')+')</span>';
  }).join('');
  return '<div class="team-synergy"><h3>'+(currentLang === 'en' ? 'Team synergy and coverage' : 'Synergia i pokrycie zespołu')+'</h3>'
    +(vulnerabilities ? '<div class="team-synergy-types">'+vulnerabilities+'</div>' : '')
    +(notes.length ? '<ul>'+notes.map(function(note) { return '<li>'+note+'</li>'; }).join('')+'</ul>'
      : '<p>'+(currentLang === 'en' ? 'No major role or utility gaps detected.' : 'Nie wykryto braków w rolach ani kluczowym wsparciu.')+'</p>')+'</div>';
}

/* ================================================================
   RENDER
   ================================================================ */
function renderTeamPage(){
  var container=document.getElementById('team-analyzer-content');
  if(!container)return;

  /* ── SLOTS ── */
  var slotsHTML='';
  for(var i=0;i<6;i++){
    if(i<teamSlots.length){
      var slot=teamSlots[i];
      var slotBuild=getTeamSlotBuild(slot);
      var typeBadges=slot.types.map(function(tp){return '<span class="type-badge type-'+tp+'" style="font-size:11px;padding:1px 6px">'+typeName(tp)+'</span>';}).join('');
      slotsHTML+='<div class="team-slot filled"><span class="slot-num">'+(i+1)+'</span>'
        +'<button class="slot-remove" onclick="removeFromTeam(\''+(slot.buildKey||slot.id)+'\')" title="Usu\u0144">\u2715</button>'
        +'<img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'+slot.id+'.png"/>'
        +'<div class="slot-name">'+(slotBuild?slotBuild.name:slot.name)+'</div>'
        +'<div class="slot-types">'+typeBadges+'</div></div>';
    }else{
      slotsHTML+='<div class="team-slot"><span class="slot-num">'+(i+1)+'</span>'
        +'<div style="color:#555;font-size:32px">+</div>'
        +'<div style="color:#555;font-size:14px">'+t('team.empty')+'</div></div>';
    }
  }

  /* ── ROLE SUMMARY ── */
  var roleSummaryHTML='';
  if(teamSlots.length>0){
    var roles=getDetailedTeamRoles();
    roleSummaryHTML='<div class="team-role-summary"><h3>\ud83c\udfad '+t('team.roles')+'</h3><div class="role-bar-grid">';
    var roleKeys=COMPETITIVE_ROLES;
    var roleIcons={
      'Sweeper':'\u2694','Wallbreaker':'\ud83d\udd2e','Pivot':'\ud83d\udd04','Tank':'\ud83d\udee1','Hazard / Support':'\ud83d\udc9a'
    };
    roleKeys.forEach(function(rk){
      var count=roles[rk]||0;
      var pct=teamSlots.length>0?Math.round(count/teamSlots.length*100):0;
      roleSummaryHTML+='<div class="role-bar-row"><span class="role-bar-label">'+(roleIcons[rk]||'')+' '+teamRoleLabel(rk)+'</span>'
        +'<div class="role-bar-track"><div class="role-bar-fill role-bar-'+rk.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'" style="width:'+pct+'%"></div></div>'
        +'<span class="role-bar-count">'+count+'</span></div>';
    });
    roleSummaryHTML+='</div></div>';
  }

  /* ── DEFENSE ANALYSIS ── */
  var defenseHTML='';
  if(teamSlots.length>0){
    var analysis=computeTeamDefense();
    var weakTypes=ALL_TYPES.filter(function(tp){return analysis[tp].weak>analysis[tp].resist+analysis[tp].immune;});
    var resistTypes=ALL_TYPES.filter(function(tp){return analysis[tp].resist+analysis[tp].immune>analysis[tp].weak;});
    var immuneTypes=ALL_TYPES.filter(function(tp){return analysis[tp].immune>0;});
    var neutralTypes=ALL_TYPES.filter(function(tp){return !weakTypes.includes(tp)&&!resistTypes.includes(tp);});
    defenseHTML='<div class="defense-summary"><h3>\ud83d\udd34 '+t('team.weak')+' ('+weakTypes.length+')</h3>'
      +'<div class="defense-grid">'+weakTypes.map(function(tp){
        var counts=[];
        if(analysis[tp].weak2)counts.push('2\u00d7: '+analysis[tp].weak2);
        if(analysis[tp].weak4)counts.push('4\u00d7: '+analysis[tp].weak4);
        return '<div class="defense-entry defense-weak">'+typeIconHTML(tp,18)+' '+typeName(tp)+' <span style="margin-left:auto;font-size:13px">'+counts.join(' \u00b7 ')+'</span></div>';
      }).join('')+'</div></div>'
      +'<div class="defense-summary" style="margin-top:8px"><h3>\ud83d\udfe2 '+t('team.resist')+' ('+resistTypes.length+')</h3>'
      +'<div class="defense-grid">'+resistTypes.map(function(tp){return '<div class="defense-entry defense-resist">'+typeIconHTML(tp,18)+' '+typeName(tp)+' <span style="margin-left:auto;font-size:13px">'+analysis[tp].resist+'\u00d7</span></div>';}).join('')+'</div></div>';
    if(immuneTypes.length)defenseHTML+='<div class="defense-summary" style="margin-top:8px"><h3>\ud83d\udfe3 '+t('team.immune')+' ('+immuneTypes.length+')</h3>'
      +'<div class="defense-grid">'+immuneTypes.map(function(tp){return '<div class="defense-entry defense-immune">'+typeIconHTML(tp,18)+' '+typeName(tp)+'</div>';}).join('')+'</div></div>';
    defenseHTML+='<div class="defense-summary" style="margin-top:8px"><h3>\u26aa '+t('team.neutral')+' ('+neutralTypes.length+')</h3>'
      +'<div class="defense-grid">'+neutralTypes.map(function(tp){return '<div class="defense-entry defense-neutral">'+typeIconHTML(tp,18)+' '+typeName(tp)+'</div>';}).join('')+'</div></div>';
  }

  /* ── AI RECOMMENDATIONS ── */
  var recsHTML='';
  if(teamSlots.length>0 && teamSlots.length<6){
    var recs=getTeamRecommendations();
    if(recs.length>0){
      recsHTML='<div class="team-ai-section"><h3>\ud83e\udde0 '+t('team.aiTitle')+'</h3>'
        +'<div class="team-ai-desc">'+t('team.aiDesc')+'</div>'
        +'<div class="team-rec-grid">';
      recs.forEach(function(r){
        var typeBadges=r.types.map(function(tp){return '<span class="type-badge type-'+tp+'" style="font-size:10px;padding:1px 5px">'+typeName(tp)+'</span>';}).join('');
        var roleLabel=ROLE_LABELS[r.role]?ROLE_LABELS[r.role][currentLang]||ROLE_LABELS[r.role].pl:r.role;
        var reasonsList=r.reasons.map(function(rs){return '<li>'+rs+'</li>';}).join('');
        recsHTML+='<div class="team-rec-card" onclick="addTeamPokemon('+r.id+',\''+r.name+'\')">'
          +'<img class="team-rec-sprite" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'+r.id+'.png" loading="lazy" alt="'+r.name+'"/>'
          +'<div class="team-rec-name">'+r.name+'</div>'
          +'<div class="team-rec-types">'+typeBadges+'</div>'
          +'<div class="team-rec-role">'+roleLabel+'</div>'
          +'<ul class="team-rec-reasons">'+reasonsList+'</ul>'
          +'<div class="team-rec-score">\u2b50 '+r.score+'</div>'
          +'</div>';
      });
      recsHTML+='</div></div>';
    }
  }

  /* ── META TEAMS ── */
  var metaHTML='<div class="team-meta-section"><h3>\ud83c\udfc6 '+t('team.metaTitle')+'</h3>'
    +'<div class="team-meta-desc">'+t('team.metaDesc')+'</div>'
    +'<div class="team-meta-grid">';
  META_TEAMS.forEach(function(mt,idx){
    var label=mt.label[currentLang]||mt.label.pl;
    var desc=mt.desc[currentLang]||mt.desc.pl;
    var sprites=mt.members.map(function(m){
      return '<div class="meta-member-mini"><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/'+m.id+'.png" loading="lazy" alt="'+m.name+'" title="'+m.name+'"/><span>'+m.name+'</span></div>';
    }).join('');
    metaHTML+='<div class="team-meta-card">'
      +'<div class="meta-card-label">'+label+'</div>'
      +'<div class="meta-card-desc">'+desc+'</div>'
      +'<div class="meta-card-members">'+sprites+'</div>'
      +'<button class="mc-btn meta-load-btn" onclick="loadMetaTeam('+idx+')">\ud83d\udce5 '+t('team.metaLoad')+'</button>'
      +'</div>';
  });
  metaHTML+='</div></div>';

  /* ── ASSEMBLE ── */
  container.innerHTML='<div style="font-size:16px;color:#888;margin-bottom:12px">'+t('team.desc')+'</div>'
    +'<div class="team-search-wrap">'
    +'<input class="mc-input" id="team-search-input" type="text" placeholder="'+t('team.search')+'" oninput="onTeamSearch(this)" autocomplete="off"/>'
    +'<div class="team-search-results" id="team-search-results"></div></div>'
    +'<div class="team-slots">'+slotsHTML+'</div>'
    +'<div style="display:flex;gap:8px;margin-bottom:16px">'
    +'<button class="mc-btn" onclick="clearTeam()" style="background:#5a2020;border-top-color:#8a4040;border-left-color:#8a4040">\ud83d\uddd1 '+t('team.clear')+'</button>'
    +'<button class="mc-btn" onclick="copyTeamShowdown()">📋 '+(currentLang==='en'?'Copy team as Showdown sets':'Kopiuj zespół jako sety Showdown')+'</button></div>'
    +renderCompetitiveCatalog()
    +roleSummaryHTML
    +defenseHTML
    +(teamSlots.length>0 ? renderTeamSynergy(computeTeamDefense()) : '')
    +recsHTML
    +metaHTML;
}

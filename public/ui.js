import{SKILLS}from'./skills.js';
// Lobby, panels and in-game HUD. Progress is saved in this browser only.
const svg=(p,v='0 0 48 48')=>`<svg viewBox="${v}" aria-hidden="true">${p}</svg>`;
const I={
 gift:svg('<rect x="7" y="20" width="34" height="23" rx="4" fill="#e8384f"/><rect x="4" y="13" width="40" height="10" rx="3" fill="#ff5a6e"/><rect x="20" y="13" width="8" height="30" fill="#ffd23a"/><path d="M24 13C14 13 11 3 19 5c4 1 5 8 5 8s1-7 5-8c8-2 5 8-5 8z" fill="#ffd23a"/>'),
 cup:svg('<path d="M13 6h22v10c0 9-5 14-11 14S13 25 13 16z" fill="#ffc627"/><path d="M13 10H5c0 8 4 11 10 11M35 10h8c0 8-4 11-10 11" fill="none" stroke="#ffc627" stroke-width="4"/><path d="M20 29h8v8h-8z" fill="#e59a00"/><rect x="13" y="36" width="22" height="7" rx="2" fill="#b86b1d"/>'),
 help:svg('<circle cx="24" cy="24" r="20" fill="#2fb4ff" stroke="#fff" stroke-width="3"/><path d="M17 19c0-10 15-9 14 0 0 6-7 5-7 11" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="37" r="3" fill="#fff"/>'),
 on:svg('<path d="M6 18h9l12-10v32L15 30H6z" fill="#fff"/><path d="M32 16q8 8 0 16M37 10q14 14 0 28" fill="none" stroke="#7dffb0" stroke-width="4" stroke-linecap="round"/>'),
 off:svg('<path d="M6 18h9l12-10v32L15 30H6z" fill="#fff"/><path d="M32 17l12 14M44 17L32 31" stroke="#ff6b7d" stroke-width="5" stroke-linecap="round"/>'),
 home:svg('<path d="M4 24L24 6l20 18h-6v18H10V24z" fill="#ffd35a"/><path d="M4 24L24 6l20 18" fill="none" stroke="#fff" stroke-width="5"/><rect x="20" y="29" width="9" height="13" fill="#8a4b25"/>'),
 skater:svg('<path d="M14 6h15v19l12 5q4 2 3 8H12z" fill="#fff"/><path d="M14 13h9M14 20h9" stroke="#2fb4ff" stroke-width="3"/><path d="M8 43h36" stroke="#cfe0ff" stroke-width="4" stroke-linecap="round"/>'),
 bolt:svg('<path d="M28 3L9 27h13l-4 18 21-27H26z" fill="#ffd23a" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>'),
 flag:svg('<path d="M11 44V5" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M13 7h28l-8 10 8 10H13z" fill="#5be27a"/>'),
 pause:svg('<rect x="13" y="10" width="8" height="28" rx="3" fill="#fff"/><rect x="27" y="10" width="8" height="28" rx="3" fill="#fff"/>'),
 left:svg('<path d="M32 6L12 24l20 18z" fill="#fff" stroke="#9fb6e8" stroke-width="3" stroke-linejoin="round"/>'),
 right:svg('<path d="M16 6l20 18-20 18z" fill="#fff" stroke="#9fb6e8" stroke-width="3" stroke-linejoin="round"/>'),
 flame:svg('<path d="M25 3c2 12 15 14 13 28-2 18-28 18-28-1 0-8 5-10 6-16 4 2 5 6 5 8 5-4 6-11 4-19z" fill="#ffd23a"/>'),
 smile:svg('<circle cx="24" cy="24" r="20" fill="#ffd23a" stroke="#fff" stroke-width="3"/><circle cx="17" cy="19" r="3" fill="#3a2200"/><circle cx="31" cy="19" r="3" fill="#3a2200"/><path d="M14 28q10 13 20 0z" fill="#3a2200"/>'),
 letter:svg('<rect x="4" y="10" width="40" height="28" rx="4" fill="#fff4dc"/><path d="M5 13l19 15 19-15" fill="none" stroke="#d9b978" stroke-width="3"/><circle cx="24" cy="28" r="6" fill="#c4262f"/>'),
 gear:svg('<g stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M24 5v8M24 35v8M5 24h8M35 24h8M11 11l5 5M32 32l5 5M37 11l-5 5M16 32l-5 5"/></g><circle cx="24" cy="24" r="10" fill="none" stroke="#fff" stroke-width="7"/>'),
 music:svg('<path d="M18 36V10l22-5v26" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="12" cy="37" rx="7" ry="6" fill="#fff"/><ellipse cx="34" cy="32" rx="7" ry="6" fill="#fff"/>'),
 replay:svg('<path d="M38 24a14 14 0 1 1-5-11" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M27 4l15 7-13 10z" fill="#fff"/>'),
 play:svg('<path d="M14 7l28 17-28 17z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>'),
 snow:svg('<path d="M24 4v40M7 14l34 20M7 34l34-20" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')};

export const CHARS=[{name:'Joker',perk:'Gifts worth +10%'},{name:'Divine',perk:'Faster lane change'},{name:'Lightmage',perk:'Power-ups last 2s longer'},{name:'Aeon',perk:'Skill charges faster'}];
const MISSIONS=[{id:'gifts',name:'Collect 50 gifts',goal:50,pay:40},{id:'run',name:'Score 500 in one run',goal:500,pay:60},{id:'sleigh',name:'Ride the sleigh 3 times',goal:3,pay:50}];

const save={wallet:0,xp:0,best:0,scores:[],day:'',sel:0,hard:false,sound:true,music:100,sfx:100,done:{},prog:{gifts:0,run:0,sleigh:0}};
try{Object.assign(save,JSON.parse(localStorage.getItem('skate-save'))||{});save.best=Math.max(save.best,+localStorage.getItem('skate-best')||0)}catch{}
const store=()=>{try{localStorage.setItem('skate-save',JSON.stringify(save))}catch{}};
export const data=save;
const EMOTES=[['wave','Wave'],['dance','Dance'],['spin','Spin'],['cheer','Cheer'],['throw','Snowball']];
const tray=`<div class="tray" hidden>${EMOTES.map(([id,n],i)=>`<button data-emote="${id}">${i+1}. ${n}</button>`).join('')}</div>`;

export function initUI(api){
  const root=document.getElementById('ui');
  root.innerHTML=`
  <div class="screen" id="lobby"><div class="app">
    <div class="top"><img class="ava" id="ava" alt=""><div class="who"><span id="who"></span><div class="bar"><i id="xp"></i></div><span id="lvl"></span></div>
      <div class="pill">${I.gift}<span id="wallet"></span></div><div class="pill">${I.cup}<span id="best"></span></div></div>
    <div class="side l"><button class="ico" data-letters>${I.letter}Letters</button><button class="ico" data-p="daily">${I.gift}Daily<span class="dot" id="dDaily">!</span></button><button class="ico" data-p="help">${I.help}How to</button></div>
    <div class="side r"><button class="ico" data-p="options">${I.gear}Options</button><button class="ico" data-tray>${I.smile}Emote</button></div>${tray}
    <div class="heading"><h1>CHRISTMAS SKATE</h1><p>Lagos in the snow</p></div>
    <div class="name" id="nm"></div>
    <div class="pick"><button class="arrow" data-step="-1" aria-label="Previous skater">${I.left}</button>${CHARS.map((c,i)=>`<button class="gem" data-sel="${i}" aria-label="${c.name}"><b>${i+1}</b></button>`).join('')}<button class="arrow" data-step="1" aria-label="Next skater">${I.right}</button></div>
    <div class="playrow"><button id="go">SKATE<small id="goSub"></small></button><button id="mode"></button></div>
    <nav class="nav"><button data-p="skaters">${I.skater}Bag</button><button data-p="powers">${I.bolt}Power-ups</button><button aria-current="true" data-p="home">${I.home}Home</button><button data-p="missions">${I.flag}Missions<span class="dot" id="dMis" hidden>!</span></button><button data-p="scores">${I.cup}Ranking</button></nav>
  </div></div>
  <div class="screen" id="game" hidden><div class="app">
    <div class="hud"><div class="pill">${I.cup}<span id="score">0</span></div><div class="pill">${I.gift}<span id="got">0</span></div><button id="pause" class="round blue" aria-label="Pause">${I.pause}</button></div>
    <div class="rival pill" id="rival"></div>
    <div class="pow"><span id="pow"></span><div class="bar" id="powBar" hidden><i></i></div></div>
    <button id="skill" data-skill><b></b></button>
    <button class="emo" data-tray aria-label="Emotes">${I.smile}</button>${tray}
  </div></div>
  <div class="shade" id="modal" hidden><div class="card" id="card"></div></div>`;
  const $=id=>root.querySelector('#'+id),level=()=>1+Math.floor(Math.sqrt(save.xp/300));
  const today=()=>new Date().toDateString();
  let avatars=[];

  function refresh(){
    const l=level(),lo=300*(l-1)**2,hi=300*l**2,c=CHARS[save.sel];
    $('who').textContent=c.name.toUpperCase();$('lvl').textContent='Level '+l;$('xp').style.width=(save.xp-lo)/(hi-lo)*100+'%';
    $('wallet').textContent=save.wallet;$('best').textContent=save.best;$('ava').src=avatars[save.sel]||'';
    $('nm').innerHTML=`${c.name}<small>${c.perk} · Skill: ${SKILLS[save.sel]}</small>`;
    root.querySelectorAll('[data-sel]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sel===save.sel));
    $('mode').className=save.hard?'hard':'';$('mode').innerHTML=save.hard?I.flame+'HARD':I.snow+'EASY';
    $('goSub').textContent=save.hard?'Faster, score x1.5':'Swipe to dodge';
    $('dDaily').hidden=save.day===today();
    $('dMis').hidden=!MISSIONS.some(m=>!save.done[m.id]&&save.prog[m.id]>=m.goal);
  }
  // every panel: gold title, parchment body, round buttons underneath
  function modal(title,body,foot='',closeAttr='data-close'){$('card').innerHTML=`<h2>${title}</h2><button class="x" ${closeAttr} aria-label="Close">X</button><div class="scroll">${body}</div>${foot?`<div class="foot">${foot}</div>`:''}`;$('modal').hidden=false}
  const close=()=>{$('modal').hidden=true;refresh()};
  const round=(icon,attr,label,cls='')=>`<button class="round ${cls}" ${attr} aria-label="${label}">${icon}</button>`;
  const rows=list=>list.map(([a,b])=>`<div class="row"><span>${a}<small>${b}</small></span></div>`).join('');
  const sliders=()=>`<label class="slider">${I.on}<input type="range" min="0" max="100" value="${save.sfx}" data-vol="sfx" aria-label="Effects volume"></label><label class="slider">${I.music}<input type="range" min="0" max="100" value="${save.music}" data-vol="music" aria-label="Music volume"></label><button class="btn sm" data-mute>${save.sound?'Sound on':'Sound off'}</button>`;
  const options=paused=>paused?modal('Paused',sliders(),round(I.play,'data-resume','Resume')+round(I.home,'data-home','Home','blue'),'data-resume'):modal('Options',sliders());
  const panels={
    options:()=>options(false),
    daily(){const got=save.day===today();modal('Daily gift',`${I.gift.replace('<svg','<svg width="90" height="90"')}<p>${got?'Come back tomorrow for another.':'25 gifts are waiting for you.'}</p><button class="btn" data-claimday ${got?'disabled':''}>${got?'Claimed':'Claim'}</button>`)},
    help(){modal('How to',rows([['Swipe left or right','Change lane'],['Swipe up','Jump the tyres'],['Swipe down','Slide under garlands'],['Your skill','Tap the round button when it says GO'],['Keyboard','Arrows or WASD, E for skill']]))},
    skaters(){modal('Bag',`<div class="slots two">${CHARS.map((c,i)=>`<button class="slot" data-sel="${i}" aria-pressed="${i===save.sel}"><img src="${avatars[i]}" alt="">${c.name}</button>`).join('')}</div><p style="margin-top:8px">${CHARS[save.sel].perk}. Skill: ${SKILLS[save.sel]}</p>`)},
    powers(){modal('Power-ups',rows([['Christmas sleigh','Fly over everything and sweep up gifts'],['Candy cane magnet','Pulls nearby gifts to you'],['Snow globe shield','Survives one crash'],['Star boost','Speed burst with double score'],['Banger blast','Fireworks blow up the barrier in front of you'],['Lightning dash','Super speed, a lightning trail and flash steps'],['Super jump','Leap into the sky, then slam down and clear the street']]))},
    missions(){modal('Missions',MISSIONS.map(m=>{const p=Math.min(save.prog[m.id],m.goal),d=save.done[m.id];return`<div class="row"><span>${m.name}<small>${p} / ${m.goal} · reward ${m.pay} gifts</small><div class="bar"><i style="width:${p/m.goal*100}%"></i></div></span><button class="btn sm" data-claim="${m.id}" ${d||p<m.goal?'disabled':''}>${d?'Done':'Claim'}</button></div>`}).join(''))},
    scores(){modal('Ranking',(save.scores.length?save.scores.map((s,i)=>`<div class="row stat"><b>#${i+1}</b><span>Run</span>${s}</div>`).join(''):'<p>No runs yet. Go skate!</p>')+`<button class="btn" data-share ${save.best?'':'disabled'}>Share my best</button>`)},
    home:close};
  root.addEventListener('input',e=>{const k=e.target.dataset.vol;if(k){save[k]=+e.target.value;store();api.volume(k,save[k]/100)}});
  root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.blur();api.click();const d=b.dataset;
    if(d.tray!==undefined){const t=b.closest('.app').querySelector('.tray');t.hidden=!t.hidden;return}
    root.querySelectorAll('.tray').forEach(t=>t.hidden=true);
    if(d.skill!==undefined){api.skill();return}
    if(d.emote){api.emote(d.emote);return}
    if(d.letters!==undefined){dispatchEvent(new Event('letters'));return}
    if(d.p)panels[d.p]();
    else if(d.sel!==undefined){save.sel=+d.sel;store();close();api.select(save.sel)}
    else if(d.step){save.sel=(save.sel+ +d.step+4)%4;store();refresh();api.select(save.sel)}
    else if(b.id==='mode'){save.hard=!save.hard;store();refresh();api.mode(save.hard)}
    else if(d.mute!==undefined){save.sound=!save.sound;store();api.sound(save.sound);b.textContent=save.sound?'Sound on':'Sound off'}
    else if(b.id==='go'||d.again!==undefined){$('modal').hidden=true;$('lobby').hidden=true;$('game').hidden=false;api.start()}
    else if(b.id==='pause'){api.pause(true);options(true)}
    else if(d.resume!==undefined){$('modal').hidden=true;api.pause(false)}
    else if(d.home!==undefined){$('modal').hidden=true;$('game').hidden=true;$('lobby').hidden=false;refresh();api.home()}
    else if(d.rank!==undefined){$('game').hidden=true;$('lobby').hidden=false;api.home();refresh();panels.scores()}
    else if(d.close!==undefined){if(!$('game').hidden){$('game').hidden=true;$('lobby').hidden=false;api.home()}close()}
    else if(d.share!==undefined){const text=`My best Christmas Skate Lagos score is ${save.best}. Can you beat it?`;const no=()=>b.textContent=text;navigator.clipboard?navigator.clipboard.writeText(text).then(()=>b.textContent='Copied!',no):no()}
    else if(d.claimday!==undefined&&save.day!==today()){save.day=today();save.wallet+=25;store();refresh();panels.daily()}
    else if(d.claim){const m=MISSIONS.find(m=>m.id===d.claim);if(!save.done[m.id]&&save.prog[m.id]>=m.goal){save.done[m.id]=1;save.wallet+=m.pay;store();refresh();panels.missions()}}
  });
  return{
    setAvatars(a){avatars=a;refresh()},
    hud(score,gifts,label,frac,rival){const key=score+'|'+rival+'|'+gifts+'|'+label+'|'+(frac==null?'':Math.round(frac*50));if(key===this.last)return;this.last=key;$('score').textContent=score;$('rival').textContent=`Ivie (bot) ${rival} · ${score>rival?'you lead':score<rival?'she leads':'level'}`;$('got').textContent=gifts;$('pow').textContent=label;$('powBar').hidden=frac==null;if(frac!=null)$('powBar').firstChild.style.width=frac*100+'%'},
    skill(frac,ready,active,name){const key=Math.round(frac*60)+'|'+ready+active;if(key===this.lastSkill)return;this.lastSkill=key;const b=$('skill');
      b.style.setProperty('--fill',Math.min(1,frac)*360+'deg');b.className=ready?'ready':active?'active':'';b.firstChild.textContent=ready?'GO':active?'ON':Math.floor(frac*100)+'%';b.setAttribute('aria-label',name)},
    sleighRide(){save.prog.sleigh++;store()},
    over(score,gifts,rival,seconds){const time=[Math.floor(seconds/60),Math.floor(seconds%60)].map(n=>String(n).padStart(2,'0')).join(':');const record=score>save.best;save.best=Math.max(save.best,score);save.xp+=score;save.wallet+=gifts;save.prog.gifts+=gifts;save.prog.run=Math.max(save.prog.run,score);
      save.scores=[...save.scores,score].sort((a,b)=>b-a).slice(0,5);store();refresh();
      modal('Game over',`<div class="stat">TIME : <b>${time}</b></div><div class="stat">LEVEL : <b>${level()}</b></div><div class="stat">BEST : <b>${save.best}</b>${record?'<span class="tag">NEW</span>':''}</div><div class="big">${score}</div><p>${score>rival?'You beat':score<rival?'You lost to':'You tied with'} Ivie (bot): ${rival}</p><div class="slots"><div class="slot">${I.gift}${gifts} gifts</div><div class="slot"><img src="${avatars[save.sel]}" alt="">${CHARS[save.sel].name}</div><div class="slot">${I.flag}${save.hard?'Hard':'Easy'}</div></div>`,
        round(I.cup,'data-rank','Ranking')+round(I.replay,'data-again','Skate again')+round(I.home,'data-home','Home','blue'))}
  };
}

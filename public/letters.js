// Home screen: write a letter, share it as a link, open it from 1 January 2027.
// The letter travels inside the link itself, so nothing is stored on a server.
const OPENS=new Date(2027,0,1); // midnight on the reader's own device
import{jarMarkup,fill}from'./jar.js';
const PAGE='https://claude.ai/artifact/25s7cUrMrnRVzTWXZxG4BR';
const base=()=>/claude/.test(location.hostname)?PAGE:location.origin+location.pathname;
const A='abcdefghijklmnopqrstuvwxyz234567';
const b32=bytes=>{let bits=0,v=0,out='';for(const b of bytes){v=(v<<8)|b;bits+=8;while(bits>=5){out+=A[(v>>>(bits-5))&31];bits-=5}}if(bits)out+=A[(v<<(5-bits))&31];return out};
const unb32=s=>{let bits=0,v=0;const out=[];for(const ch of s){const n=A.indexOf(ch);if(n<0)throw Error('bad');v=((v<<5)|n)&0xfffff;bits+=5;if(bits>=8){out.push((v>>>(bits-8))&255);bits-=8}}return new Uint8Array(out)};
const pipe=async(bytes,stream)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
export async function seal(letter){const raw=new TextEncoder().encode(JSON.stringify([letter.to,letter.from,letter.text]));
  if(self.CompressionStream)return'letter-z'+b32(await pipe(raw,new CompressionStream('deflate-raw')));
  return'letter-p'+b32(raw)}
export async function unseal(input){const m=String(input).match(/letter-([zp])([a-z2-7]+)/);if(!m||m[2].length>12000)return null;
  try{let bytes=unb32(m[2]);if(m[1]==='z')bytes=await pipe(bytes,new DecompressionStream('deflate-raw'));
    const[to,from,text]=JSON.parse(new TextDecoder().decode(bytes));return{to:String(to),from:String(from),text:String(text)}}catch{return null}}

// false = letters only. true loads the skating game behind the menu again.
const GAME=false;
if(GAME){document.head.insertAdjacentHTML('beforeend','<link rel="stylesheet" href="ui.css">');import('./main.js')}
const root=document.createElement('div');root.id='letters';if(!GAME)root.className='solo';document.body.append(root);
// keep typing away from the game's keyboard controls
root.addEventListener('keydown',e=>e.stopPropagation());
const draft={to:'',from:'',text:''};
try{Object.assign(draft,JSON.parse(localStorage.getItem('skate-letter'))||{})}catch{}
let timer,atHome=false,extra={};
// user text only ever goes in through textContent or .value, never as HTML
function screen(html,jar){clearInterval(timer);atHome=false;root.hidden=false;root.innerHTML=`<div class="paperwrap">${jar?jarMarkup():''}<div class="board">${html}</div></div>`;root.scrollTop=0;return s=>root.querySelector(s)}
const on=(s,f)=>root.querySelector(s).addEventListener('click',f);
const envelope='<svg class="env" viewBox="0 0 120 84" aria-hidden="true"><rect x="3" y="3" width="114" height="78" rx="8" fill="#fff4dc"/><path d="M5 8l55 42L115 8" fill="none" stroke="#d9b978" stroke-width="4"/><circle cx="60" cy="50" r="13" fill="#c4262f"/><path d="M60 42l2.4 5 5.4.6-4 3.8 1.1 5.4-4.9-2.7-4.9 2.7 1.1-5.4-4-3.8 5.4-.6z" fill="#ffd23a"/></svg>';
const left=()=>{const ms=OPENS-new Date();if(ms<=0)return'';const s=Math.floor(ms/1000);return`${Math.floor(s/86400)}d ${Math.floor(s/3600)%24}h ${Math.floor(s/60)%60}m ${s%60}s`};

// start a new letter without keeping the last one's words
function fresh(to,from){Object.assign(draft,{to,from,text:''});compose()}
export function home(){const $=screen(`<h1>Letters for 2027</h1><p>Write to someone today. They can open it on 1 January 2027.</p><p class="count" id="cd"></p>
  ${extra.inbox?'<button class="btn" id="inbox">My inbox</button>':''}<button class="btn alt" id="write">Write a letter</button><button class="btn plain" id="open">Open a letter</button>${GAME?'<button class="btn green" id="play">Play Christmas Skate</button>':''}`,true);
  const glass=root.querySelector('.jar');if(extra.count)extra.count().then(n=>fill(glass,n)).catch(()=>{});
  const tick=()=>{const t=left();$('#cd').textContent=t?'Opens in '+t:'Letters are open!'};tick();timer=setInterval(tick,1000);
  atHome=true;if(extra.inbox)on('#inbox',extra.inbox);on('#write',compose);on('#open',paste);if(GAME)on('#play',()=>{clearInterval(timer);root.hidden=true})}

function compose(){const $=screen(`<h1>Your letter</h1>
  <label>To<input id="to" maxlength="40" placeholder="Their name"></label>
  <label>From<input id="from" maxlength="40" placeholder="Your name"></label>
  <label>Message<textarea id="text" maxlength="800" rows="9" placeholder="Dear you, as the new year starts..."></textarea></label>
  <p class="fine">Anyone who has your link holds the letter, so leave out passwords and bank details.</p>
  <p class="warn" id="err"></p>
  <button class="btn" id="make">Seal and get link</button><button class="btn alt" id="peek">Preview</button><button class="btn plain" id="back">Back</button>`);
  for(const k of['to','from','text']){$('#'+k).value=draft[k];$('#'+k).addEventListener('input',e=>{draft[k]=e.target.value;try{localStorage.setItem('skate-letter',JSON.stringify(draft))}catch{}})}
  const ready=()=>{if(draft.to.trim()&&draft.text.trim())return true;$('#err').textContent='Add their name and a message first.';return false};
  on('#back',home);on('#peek',()=>ready()&&show(draft,compose));on('#make',async()=>ready()&&share(base()+'#'+await seal(draft)))}

function share(link){const $=screen(`${envelope}<h1>Sealed!</h1><p>Send this link. The letter stays shut until 1 January 2027.</p>
  <textarea id="link" rows="4" readonly></textarea><button class="btn" id="copy">Copy link</button><button class="btn plain" id="back">Back home</button>`);
  $('#link').value=link;on('#back',home);on('#copy',async()=>{try{await navigator.clipboard.writeText(link);$('#copy').textContent='Copied!'}catch{$('#link').select();$('#copy').textContent='Press and hold the link to copy'}})}

function paste(){const $=screen(`<h1>Open a letter</h1><p>Paste the letter link you were sent.</p><textarea id="in" rows="5"></textarea><p class="warn" id="err"></p>
  <button class="btn" id="see">Find letter</button><button class="btn plain" id="back">Back</button>`);
  on('#back',home);on('#see',async()=>{const l=await unseal($('#in').value.replace(/\s/g,''));l?arrive(l):$('#err').textContent='That link has no complete letter in it. Copy the whole link.'})}

function arrive(letter){const $=screen(`${envelope}<h1 id="for"></h1><p id="by"></p><p class="count" id="cd"></p><button class="btn" id="see" disabled>Sealed until 1 January</button><button class="btn alt" id="reply" hidden></button><button class="btn alt" id="own">Write your own letter</button><button class="btn green" id="home">Go to home</button>`);
  $('#for').textContent='A letter for '+letter.to;$('#by').textContent=letter.from?'From '+letter.from:'';
  const tick=()=>{const t=left();$('#cd').textContent=t?'Opens in '+t:'It is time!';if(!t){$('#see').disabled=false;$('#see').textContent='Open letter'}};tick();timer=setInterval(tick,1000);
  on('#see',()=>{if(!left())show(letter,home)});on('#home',home);on('#own',()=>fresh('',''));
  if(letter.from){$('#reply').hidden=false;$('#reply').textContent='Write back to '+letter.from;on('#reply',()=>fresh(letter.from,letter.to))}}

function show(letter,back){const $=screen(`<div class="paper"><h2 id="for"></h2><p id="body"></p><p class="sign" id="by"></p></div><button class="btn alt" id="back">Back</button>`);
  $('#for').textContent='Dear '+letter.to+',';$('#body').textContent=letter.text;$('#by').textContent=letter.from?'With love, '+letter.from:'';on('#back',back)}

// the inbox only exists where Firebase does; everything above works without it
const ready=import('./inbox.js').then(m=>m.start({screen,on,show,home,envelope,fill})).then(api=>{extra=api;if(atHome&&!root.hidden)home()}).catch(()=>{});
async function route(){
  const to=location.hash.match(/^#to-([A-Za-z0-9]{6,128})$/);
  if(to){screen(`${envelope}<p>Opening...</p>`);await ready;return extra.write?extra.write(to[1]):home()}
  const l=location.hash.includes('letter-')&&await unseal(location.hash);l?arrive(l):home()}
addEventListener('hashchange',route);addEventListener('letters',home);route();

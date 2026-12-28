// A glass jar that gets one keepsake for every letter received.
const O='stroke="#152a5c" stroke-width="1.6" stroke-linejoin="round"';
const ITEMS=[
  `<path ${O} fill="#ff4d6d" d="M0 12C-22-2-11-18 0-6 11-18 22-2 0 12z"/>`,
  `<path ${O} fill="#4cc25a" d="M-11-5h22v17h-22z"/><path fill="#ffd23a" d="M-2.5-5h5v17h-5z"/><path ${O} fill="#ffd23a" d="M0-5C-12-18-14-3 0-5 14-3 12-18 0-5z"/>`,
  `<path ${O} fill="#ffd23a" d="M0-14l4 8.5 9.3 1-7 6.400 2 9.300-8.300-4.800-8.300 4.800 2-9.300-7-6.400 9.3-1z"/>`,
  `<circle ${O} cy="2" r="11" fill="#3fa9f5"/><path ${O} fill="#ffd23a" d="M-4-13h8v5h-8z"/><path d="M-7-1q2-5 7-6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
  `<path d="M-5 13V-4a7 7 0 0 1 14 0v3" fill="none" stroke="#152a5c" stroke-width="8" stroke-linecap="round"/><path d="M-5 13V-4a7 7 0 0 1 14 0v3" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-5 13V-4a7 7 0 0 1 14 0v3" fill="none" stroke="#e0262f" stroke-width="5" stroke-dasharray="4 5"/>`,
  `<path ${O} fill="#fff4dc" d="M-13-9h26v19h-26z"/><path fill="none" stroke="#c99a50" stroke-width="1.600" d="M-13-9L0 2l13-11"/><circle cy="2" r="3.5" fill="#c4262f"/>`,
  `<path ${O} fill="#ffb52e" d="M-12 8C-6 4-9-12 0-12S6 4 12 8z"/><circle ${O} cy="11" r="3" fill="#c97a17"/>`,
];
const place=n=>{
  const small=n>33,cols=small?7:5,gap=small?21:29,size=small?.72:1,max=small?63:33;
  return Array.from({length:Math.min(n,max)},(_,i)=>{
    const row=Math.floor(i/cols),col=[2,1,3,0,4,5,6].filter(c=>c<cols);
    const order=small?[3,2,4,1,5,0,6]:col;
    const x=100+(order[i%cols]-(cols-1)/2)*gap+(row%2?4:-4),y=218-row*gap*.86+((i*7)%5)-2;
    return{x,y,turn:((i*47)%41)-20,size,item:ITEMS[(i*3+Math.floor(i/5))%ITEMS.length]}})};

export const jarMarkup=()=>`<svg class="jar" viewBox="0 0 200 248" role="img" aria-label="Empty glass jar">
  <ellipse cx="100" cy="238" rx="76" ry="9" fill="#152a5c22"/>
  <path d="M55 32h90v20c0 12 33 18 33 48v108c0 18-12 28-30 28H52c-18 0-30-10-30-28V100c0-30 33-36 33-48z" fill="#ffffff99"/>
  <g class="keep"></g>
  <path d="M55 32h90v20c0 12 33 18 33 48v108c0 18-12 28-30 28H52c-18 0-30-10-30-28V100c0-30 33-36 33-48z" fill="none" stroke="#152a5c" stroke-width="4"/>
  <path d="M36 108v92M46 84q4-10 14-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".9"/>
  <rect x="47" y="18" width="106" height="17" rx="8" fill="#ffffff" stroke="#152a5c" stroke-width="4"/>
  <path d="M56 44h88" stroke="#e0262f" stroke-width="7" stroke-linecap="round"/>
  <path fill="#e0262f" stroke="#800" stroke-width="1.500" d="M100 45l-19-9v19zM100 45l19-9v19z"/><circle cx="100" cy="45" r="5" fill="#ff5a5f"/>
</svg>`;

// show n keepsakes; the ones that are new since last time drop in
export function fill(svg,n){
  if(!svg||!svg.isConnected)return;
  const old=+svg.dataset.n||0,spots=place(n);
  svg.dataset.n=n;
  svg.setAttribute('aria-label',n?`Glass jar with ${n} letter${n===1?'':'s'}`:'Empty glass jar');
  svg.querySelector('.keep').innerHTML=spots.map((p,i)=>{
    const fresh=i>=old,delay=Math.min(Math.max(i-old,0)*.07,1.5);
    return`<g transform="translate(${p.x} ${p.y}) rotate(${p.turn}) scale(${p.size})"><g${fresh?` class="drop" style="animation-delay:${delay}s"`:''}>${p.item}</g></g>`}).join('');
}

const ENVELOPE=`<svg viewBox="0 0 90 62" width="90" height="62"><rect x="2" y="2" width="86" height="58" rx="5" fill="#fff" stroke="#152a5c" stroke-width="3"/><path d="M4 6l41 30L86 6" fill="none" stroke="#152a5c" stroke-width="3"/><circle cx="45" cy="36" r="9" fill="#d8342b"/></svg>`;
// a piece that flies over the page, then removes itself
function fly(html,frames,options){
  const el=document.createElement('div');el.innerHTML=html;el.setAttribute('aria-hidden','true');
  el.style.cssText='position:fixed;left:0;top:0;z-index:10;pointer-events:none';document.body.append(el);
  const run=el.animate(frames,{fill:'both',...options});run.finished.finally(()=>el.remove());return run}
const at=(x,y,turn=0,size=1)=>`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${turn}deg) scale(${size})`;

// a letter flies into the jar, the jar wobbles and keepsakes burst out
export function post(svg,before,after=before+1){
  fill(svg,before);
  if(!svg||!svg.isConnected)return;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return fill(svg,after);
  const r=svg.getBoundingClientRect(),x=r.left+r.width/2,mouth=r.top+r.height*.1;
  fly(ENVELOPE,[
    {transform:at(x,innerHeight*.8,0,.4),opacity:0},
    {transform:at(x,innerHeight*.62,-6,1.5),opacity:1,offset:.25},
    {transform:at(x+40,mouth-46,14,1),opacity:1,offset:.75},
    {transform:at(x,mouth+30,0,.25),opacity:0}],
    {duration:1400,easing:'cubic-bezier(.4,0,.3,1)'}).finished.then(()=>{
      fill(svg,after);navigator.vibrate?.(40);
      svg.animate([{rotate:'0deg'},{rotate:'-5deg'},{rotate:'4deg'},{rotate:'-2deg'},{rotate:'0deg'}],{duration:600});
      for(let i=0;i<22;i++){
        const a=-Math.PI*(.05+.9*i/21),far=70+(i*37)%90,dx=Math.cos(a)*far,dy=Math.sin(a)*far,turn=(i*73)%180-90;
        fly(`<svg viewBox="-16 -16 32 32" width="28" height="28">${ITEMS[i%ITEMS.length]}</svg>`,[
          {transform:at(x,mouth,0,.3),opacity:1},
          {transform:at(x+dx,mouth+dy,turn,1),opacity:1,offset:.5},
          {transform:at(x+dx*1.3,mouth+dy+130,turn*2,.7),opacity:0}],
          {duration:1100+(i%5)*120,easing:'ease-out'})}});
}

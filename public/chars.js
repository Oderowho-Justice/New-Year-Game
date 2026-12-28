// Characters, sleigh and scenery. Faces and fronts point to -z.
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const cache=new Map();
const memo=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
// Anime-style flat shading: three tones, no reflections.
const grad=new THREE.DataTexture(new Uint8Array([105,105,105,255,185,185,185,255,255,255,255,255]),3,1);grad.needsUpdate=true;
export const M=(color,o={})=>memo('m'+color+JSON.stringify(o),()=>{const{transparent=false,opacity=1,depthWrite=true,side=THREE.FrontSide,emissive=0}=o;return new THREE.MeshToonMaterial({color,gradientMap:grad,transparent,opacity,depthWrite,side,emissive})});
export const glow=color=>memo('g'+color,()=>new THREE.MeshBasicMaterial({color}));
const TOON=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:grad}),DOUBLE=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:grad,side:THREE.DoubleSide}),FLAT=new THREE.MeshBasicMaterial({vertexColors:true});
const gold=()=>M(0xf2bd4a,{metalness:.9,roughness:.25});
const S=()=>memo('sphere',()=>new THREE.SphereGeometry(1,14,10));

export function add(parent,geo,mat,p=[0,0,0],s=[1,1,1],r=[0,0,0]){const m=new THREE.Mesh(geo,mat);m.position.set(...p);m.scale.set(...s);m.rotation.set(...r);parent.add(m);return m}
export const ball=(g,mat,p,s,r)=>add(g,S(),mat,p,typeof s==='number'?[s,s,s]:s,r);
export const box=(g,mat,p,d,rad=.04,r)=>add(g,memo('b'+d+rad,()=>rad<.05?new THREE.BoxGeometry(...d):new RoundedBoxGeometry(...d,1,Math.min(rad,Math.min(...d)/2-.001))),mat,p,[1,1,1],r);
const cyl=(g,mat,p,rt,rb,h,r,open=false)=>add(g,memo('c'+[rt,rb,h,open],()=>new THREE.CylinderGeometry(rt,rb,h,14,1,open)),mat,p,[1,1,1],r);
const torus=(g,mat,p,R,t,r,arc=Math.PI*2,s)=>add(g,memo('t'+[R,t,arc],()=>new THREE.TorusGeometry(R,t,5,18,arc)),mat,p,s,r);
const lathe=(g,mat,p,pts,s,r)=>add(g,memo('l'+pts,()=>new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(...a)),40)),mat,p,s,r);
const tube=(g,mat,pts,rad)=>add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>V(...a))),18,rad,5),mat);
// tapered limb from a to b with round joints
function limb(g,mat,a,b,ra,rb){const A=V(...a),B=V(...b),d=B.clone().sub(A),m=cyl(g,mat,A.clone().add(B).multiplyScalar(.5).toArray(),rb,ra,d.length());
  m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());ball(g,mat,a,ra);ball(g,mat,b,rb)}

// merge a finished group into one mesh per material (far fewer draw calls)
// merge a finished group into at most three meshes, with colours stored on the vertices
export function bake(group){group.updateMatrixWorld(true);const inv=group.matrixWorld.clone().invert(),by=new Map(),keep=[];
  group.traverse(o=>{if(!o.isMesh)return;const m=o.material,x=inv.clone().multiply(o.matrixWorld);
    if(m.map||m.transparent){const c=o.clone(false);x.decompose(c.position,c.quaternion,c.scale);keep.push(c);return}
    let q=o.geometry.clone().applyMatrix4(x);if(q.index)q=q.toNonIndexed();
    for(const k of Object.keys(q.attributes))if(k!=='position'&&k!=='normal'&&!(k==='color'&&m.vertexColors))q.deleteAttribute(k);
    if(x.determinant()<0)for(const a of Object.values(q.attributes))for(let i=0;i<a.count;i+=3)for(let n=0;n<a.itemSize;n++){const t=a.array[(i+1)*a.itemSize+n];a.array[(i+1)*a.itemSize+n]=a.array[(i+2)*a.itemSize+n];a.array[(i+2)*a.itemSize+n]=t}
    if(!m.vertexColors){const count=q.attributes.position.count,col=new Float32Array(count*3);for(let i=0;i<count;i++)m.color.toArray(col,i*3);q.setAttribute('color',new THREE.BufferAttribute(col,3))}
    const to=m===FLAT||m.isMeshBasicMaterial?FLAT:m===DOUBLE||m.side===THREE.DoubleSide?DOUBLE:TOON;if(!by.has(to))by.set(to,[]);by.get(to).push(q)});
  const out=new THREE.Group();for(const[mat,list]of by)out.add(new THREE.Mesh(mergeGeometries(list),mat));if(keep.length)out.add(...keep);return out}

function face(h,skin,iris,o={}){
  const sk=M(skin,{roughness:.55}),lash=M(0x190d0a),white=M(0xfff8f2,{roughness:.25});
  ball(h,sk,[0,0,0],[.42,.4,.39]);
  for(const s of[-1,1]){
    ball(h,sk,[s*.41,-.03,.02],[.07,.1,.06]);ball(h,M(0x7a3a2a),[s*.445,-.03,-.01],[.028,.05,.028]);
    ball(h,white,[s*.152,.0,-.338],[.098,.112,.055]);
    ball(h,M(iris,{roughness:.15}),[s*.144,-.006,-.383],[.063,.074,.022]);
    ball(h,M(0x07040a,{roughness:.1}),[s*.142,-.008,-.400],[.034,.042,.012]);
    ball(h,glow(0xffffff,1),[s*.142+.025,.027,-.411],.016);ball(h,glow(0xffffff,.8),[s*.142-.022,-.032,-.410],.008);
    torus(h,lash,[s*.152,.012,-.375],.1,o.lashes?.018:.012,[0,s*-.18,Math.PI*.17],Math.PI*.66,[1,1.12,1]);
    if(o.lashes)for(let i=0;i<3;i++)box(h,lash,[s*(.235+i*.012),.07-i*.028,-.36],[.055,.012,.012],.005,[0,0,s*(.75-i*.3)]);
    torus(h,M(o.brow??0x241008),[s*.16,.085,-.36],.1,.017,[.05,s*-.3,Math.PI*.29+s*(o.tilt??.06)],Math.PI*.42);
    ball(h,M(0xd9595a,{transparent:true,opacity:.34}),[s*.25,-.115,-.29],[.075,.047,.03],[0,s*-.6,0]);
  }
  ball(h,sk,[0,-.085,-.395],[.05,.045,.05]);
  torus(h,M(0x8e2f37,{roughness:.35}),[0,-.155,-.365],.085,.02,[-.3,0,Math.PI*1.17],Math.PI*.66);
  if(o.teeth)box(h,white,[0,-.222,-.344],[.075,.024,.015],.008);
}

function boot(g,main,accent,blade){
  box(g,main,[0,-.02,-.05],[.25,.17,.44],.08);box(g,main,[0,.1,.05],[.23,.22,.25],.08);
  torus(g,accent,[0,.215,.05],.105,.035,[Math.PI/2,0,0]);
  box(g,accent,[0,.065,-.12],[.13,.05,.2],.02,[.45,0,0]);
  for(let i=0;i<3;i++)for(const a of[-1,1])box(g,M(0xffffff),[0,.055+i*.042,-.165+i*.048],[.16,.016,.016],.006,[.45,0,a*.28]);
  box(g,accent,[0,-.11,-.05],[.27,.045,.46],.02);
  for(const z of[-.19,.11])box(g,blade,[0,-.155,z],[.04,.075,.05],.012);
  box(g,blade,[0,-.2,-.04],[.035,.035,.56],.015);torus(g,blade,[0,-.16,-.32],.042,.017,[0,Math.PI/2,Math.PI*.5],Math.PI);
}

function hand(g,mitt,cuff,p){ball(g,mitt,p,[.1,.11,.09]);ball(g,mitt,[p[0]-Math.sign(p[0])*.07,p[1]+.02,p[2]-.05],.045);torus(g,cuff,[p[0],p[1]+.1,p[2]],.07,.032,[Math.PI/2,0,0])}

export function makeSkater(i){
  if(i===4)return makeAeon();
  const root=new THREE.Group(),legs=[],arms=[],head=new THREE.Group(),torso=new THREE.Group();
  const steel=M(0xdfeaff,{metalness:.95,roughness:.18});
  const P=[
    {skin:0xa8673f,iris:0x5a2d12,hair:0x2c160d},
    {skin:0x93522f,iris:0x6a2f18,hair:0xd5232b},
    {skin:0xb4764c,iris:0x1d8fc4,hair:0xe9ecff},
    {skin:0x7c4124,iris:0x4a250f,hair:0x1c0f0a}][i];
  const girl=i===1||i===3,fit=i===3?{jean:0x2b2f55,dk:0x1c1f3d,top:0x17b8a6,trim:0xffd23a,boot:0xfff6ee,pop:0xffc21f}:{jean:0x5d70d6,dk:0x4355b4,top:0xfff0d2,trim:0xe8d3a8,boot:0xfff6ee,pop:0xff6fae};
  const hair=M(P.hair,{roughness:.42});
  // legs
  for(const s of[-1,1]){const L=new THREE.Group();L.position.set(s*.19,.9,0);
    if(i===0){const pants=M(s<0?0xe8262f:0x1f7ae0),dot=M(0xffd21f);
      lathe(L,pants,[0,0,0],[[.001,-.58],[.1,-.57],[.21,-.42],[.2,-.2],[.13,.04],[.001,.05]]);torus(L,M(0xffffff),[0,-.56,0],.115,.045,[Math.PI/2,0,0]);
      for(const[x,y,z]of[[0,-.3,-.205],[s*.17,-.2,.08],[-s*.02,-.4,.2],[s*.18,-.42,-.06]])ball(L,dot,[x,y,z],.045)}
    else if(girl){const jean=M(fit.jean),dk=M(fit.dk);
      lathe(L,jean,[0,0,0],[[.001,-.6],[.11,-.59],[.19,-.5],[.2,-.4],[.165,-.25],[.155,-.05],[.13,.05],[.001,.06]]);
      torus(L,dk,[0,-.57,0],.11,.04,[Math.PI/2,0,0]);
      box(L,dk,[s*.165,-.22,0],[.07,.2,.18],.02);box(L,jean,[s*.19,-.13,0],[.055,.055,.19],.015);ball(L,gold(),[s*.22,-.13,0],.017);
      for(const[y,z]of[[-.36,-.185],[-.3,-.168]])torus(L,dk,[0,y,z],.07,.009,[0,0,Math.PI*1.2],Math.PI*.6)}
    else{const t=M(0x1a2160,{roughness:.8});limb(L,t,[0,0,0],[0,-.34,-.02],.13,.1);limb(L,t,[0,-.34,-.02],[0,-.6,0],.1,.085);
      torus(L,gold(),[0,-.5,0],.095,.018,[Math.PI/2,0,0])}
    const f=new THREE.Group();f.position.set(0,-.68,0);
    if(i===0){boot(f,M(0xe8262f),M(0xffd21f),steel);ball(f,M(0xe8262f),[0,0,-.28],[.19,.13,.17]);ball(f,M(0xffd21f),[0,.11,-.34],.06)}
    else if(girl)boot(f,M(fit.boot),M(fit.pop),steel);
    else boot(f,M(0x232c78,{roughness:.35}),gold(),glow(0x7ff0ff,1.8));
    L.add(f);root.add(L);legs.push(L)}
  // torso and arms
  const shoulder=(s)=>{const A=new THREE.Group();A.position.set(s*.29,1.43,0);root.add(A);arms.push(A);return A};
  if(i===0){const suit=M(0xffd21f),red=M(0xe8262f),blue=M(0x1f7ae0),white=M(0xffffff),green=M(0x2fb84a);
    lathe(torso,suit,[0,0,0],[[.001,.86],[.3,.89],[.31,1.15],[.28,1.42],[.14,1.55],[.001,1.56]],[1,1,.84]);
    for(const[y,m]of[[1.33,red],[1.17,blue],[1.01,green]])ball(torso,m,[0,y,-.275],.062);
    for(let k=0;k<10;k++){const a=k*2.3;ball(torso,[red,blue,green][k%3],[Math.sin(a)*.29,.98+(k%4)*.11,Math.abs(Math.cos(a))*.24],.042)}
    for(let k=0;k<16;k++){const a=k/16*Math.PI*2;ball(torso,k%2?white:red,[Math.sin(a)*.24,1.52,Math.cos(a)*.21],[.1,.045,.1])}
    torus(torso,blue,[0,.93,0],.3,.04,[Math.PI/2,0,0],Math.PI*2,[1,.84,1]);
    for(const s of[-1,1]){const A=shoulder(s),sleeve=s<0?blue:red;limb(A,sleeve,[0,0,0],[s*.19,-.25,0],.11,.1);limb(A,sleeve,[s*.19,-.25,0],[s*.27,-.45,-.08],.1,.08);torus(A,white,[s*.27,-.42,-.07],.09,.045,[Math.PI/2,s*.4,0]);hand(A,white,red,[s*.29,-.53,-.1])}}
  else if(girl){const jacket=M(fit.top),skin=M(P.skin,{roughness:.55});
    lathe(torso,skin,[0,0,0],[[.001,.92],[.2,.94],[.17,1.08],[.19,1.18],[.001,1.19]],[1,1,.8]);
    lathe(torso,jacket,[0,0,0],[[.24,1.12],[.27,1.2],[.29,1.4],[.2,1.53],[.001,1.55]],[1,1,.82]);
    torus(torso,M(fit.trim),[0,1.125,0],.242,.028,[Math.PI/2,0,0],Math.PI*2,[1,.82,1]);
    lathe(torso,M(fit.jean),[0,0,0],[[.001,.82],[.24,.86],[.215,.99],[.001,1]],[1,1,.85]);
    torus(torso,M(0x33241c),[0,.975,0],.215,.025,[Math.PI/2,0,0],Math.PI*2,[1,.85,1]);box(torso,gold(),[0,.975,-.19],[.08,.055,.025],.01);
    box(torso,gold(),[0,1.33,-.243],[.014,.32,.012],.005,[-.08,0,0]);
    for(const s of[-1,1])box(torso,jacket,[s*.09,1.505,-.17],[.15,.035,.11],.015,[.5,s*.4,s*-.35]);
    tube(torso,M(0x3a2116),[[-.23,1.5,-.06],[-.06,1.35,-.262],[.14,1.17,-.25],[.3,.99,-.1]],.022);
    box(torso,M(0x8a4b25,{roughness:.45}),[.32,.92,-.06],[.14,.18,.17],.05);ball(torso,gold(),[.33,.94,-.155],.025);
    for(const s of[-1,1]){const A=shoulder(s);limb(A,jacket,[0,0,0],[s*.13,-.17,0],.1,.09);torus(A,M(fit.trim),[s*.13,-.17,0],.08,.025,[Math.PI/2,s*.55,0]);
      limb(A,skin,[s*.13,-.17,0],[s*.24,-.45,-.08],.07,.05);hand(A,M(fit.pop),M(0xffffff,{roughness:1}),[s*.26,-.52,-.1])}}
  else{const robe=M(0x27359c,{roughness:.7,side:THREE.DoubleSide}),inner=M(0x151b52,{roughness:.8});
    lathe(torso,inner,[0,0,0],[[.001,.86],[.26,.88],[.25,1.2],[.28,1.4],[.14,1.55],[.001,1.56]],[1,1,.82]);
    // cloak, open at the front
    const cg=memo('cloak',()=>new THREE.LatheGeometry([[.52,.58],[.42,.9],[.34,1.25],[.3,1.43],[.16,1.56]].map(a=>new THREE.Vector2(...a)),20,-Math.PI*.7,Math.PI*1.4));
    add(torso,cg,robe);
    for(const a of[-.7,.7]){const q=r=>[Math.sin(a*Math.PI)*r,0,Math.cos(a*Math.PI)*r];tube(torso,gold(),[[.52,.58],[.42,.9],[.34,1.25],[.3,1.43],[.16,1.56]].map(([r,y])=>[q(r)[0],y,q(r)[2]]),.022)}
    add(torso,memo('hem',()=>new THREE.TorusGeometry(.52,.024,8,48,Math.PI*1.4)),gold(),[0,.58,0],[1,1,1],[Math.PI/2,0,-Math.PI*.2]);
    for(let k=0;k<7;k++){const a=-1.6+k*.53;ball(torso,glow(0xfff1a0,1.8),[Math.sin(a)*.44,.78+(k%2)*.14,Math.cos(a)*.44],.022)}
    torus(torso,gold(),[0,.98,0],.255,.028,[Math.PI/2,0,0],Math.PI*2,[1,.82,1]);ball(torso,glow(0x7ff0ff,2.5),[0,1.42,-.265],[.055,.075,.035]);torus(torso,gold(),[0,1.42,-.26],.07,.014,[0,0,0]);
    for(let k=0;k<3;k++)ball(torso,gold(),[0,1.09+k*.09,-.215-k*.012],.022);
    for(const s of[-1,1]){const A=shoulder(s);limb(A,robe,[0,0,0],[s*.19,-.25,0],.1,.1);limb(A,robe,[s*.19,-.25,0],[s*.27,-.44,-.09],.1,.13);torus(A,gold(),[s*.27,-.44,-.09],.125,.018,[1.2,s*.4,0]);hand(A,M(0xf4f4ff),gold(),[s*.29,-.52,-.11]);
      if(s>0){ball(A,glow(0x9ff6ff,3),[.3,-.34,-.2],.09);torus(A,glow(0xffe27a,2),[.3,-.34,-.2],.14,.008,[1.1,.3,0])}}}
  root.add(torso);cyl(torso,M(P.skin),[0,1.56,0],.09,.1,.14);
  // head
  head.position.set(0,1.93,0);head.scale.setScalar(1.08);
  face(head,P.skin,P.iris,i===0?{teeth:true,tilt:.14}:girl?{lashes:true,tilt:-.07}:{brow:0xc9cfee});
  const cap=(mat,p,s,len=.55,r)=>add(head,memo('cap'+len,()=>new THREE.SphereGeometry(1,18,10,0,Math.PI*2,0,Math.PI*len)),mat,p,s,r);
  // back of the hair
  cap(hair,[0,.02,.035],[.445,.43,.41],.62,[.5,0,0]);
  if(i===0){const red=M(0xe8262f),curls=[0xff7a1a,0xe8262f,0x2fb84a,0x1f7ae0,0xb05cff].map(c=>M(c));
    for(const s of[-1,1])for(let k=0;k<9;k++){const a=k*2.4,r=.13*Math.sqrt(k/9);ball(head,curls[k%5],[s*(.45+Math.cos(a)*r*.5),.13+Math.sin(a)*r,.03+Math.cos(a)*r],.11)}
    for(let k=0;k<7;k++)ball(head,curls[k%5],[-.3+k*.1,.18-Math.abs(k-3)*.02,.37],.1);
    ball(head,red,[0,-.075,-.455],.078);
    torus(head,red,[0,-.145,-.368],.125,.026,[-.3,0,Math.PI*1.13],Math.PI*.74);
    for(const s of[-1,1])ball(head,red,[s*.255,-.12,-.305],[.06,.06,.025],[0,s*-.6,0]);
    lathe(head,M(0x1f7ae0),[0,.36,.02],[[.21,0],[.1,.24],[.001,.46]],[1,1,1],[.05,0,-.16]);
    torus(head,M(0xffd21f),[0,.37,.02],.2,.035,[Math.PI/2,-.16,0]);ball(head,M(0xffd21f),[.075,.83,.045],.07);
    for(const[x,y,z]of[[0,.52,-.11],[-.04,.68,-.05]])ball(head,M(0xffffff),[x,y,z],.035)}
  else if(i===3){for(const s of[-1,1]){ball(head,hair,[s*.31,.43,.08],.22);torus(head,M(fit.pop),[s*.25,.33,.07],.11,.032,[Math.PI/2,0,s*.65])}
    for(let k=0;k<5;k++)ball(head,hair,[-.24+k*.12,.3-Math.abs(k-2)*.025,-.27],[.11,.07,.08]);
    torus(head,M(fit.top),[0,.21,.02],.43,.035,[Math.PI/2+.12,0,0],Math.PI*2,[1,.95,1]);
    for(const s of[-1,1])torus(head,gold(),[s*.45,-.13,-.02],.07,.014,[0,Math.PI/2,0])}
  else if(i===1){for(const s of[-1,1])for(let k=0;k<5;k++)limb(head,hair,[s*(.37-k*.004),.14,-.17+k*.11],[s*(.45+k*.004),-.34,-.17+k*.11],.08,.065);
    for(let k=0;k<7;k++){const a=(k-3)*.27;limb(head,hair,[Math.sin(a)*.34,.12,Math.cos(a)*.34],[Math.sin(a)*.44,-.34,Math.cos(a)*.4],.1,.075)}
    for(let k=0;k<5;k++)ball(head,hair,[-.24+k*.085,.27-k*.012,-.29],[.12,.05,.07],[0,0,-.42]);
    const lil=M(0xa98cf2,{roughness:.8});
    cap(lil,[0,.14,.01],[.455,.36,.43],.5,[.04,0,0]);
    add(head,memo('brim',()=>new THREE.CylinderGeometry(.29,.29,.035,14,1,false,Math.PI/2,Math.PI)),lil,[0,.21,-.33],[1,1,1],[.16,0,0]);
    torus(head,M(0x8a6cd8),[0,.15,.01],.45,.02,[Math.PI/2+.04,0,0],Math.PI*2,[1,.945,1]);ball(head,M(0x8a6cd8),[0,.5,.01],.04);
    ball(head,M(0xffffff),[0,.32,-.39],[.07,.07,.03]);
    for(const s of[-1,1])torus(head,gold(),[s*.45,-.13,-.02],.055,.013,[0,Math.PI/2,0])}
  else{for(let k=0;k<9;k++){const a=(k-4)*.22;limb(head,hair,[Math.sin(a)*.27,.3,-Math.cos(a)*.24],[Math.sin(a)*.4+.04,.13-(k%3)*.025,-Math.cos(a)*.37],.075,.012)}
    const hood=M(0x27359c,{roughness:.7,side:THREE.DoubleSide});
    add(head,memo('hood',()=>new THREE.SphereGeometry(1,18,12,-Math.PI*.19,Math.PI*1.38,0,Math.PI*.76)),hood,[0,.03,.04],[.52,.52,.5]);
    lathe(head,hood,[0,.4,.14],[[.3,0],[.16,.2],[.05,.34],[.001,.36]],[1,1,1],[.7,0,0]);
    tube(head,gold(),[[-.44,-.33,-.22],[-.47,.1,-.27],[-.32,.43,-.28],[0,.55,-.29],[.32,.43,-.28],[.47,.1,-.27],[.44,-.33,-.22]],.024);
    for(const s of[-1,1]){torus(head,gold(),[s*.15,.235,-.385],.098,.022,[-.45,s*-.25,0]);ball(head,M(0x8ff3ff,{metalness:.6,roughness:.05,emissive:0x1a7a90}),[s*.15,.235,-.378],[.082,.082,.025],[-.45,s*-.25,0])}
    tube(head,M(0x3a2116),[[-.45,.2,0],[-.4,.24,-.24],[-.24,.24,-.37],[.0,.24,-.4],[.24,.24,-.37],[.4,.24,-.24],[.45,.2,0]],.02)}
  root.add(head);
  return{root,legs,arms,head}
}

// Aeon, Astonesoft's mascot: a lime retro computer, matched to the one in the site footer.
function makeAeon(){
  const root=new THREE.Group(),legs=[],arms=[],head=new THREE.Group();
  const lime=M(0xd7f36b),limeDark=M(0xa9c646),ink=M(0x0b0b0b),white=glow(0xffffff);
  for(const s of[-1,1]){const L=new THREE.Group();L.position.set(s*.17,.9,0);limb(L,ink,[0,0,0],[0,-.56,0],.07,.06);torus(L,lime,[0,-.3,0],.072,.022,[Math.PI/2,0,0]);
    const f=new THREE.Group();f.position.set(0,-.68,0);boot(f,lime,ink,M(0xdfeaff));L.add(f);root.add(L);legs.push(L)}
  // the computer's stand
  box(root,lime,[0,1.0,0],[.5,.2,.4],.08);box(root,limeDark,[0,1.19,0],[.24,.24,.24],.07);box(root,lime,[0,1.35,0],[.56,.14,.42],.06);
  box(root,ink,[0,1.0,-.205],[.26,.045,.02],.01);
  for(const s of[-1,1]){const A=new THREE.Group();A.position.set(s*.29,1.43,0);root.add(A);arms.push(A);limb(A,ink,[0,0,0],[s*.19,-.24,0],.05,.045);limb(A,ink,[s*.19,-.24,0],[s*.27,-.44,-.06],.045,.045);
    for(const k of[-1,0,1]){ball(A,ink,[s*.29+k*.085,-.53,-.07],[.058,.108,.075]);ball(A,lime,[s*.29+k*.085,-.53,-.085],[.043,.09,.072])}}
  // the monitor is his head
  head.position.set(0,1.93,0);
  box(head,lime,[0,0,.02],[1.04,.88,.5],.17);
  box(head,ink,[0,.02,-.235],[.84,.66,.05],.13);
  for(const s of[-1,1]){ball(head,white,[s*.16,.08,-.262],[.092,.112,.02]);ball(head,glow(0x0b0b0b),[s*.148,.07,-.283],[.045,.056,.012]);ball(head,white,[s*.165,.098,-.296],.015)}
  add(head,memo('smile',()=>new THREE.CircleGeometry(.11,20,Math.PI,Math.PI)),glow(0xd7f36b),[0,-.085,-.266],[1,1,1],[0,Math.PI,0]);
  box(head,glow(0xd7f36b),[0,-.084,-.265],[.22,.012,.006],.005);
  // back of the monitor, seen while skating
  for(let k=0;k<4;k++)box(head,ink,[0,.14-k*.09,.272],[.5,.035,.012],.005);
  tube(head,ink,[[0,.43,.02],[.01,.57,.02],[.07,.66,.02]],.028);ball(head,white,[.09,.69,.02],.075);
  root.add(head);
  return{root,legs,arms,head}
}

export function makeSleigh(){
  const g=new THREE.Group(),red=M(0xa9242e,{roughness:.28,metalness:.15}),au=gold(),velvet=M(0xd8bd96,{roughness:1});
  const side=new THREE.Shape();
  side.moveTo(-1.2,1.45);side.bezierCurveTo(-.85,1.5,-.95,.95,-.35,.85);side.bezierCurveTo(.3,.75,.35,1.35,1.2,1.4);
  side.bezierCurveTo(1.35,.7,1.1,.3,.6,.3);side.lineTo(-.7,.3);side.bezierCurveTo(-1.3,.35,-1.05,1,-1.2,1.45);
  const sg=new THREE.ExtrudeGeometry(side,{depth:.09,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,curveSegments:8});
  const rim=side.getPoints(8);
  for(const s of[-1,1]){const x=s*.72;add(g,sg,red,[x+.045,0,0],[1,1,1],[0,-Math.PI/2,0]);
    add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim.map(p=>V(x,p.y,p.x)),true),48,.045,5),au);
    const rx=s*.66;tube(g,au,[[rx,.55,-1.55],[rx,.72,-1.36],[rx,.55,-1.22],[rx,.3,-1.4],[rx,.08,-1.15],[rx,0,-.6],[rx,0,.9],[rx,.02,1.3],[rx,.22,1.45],[rx,.36,1.3],[rx,.24,1.18]],.055);
    for(const z of[-.6,.6]){tube(g,au,[[rx,0,z-.25],[rx,.22,z-.05],[rx,.33,z+.12],[rx,.2,z+.22],[rx,.13,z+.1]],.032);tube(g,au,[[rx,0,z],[rx,.32,z-.02]],.03)}
    // garland with lights
    for(let k=0;k<22;k++){const u=k/21,z=-.85+u*1.95,y=.95-Math.sin(u*Math.PI)*.33;
      ball(g,M(k%2?0x1d6b3a:0x2a8a4a,{roughness:1}),[x+s*.08,y,z],[.085,.1,.13]);
      if(k%3===1)ball(g,glow(0xffd56a,2.4),[x+s*.18,y+.04,z],.028);if(k%4===2)ball(g,M(0xe0202c,{metalness:.5,roughness:.2}),[x+s*.17,y-.06,z],.06)}
    const bx=x+s*.2,silk=M(0xd1121f,{roughness:.3});
    for(const d of[-1,1]){torus(g,silk,[bx,.64,.1+d*.13],.1,.045,[0,Math.PI/2,0],Math.PI*2,[1.35,.75,1]);box(g,silk,[bx,.45,.1+d*.09],[.03,.32,.09],.012,[d*-.35,0,0])}
    ball(g,au,[bx,.64,.1],.055);
  }
  box(g,red,[0,.38,0],[1.42,.14,1.9],.06);
  cyl(g,red,[0,1.3,-1.14],.17,.17,1.45,[0,0,Math.PI/2]);for(const s of[-1,1])torus(g,au,[s*.74,1.3,-1.14],.15,.035,[0,Math.PI/2,0]);
  box(g,red,[0,.8,-1.0],[1.42,.9,.12],.05,[.12,0,0]);box(g,red,[0,.85,1.12],[1.42,1,.12],.05,[.1,0,0]);
  box(g,velvet,[0,1.15,.98],[1.22,.6,.2],.09,[.1,0,0]);for(let a=0;a<5;a++)for(let b=0;b<3;b++)ball(g,M(0xa98c66),[-.44+a*.22+(b%2)*.1,.97+b*.17,.87+b*.017],.022);
  [[0x2e8b57,.3,1.55,1.22,.4],[0xc4262f,-.28,1.5,1.25,.34],[0xe9d3a8,.0,1.7,1.3,.28]].forEach(([c,x,y,z,d])=>{box(g,M(c),[x,y,z],[d,d*.85,d*.8],.03,[0,x,0]);box(g,au,[x,y,z],[d*.16,d*.87,d*.82],.01,[0,x,0]);torus(g,au,[x,y+d*.47,z],d*.14,d*.05,[1.3,0,0])});
  return bake(g)
}

export function makeTree(){
  const g=new THREE.Group(),green=M(0x1f7a66,{roughness:.95}),snow=M(0xf4f2ff,{roughness:.85});
  cyl(g,M(0x5a3424),[0,.3,0],.14,.2,.6);
  for(let j=0;j<4;j++){const r=1.3-j*.27,y=.45+j*.55;
    lathe(g,green,[0,y,0],[[.001,.08],[r*.9,0],[r,.08],[r*.62,.3],[r*.28,.62],[.001,.82]]);
    for(let k=0;k<9;k++){const a=k/9*Math.PI*2+j;ball(g,snow,[Math.cos(a)*r*.9,y+.07,Math.sin(a)*r*.9],[.17,.085,.17])}}
  ball(g,snow,[0,3.0,0],[.14,.2,.14]);
  for(let j=0;j<24;j++){const a=j*2.4,y=.65+j*.092,r=1.15-(y-.5)*.42;ball(g,glow([0xffd86b,0xff8aa8,0x8fe6ff,0xfff3c4][j%4],2.6),[Math.cos(a)*r,y,Math.sin(a)*r],.045)}
  return bake(g)
}

export function makeObstacle(kind){
  const g=new THREE.Group(),snow=M(0xf6f5ff,{roughness:.8}),coal=M(0x14131c,{roughness:.4}),red=M(0xc4262f),white=M(0xffffff);
  if(kind==='snowman'){ball(g,snow,[0,.6,0],.68);ball(g,snow,[0,1.53,0],.48);ball(g,snow,[0,2.19,0],.34);
    for(const s of[-1,1]){ball(g,coal,[s*.12,2.27,.31],.045);tube(g,M(0x5a3424),[[s*.4,1.6,0],[s*.75,1.85,0],[s*.9,2.1,.05]],.035)}
    cyl(g,M(0xff7a1a),[0,2.17,.48],.001,.075,.38,[Math.PI/2,0,0]);for(let k=0;k<5;k++)ball(g,coal,[-.14+k*.07,2.03+Math.abs(k-2)*.025,.31],.025);
    for(let k=0;k<3;k++)ball(g,coal,[0,1.34+k*.18,.46-Math.abs(k-1)*-.01],.05);
    torus(g,red,[0,1.9,0],.27,.085,[Math.PI/2,0,0]);box(g,red,[.18,1.65,.38],[.17,.46,.07],.03,[-.15,0,.15]);
    cyl(g,coal,[0,2.48,0],.34,.34,.05);cyl(g,coal,[0,2.72,0],.22,.24,.44);torus(g,red,[0,2.56,0],.235,.035,[Math.PI/2,0,0])}
  if(kind==='log'){const bark=M(0x6e3f24,{roughness:1}),wood=M(0xd9a76a);
    cyl(g,bark,[0,.34,0],.34,.34,1.85,[0,0,Math.PI/2]);
    for(const s of[-1,1]){cyl(g,wood,[s*.93,.34,0],.29,.29,.03,[0,0,Math.PI/2]);for(const r of[.09,.19])torus(g,bark,[s*.95,.34,0],r,.012,[0,Math.PI/2,0])}
    for(let k=0;k<8;k++)ball(g,snow,[-.8+k*.23,.66,(k%2)*.08-.04],[.2,.09,.22]);
    for(let k=0;k<3;k++){ball(g,glow(0xff5570,1),[-.5+k*.06,.76,.1],.05)}}
  if(kind==='arch'){for(const s of[-1,1]){cyl(g,white,[s*1,1.15,0],.09,.09,2.3);for(let k=0;k<7;k++)torus(g,red,[s*1,.2+k*.33,0],.09,.028,[Math.PI/2+.45,0,0]);ball(g,gold(),[s*1,2.36,0],.14)}
    for(let k=0;k<18;k++){const x=-1+k*.118;ball(g,M(k%2?0x1d6b3a:0x2a8a4a,{roughness:1}),[x,1.9+Math.sin(k*1.7)*.06,0],[.17,.27,.2]);
      ball(g,glow([0xffd86b,0xff5a7a,0x6fdcff][k%3],2.6),[x,1.62-(k%2)*.07,.14],.055)}
    box(g,red,[0,2.0,.2],[.9,.34,.07],.05);box(g,gold(),[0,2.0,.245],[.72,.05,.02],.008)}
  return bake(g)
}

export function makeGift(c){const g=new THREE.Group(),au=gold();
  box(g,M(c,{roughness:.4}),[0,.75,0],[.54,.46,.54],.05);box(g,M(c,{roughness:.3}),[0,1.01,0],[.6,.14,.6],.04);
  box(g,au,[0,.82,0],[.1,.55,.615],.008);box(g,au,[0,.82,0],[.615,.55,.1],.008);
  for(const s of[-1,1])torus(g,au,[s*.11,1.15,0],.09,.033,[0,0,s*.5]);ball(g,au,[0,1.11,0],.055);return bake(g)}

export function makePower(k){const g=new THREE.Group();
  if(k==='sleigh'){const s=makeSleigh();s.scale.setScalar(.42);s.position.y=.7;g.add(s)}
  if(k==='magnet'){const r=M(0xd8222f,{roughness:.3}),w=M(0xffffff);for(const s of[-1,1]){cyl(g,r,[s*.25,1.15,0],.11,.11,.4);cyl(g,w,[s*.25,1.42,0],.11,.11,.16)}torus(g,r,[0,.96,0],.25,.11,[0,0,Math.PI],Math.PI)}
  if(k==='shield'){ball(g,M(0xbff4ff,{transparent:true,opacity:.35,roughness:.05}),[0,1.1,0],.46);cyl(g,M(0x8a4b25),[0,.66,0],.3,.36,.18);for(let j=0;j<3;j++)cyl(g,M(0x2a8a4a),[0,.88+j*.15,0],.001,.24-j*.05,.22);ball(g,glow(0xfff1a0,3),[0,1.4,0],.05)}
  if(k==='star'){const sh=new THREE.Shape();for(let j=0;j<10;j++){const a=j*Math.PI/5,r=j%2?.22:.5;sh[j?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
    add(g,new THREE.ExtrudeGeometry(sh,{depth:.12,bevelSize:.05,bevelThickness:.05}),glow(0xffc92a,1.6),[0,1.1,-.06])}
  if(k==='blast'){const red=M(0xd8222f),au=gold();for(const x of[-.2,0,.2]){cyl(g,red,[x,1.05,0],.1,.1,.52);cyl(g,au,[x,1.34,0],.11,.11,.06)}box(g,au,[0,1.05,0],[.66,.12,.24],.03);ball(g,glow(0xfff1a0,3),[0,1.55,0],.09)}
  if(k==='dash'){const sh=new THREE.Shape();[[.12,.55],[-.3,-.04],[-.02,-.04],[-.16,-.55],[.32,.12],[.04,.12]].forEach((p,j)=>sh[j?'lineTo':'moveTo'](...p));
    add(g,new THREE.ExtrudeGeometry(sh,{depth:.12,bevelSize:.04,bevelThickness:.04}),glow(0x35c8ff,1.6),[0,1.1,-.06])}
  if(k==='sky'){const sh=new THREE.Shape();[[0,.55],[.42,.08],[.17,.08],[.17,-.45],[-.17,-.45],[-.17,.08],[-.42,.08]].forEach((p,j)=>sh[j?'lineTo':'moveTo'](...p));
    add(g,new THREE.ExtrudeGeometry(sh,{depth:.14,bevelSize:.04,bevelThickness:.04}),glow(0x6dff5a,1.4),[0,1.1,-.07]);for(const s of[-1,1])for(let j=0;j<3;j++)ball(g,M(0xffffff),[s*(.36+j*.1),.92+j*.1,0],[.13,.05,.05],[0,0,s*.6])}
  torus(g,glow(0xffffff,1.5),[0,1.1,0],.72,.025);return g}

// A reindeer for the sleigh team, facing -z. Legs stay separate so they can gallop.
export function makeReindeer(){
  const coat=M(0xa4693c),dark=M(0x5a3422),cream=M(0xf3dfc0),horn=M(0xe4c48c),red=M(0xc4262f),au=gold();
  const trunk=new THREE.Group();
  ball(trunk,coat,[0,.82,0],[.27,.3,.52]);ball(trunk,cream,[0,.72,-.1],[.2,.2,.36]);ball(trunk,cream,[0,.95,.5],[.09,.12,.1]);
  limb(trunk,coat,[0,.95,-.32],[0,1.38,-.58],.15,.11);
  ball(trunk,coat,[0,1.46,-.62],[.19,.18,.21]);ball(trunk,cream,[0,1.39,-.8],[.11,.1,.13]);ball(trunk,dark,[0,1.43,-.92],.05);
  for(const s of[-1,1]){ball(trunk,M(0x140a08),[s*.12,1.51,-.77],.035);ball(trunk,coat,[s*.22,1.58,-.56],[.11,.06,.05],[0,0,s*.5]);
    tube(trunk,horn,[[s*.08,1.6,-.6],[s*.22,1.86,-.54],[s*.42,2.02,-.56]],.035);tube(trunk,horn,[[s*.2,1.82,-.55],[s*.17,2.08,-.62]],.028);tube(trunk,horn,[[s*.32,1.95,-.55],[s*.34,2.18,-.48]],.026)}
  torus(trunk,red,[0,1.12,-.43],.155,.045,[Math.PI/2-.55,0,0]);
  for(const x of[-.11,0,.11])ball(trunk,au,[x,1.04,-.57+Math.abs(x)*.3],.04);
  box(trunk,red,[0,1.1,.02],[.4,.05,.3],.02);
  const root=bake(trunk),legs=[];
  for(const[x,z]of[[-.16,-.3],[.16,-.3],[-.16,.3],[.16,.3]]){const L=new THREE.Group();limb(L,coat,[0,0,0],[0,-.36,0],.085,.055);limb(L,coat,[0,-.36,0],[0,-.62,-.02],.055,.045);ball(L,dark,[0,-.65,-.03],[.065,.05,.08]);
    const leg=bake(L);leg.position.set(x,.68,z);root.add(leg);legs.push(leg)}
  return{root,legs}
}

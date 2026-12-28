import{createSkills,SKILLS}from'./skills.js';
import * as THREE from 'three';
import {M,glow,add,ball,bake,makeSkater,makeSleigh,makeObstacle,makeGift,makePower,makeReindeer} from './chars.js';
import {makeDanfo,makeKeke,makeTyres,makeBlock,makeSkyline,sign} from './lagos.js';
import {createAudio} from './audio.js';
import {initUI,data} from './ui.js';

const audio=createAudio(),LANE=2.2;
const POW={sleigh:{label:'Christmas sleigh',t:5},magnet:{label:'Candy cane magnet',t:10},shield:{label:'Snow globe shield',t:0},star:{label:'Star boost',t:6},blast:{label:'Banger Blast',t:7},dash:{label:'Lightning Dash',t:6},sky:{label:'Super Jump',t:3}};
const HALF={danfo:1.95,keke:1.35};
// frame-rate independent easing
const ease=(a,b,rate,dt)=>a+(b-a)*(1-Math.exp(-rate*dt));

const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',stencil:false});
let dpr=Math.min(devicePixelRatio,1.25);
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();
function gradient(stops){const c=document.createElement('canvas');c.width=4;c.height=512;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,512);stops.forEach(a=>g.addColorStop(...a));x.fillStyle=g;x.fillRect(0,0,4,512);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const nightSky=gradient([[0,'#0d0726'],[.25,'#2b0f45'],[.4,'#8a1f55'],[.47,'#e0566a'],[.56,'#4d3a86'],[1,'#141c4d']]);
const easySky=gradient([[0,'#0b5f9e'],[.55,'#2fc4ea'],[1,'#eafcff']]),hardSky=gradient([[0,'#4b1673'],[.55,'#b45cc4'],[1,'#ffe6fb']]);
const fog=new THREE.Fog(0x4a2a62,30,90);scene.fog=fog;
const dimEnv=()=>{};
const camera=new THREE.PerspectiveCamera(60,1,.1,200);
function resize(){renderer.setPixelRatio(dpr);renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
const hemi=new THREE.HemisphereLight(0xcdd4ff,0x6a4a80,1.5);
const sun=new THREE.DirectionalLight(0xfff0e0,1.7);scene.add(hemi,sun,sun.target);
// soft blob shadows instead of real-time shadow maps
const blobMat=new THREE.MeshBasicMaterial({color:0x05031a,transparent:true,opacity:.35,depthWrite:false}),blobGeo=new THREE.CircleGeometry(1,16).rotateX(-Math.PI/2);
const blob=(sx,sz)=>{const m=new THREE.Mesh(blobGeo,blobMat);m.scale.set(sx,1,sz);m.position.y=.025;return m};

// ---------- street ----------
const street=new THREE.Group();scene.add(street);
const scratch=document.createElement('canvas');scratch.width=512;scratch.height=1024;{const c=scratch.getContext('2d');c.fillStyle='#27335f';c.fillRect(0,0,512,1024);
  for(let i=0;i<420;i++){c.strokeStyle=`rgba(200,220,255,${.05+Math.random()*.2})`;c.lineWidth=.5+Math.random()*1.5;const x=Math.random()*512,y=Math.random()*1024;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.random()*30-15,y+40,x+Math.random()*60-30,y+60+Math.random()*90);c.stroke()}}
const iceTex=new THREE.CanvasTexture(scratch);iceTex.colorSpace=THREE.SRGBColorSpace;iceTex.wrapS=iceTex.wrapT=THREE.RepeatWrapping;iceTex.repeat.set(1,10);iceTex.anisotropy=8;
const plane=(w,mat,x,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,150),mat);m.rotation.x=-Math.PI/2;m.position.set(x,h,-55);street.add(m)};
plane(7.6,new THREE.MeshBasicMaterial({map:iceTex}),0,0);
for(const s of[-1,1])plane(30,M(0x8f93bd,{roughness:.95,envMapIntensity:.2}),s*18.8,.02);
const markGroup=new THREE.Group();for(let i=0;i<24;i++)for(const x of[-LANE/2,LANE/2]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.09,1.6).rotateX(-Math.PI/2),glow(0xd9b640));m.position.set(x,.012,8-i*4);markGroup.add(m)}
const marks=bake(markGroup);street.add(marks);
const bankProto=new THREE.Group();for(const s of[-1,1]){for(let k=0;k<2;k++)ball(bankProto,M(0xc9cbea,{roughness:.9,envMapIntensity:.2}),[s*(4.15+k*.25),0,k*2.6],[.45-k*.1,.3-k*.07,1.6]);
  for(let k=0;k<4;k++)ball(bankProto,M(k%2?0x15151d:0xf2b705),[s*3.82,.06,k*1.3],[.09,.1,.65])}
const bankBaked=bake(bankProto);const banks=[];for(let i=0;i<14;i++){const g=bankBaked.clone();g.position.z=-i*5.2;street.add(g);banks.push(g)}
const blocks=[],protoBlocks=[0,1,2,3,4,5].map(makeBlock);
for(let i=0;i<24;i++){const s=i%2?1:-1,n=Math.floor(i/2),t=protoBlocks[(n+(s>0?3:0))%6].clone();
  if(s>0){t.scale.x=-1;t.traverse(o=>{if(o.material?.map)o.scale.x=-1})}
  t.position.set(s*5.4,0,-n*6);street.add(t);blocks.push(t)}
const skyline=makeSkyline();skyline.position.z=-90;street.add(skyline);
const banner=sign('MERRY CHRISTMAS LAGOS','#a81d25','#fff1c4',7.6,.9);banner.position.set(0,6.4,-40);street.add(banner);

// ---------- lobby island ----------
const island=new THREE.Group();scene.add(island);
{const g=new THREE.Group(),snow=M(0xeef0ff,{roughness:.85,envMapIntensity:.2}),earth=M(0x8a5238,{roughness:1}),ice=M(0x55d6f0,{roughness:.15,metalness:.2});
  add(g,new THREE.CylinderGeometry(2.2,2.05,.3,28),snow,[0,-.15,0]);add(g,new THREE.CylinderGeometry(2.05,1.7,.45,28),ice,[0,-.5,0]);
  add(g,new THREE.CylinderGeometry(1.7,.25,1.2,9),earth,[0,-1.3,0]);
  for(let k=0;k<22;k++){const a=k/22*Math.PI*2;ball(g,snow,[Math.cos(a)*2.12,-.05,Math.sin(a)*2.12],[.3,.18,.3]);add(g,new THREE.ConeGeometry(.06,.25+(k%3)*.14,5),ice,[Math.cos(a)*2.1,-.4,Math.sin(a)*2.1],[1,1,1],[Math.PI,0,0])}
  island.add(bake(g));
  const house=(i,x,z,ry)=>{const h=makeBlock(i);h.scale.setScalar(.44);h.position.set(x,0,z);h.rotation.y=ry;island.add(h)};
  house(1,-1.05,-.75,-1.15);house(2,.95,-.9,-1.9);
  const bus=makeDanfo();bus.scale.setScalar(.62);bus.position.set(1.2,0,.2);bus.rotation.y=-.6;island.add(bus);
  const man=makeObstacle('snowman');man.scale.setScalar(.42);man.position.set(-1.5,0,.6);man.rotation.y=.4;island.add(man);
  [[-.75,1.2,0x2e8b57],[.85,1.35,0xc4262f]].forEach(([x,z,c])=>{const q=makeGift(c);q.scale.setScalar(.55);q.position.set(x,-.25,z);island.add(q)});
  dimEnv(island)}

// ---------- flakes, skater, sleigh ----------
const flakes=new Float32Array(450);for(let i=0;i<450;i+=3){flakes[i]=Math.random()*40-20;flakes[i+1]=Math.random()*18;flakes[i+2]=Math.random()*-50}
const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(flakes,3));
const dot=document.createElement('canvas');dot.width=dot.height=32;{const c=dot.getContext('2d'),g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,32,32)}
scene.add(new THREE.Points(fg,new THREE.PointsMaterial({map:new THREE.CanvasTexture(dot),size:.15,transparent:true,depthWrite:false})));
const player=new THREE.Group(),body=new THREE.Group(),sleigh=makeSleigh();scene.add(player);player.add(body,sleigh);
const shade=blob(.55,.6);scene.add(shade);
// two reindeer pull the sleigh, joined by red reins
const deer=[-1,1].map(s=>{const d=makeReindeer();d.root.position.set(s*.98,.4,-2.7);sleigh.add(d.root);return d});
for(const s of[-1,1]){const a=new THREE.Vector3(s*.98,1.45,-2.7),b=new THREE.Vector3(s*.6,.85,-1.15),d=b.clone().sub(a);
  const rein=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,d.length(),5),M(0xc4262f));rein.position.copy(a).add(b).multiplyScalar(.5);rein.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());sleigh.add(rein)}
const HERO=.72; // skater size next to the vehicles
const bubble=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshBasicMaterial({color:0x8fe8ff,transparent:true,opacity:.2,depthWrite:false}));bubble.position.y=1.25;player.add(bubble);
const ink=new THREE.MeshBasicMaterial({color:0x140a1e,side:THREE.BackSide});
ink.onBeforeCompile=sh=>sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.014;');
// merge each moving part into a few meshes so frames stay steady
const compact=g=>{const b=bake(g);g.clear();g.add(...b.children)};
const rigs=[0,1,2,4,3].map(i=>{const r=makeSkater(i);dimEnv(r.root);const moving=new Set([...r.legs,...r.arms,r.head]);r.root.children.filter(c=>!moving.has(c)).forEach(compact);moving.forEach(compact);
  // anime ink outline
  const meshes=[];r.root.traverse(o=>{if(o.isMesh&&!o.material.transparent)meshes.push(o)});for(const m of meshes)m.add(new THREE.Mesh(m.geometry,ink));return r});
let rig;function select(i){body.clear();rig=rigs[i];body.add(rig.root)}
const big=(g,x,y,z)=>{g.scale.set(x,y,z);const o=new THREE.Group();o.add(g);return bake(o)};
const protos={snowman:makeObstacle('snowman'),log:makeTyres(),arch:makeObstacle('arch'),danfo:big(makeDanfo(),1.22,1.35,1.5),keke:big(makeKeke(),1.15,1.22,1.25)},powerProtos=Object.fromEntries(Object.keys(POW).map(k=>{const g=makePower(k),ring=g.children.pop();const o=bake(g);o.add(ring);return[k,o]})),giftProtos=[0x2e8b57,0xc4262f,0x6a4bd8].map(makeGift);
const spray=Array.from({length:16},()=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(.05),glow(0xbfe9ff));m.visible=false;scene.add(m);return{m,v:new THREE.Vector3(),life:0}});
function burst(n,x,h,z,up){for(const p of spray){if(n<=0)break;if(p.life>0)continue;n--;p.life=.45;p.m.position.set(x+Math.random()*.4-.2,h,z);p.v.set(Math.random()*2-1,Math.random()*up,1+Math.random()*3)}}

// sliding pose: tip back about the hips and drop them close to the ice
const SLIDE=.95,TURN=1.15; // turned side-on so the legs read from behind
function slideAt(pos,k,size,y,z){const hip=.9*size;const back=hip*Math.sin(SLIDE);pos.set(-back*Math.sin(TURN)*k,y+(.46-hip*Math.cos(SLIDE)-y)*k,z-back*Math.cos(TURN)*k)}
// ---------- Ivie, the computer-controlled rival ----------
const bot=new THREE.Group(),botShade=blob(.45,.5),ivie=rigs[4];ivie.root.position.y=.17;bot.add(ivie.root);scene.add(bot,botShade);
const ai={lane:1,y:0,vy:0,duck:0,z:-1.2,score:0,stumble:0,stride:1.5};
function botReset(){Object.assign(ai,{lane:1,y:0,vy:0,duck:0,z:-1.2,score:0,stumble:0});bot.position.set(LANE,0,-1.2);bot.visible=true}
// she reads the road ahead, picks a clear lane, jumps and ducks, and sometimes slips up
function botThink(dt,move,mult){
  const blocker=i=>i.kind==='snowman'||i.kind==='danfo'||i.kind==='keke';
  const near=(l,range)=>items.filter(i=>!i.dead&&i.g.position.z<ai.z+(HALF[i.kind]||.7)&&i.g.position.z>ai.z-range&&Math.abs(i.g.position.x-l*LANE)<1);
  if(near(ai.lane,9).some(blocker)){const open=[-1,0,1].filter(l=>Math.abs(l-ai.lane)===1&&!near(l,9).some(blocker));
    const pick=open.find(l=>l!==lane)??open[0]??(ai.lane===0?(lane===-1?1:-1):0);ai.lane=pick}
  for(const i of near(ai.lane,3.2)){if(i.kind==='gift'){if(!i.botGot){i.botGot=true;ai.score+=10*mult}}
    else if(i.kind!=='power'&&!i.botSeen){i.botSeen=true;
      if(Math.random()<(data.hard?.04:.08)){ai.stumble=1.6}
      else if(i.kind==='log'&&ai.y===0)ai.vy=9.5;else if(i.kind==='arch')ai.duck=.7}}
  ai.stumble=Math.max(0,ai.stumble-dt);ai.duck=Math.max(0,ai.duck-dt);
  ai.vy-=26*dt;ai.y=Math.max(0,ai.y+ai.vy*dt);if(ai.y===0)ai.vy=0;
  if(!ai.stumble)ai.score+=move*mult;
}
function botPose(dt,now,speed){
  const menu=state==='menu';
  botShade.visible=!menu;
  if(menu)return;
  ai.z=ease(ai.z,ai.stumble?1.8:-1.2+Math.sin(now*.7)*.5,3,dt);
  const px=bot.position.x;bot.position.x=ease(px,ai.lane*LANE+(ai.lane===lane?.55:0),9,dt);bot.position.z=ai.z;bot.position.y=ai.y;
  if(state==='play'&&!paused&&ai.y===0)ai.stride+=dt*(4+speed*.16);
  const sw=ai.y?0:Math.sin(ai.stride),duck=ai.duck>0?1:0;
  ai.slide=ease(ai.slide||0,duck,16,dt);const k=ai.slide;
  ivie.root.scale.setScalar(HERO);slideAt(ivie.root.position,k,HERO,.17,0);ivie.head.rotation.set(-.65*k,-.7*k,0);
  ivie.root.rotation.set(-.13*(1-k)+SLIDE*k,TURN*k,(ai.lane*LANE-px)*-.08+sw*.05+(ai.stumble?Math.sin(now*22)*.22:0));
  ivie.legs.forEach((l,i)=>{const s=i?1:-1;l.rotation.x=ai.y?(i?-.8:.45):sw*s*.6*(1-k)+k*(i?.75:.3);l.rotation.z=s*Math.max(0,sw*s)*.25});
  ivie.arms.forEach((a,i)=>{const s=i?1:-1;a.rotation.x=-sw*s*.75*(1-k)-k*.7;a.rotation.z=s*(ai.stumble?1.8:ai.y?1.4:.22+k*.8)});
  botShade.position.set(bot.position.x,.025,ai.z);
}

// ---------- banger blast: a firework flies out and blows the barrier apart ----------
const additive=(color,opacity=1)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
const banger=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),additive(0xffd23a));banger.visible=false;scene.add(banger);
const boom=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),additive(0xffa024,0));boom.visible=false;scene.add(boom);
const chunkGeo=new THREE.BoxGeometry(.24,.24,.24),chunkMats=[0xf2b705,0xf4f6ff,0x222233,0xd8222f].map(c=>new THREE.MeshBasicMaterial({color:c}));
const chunks=Array.from({length:28},(_,i)=>{const c=new THREE.Mesh(chunkGeo,chunkMats[i%4]);c.visible=false;scene.add(c);return{m:c,v:new THREE.Vector3(),life:0}});
let shot=null,boomT=0;
function explode(x,z){boomT=.4;boom.position.set(x,1,z);audio.boom();burst(16,x,1.1,z,6);
  for(const c of chunks){c.life=.7+Math.random()*.3;c.m.position.set(x+Math.random()-.5,.4+Math.random()*1.2,z);c.v.set(Math.random()*12-6,3+Math.random()*7,-4+Math.random()*9)}}
function updateBlast(dt,move){
  if(fx.blast&&!shot){const next=items.filter(i=>!i.dead&&i.kind!=='gift'&&i.kind!=='power'&&Math.abs(i.g.position.x-player.position.x)<1.1&&i.g.position.z<-1.5&&i.g.position.z>-18).sort((a,b)=>b.g.position.z-a.g.position.z)[0];
    if(next){shot=next;banger.position.set(player.position.x,player.position.y+1.1,-.6);banger.visible=true;audio.fuse()}}
  if(shot){const p=shot.g.position;banger.position.z-=34*dt;banger.position.x=ease(banger.position.x,p.x,14,dt);burst(1,banger.position.x,banger.position.y,banger.position.z,1);
    if(banger.position.z<=p.z+.6||!items.includes(shot)){if(items.includes(shot)){shot.dead=true;bonus+=25;explode(p.x,p.z)}shot=null;banger.visible=false}}
  boomT=Math.max(0,boomT-dt);boom.visible=boomT>0;boom.position.z+=move;boom.scale.setScalar(.4+(.4-boomT)*7);boom.material.opacity=boomT*1.8;
  for(const c of chunks){c.life-=dt;c.m.visible=c.life>0;if(c.life>0){c.v.y-=18*dt;c.m.position.addScaledVector(c.v,dt);c.m.position.z+=move;c.m.rotation.x+=dt*9;c.m.rotation.y+=dt*7}}
}
// ---------- lightning dash: jagged trail, afterimages and flash steps ----------
const BOLT=14,bolts=[[-.3,.12,0x35c8ff,.2],[.3,.12,0x35c8ff,.2],[0,.85,0xffe14a,.16],[0,.85,0xffffff,.05]].map(([dx,h,color,w])=>{
  const geo=new THREE.BufferGeometry(),index=[];geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(BOLT*6),3));
  for(let i=0;i<BOLT-1;i++){const a=i*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}geo.setIndex(index);
  const mesh=new THREE.Mesh(geo,additive(color,.9));mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);return{mesh,dx,h,w}});
const trail=Array(BOLT).fill(0),jag=Array.from({length:BOLT},()=>[0,0]);
let jagT=0,ghostT=0,ghosts=[];
function ghost(x,opacity=.55){if(ghosts.length>7)return;const g=body.clone(true),mat=additive(0x49b8ff,opacity),drop=[];
  g.traverse(o=>{if(!o.isMesh)return;if(o.material===ink)drop.push(o);else o.material=mat});drop.forEach(o=>o.removeFromParent());
  g.position.add(player.position);g.position.x=x+body.position.x;scene.add(g);ghosts.push({g,mat,life:.35,full:opacity})}
function flash(to){const from=player.position.x;lane=to;vx=0;player.position.x=to*LANE;
  for(let i=0;i<3;i++)ghost(from+(to*LANE-from)*i/3,.3+i*.15);audio.zap();burst(14,player.position.x,.6,0,4)}
function updateDash(dt,move){
  const on=!!fx.dash&&state!=='menu';
  jagT-=dt;if(jagT<=0){jagT=.05;for(const j of jag){j[0]=Math.random()*.36-.18;j[1]=Math.random()*.34-.1}}
  trail.unshift(player.position.x);trail.length=BOLT;
  for(const b of bolts){b.mesh.visible=on;if(!on)continue;const at=b.mesh.geometry.attributes.position;
    for(let i=0;i<BOLT;i++){const taper=b.w*(1-i/BOLT),x=trail[i]+b.dx+(i?jag[(i+(b.h>.5?5:0))%BOLT][0]:0),y=player.position.y+b.h+(i?jag[i][1]:0),z=.55+i*.42;
      at.setXYZ(i*2,x-taper,y,z);at.setXYZ(i*2+1,x+taper,y,z)}at.needsUpdate=true}
  if(on){ghostT-=dt;if(ghostT<=0){ghostT=.11;ghost(player.position.x,.16)}if(Math.random()<dt*30)burst(1,player.position.x,.2,.3,3)}
  ghosts=ghosts.filter(o=>{o.life-=dt;o.g.position.z+=move*.35;o.mat.opacity=o.full*Math.max(0,o.life/.35);if(o.life>0)return true;scene.remove(o.g);o.mat.dispose();return false});
}
function clearPowers(){landT=0;if(typeof ring!=='undefined')ring.visible=cracks.visible=false;shot=null;boomT=0;banger.visible=boom.visible=false;chunks.forEach(c=>{c.life=0;c.m.visible=false});trail.fill(0);ghosts.forEach(o=>{scene.remove(o.g);o.mat.dispose()});ghosts=[];bolts.forEach(b=>b.mesh.visible=false)}

// ---------- super jump: leap into the sky, then slam down and clear the street ----------
const ring=new THREE.Mesh(new THREE.RingGeometry(.82,1,40),additive(0xbfe9ff,0));ring.rotation.x=-Math.PI/2;ring.visible=false;scene.add(ring);
const cracks=new THREE.Group();for(let i=0;i<11;i++){const a=i/11*Math.PI*2+Math.random()*.3;let x=0,z=0;
  for(let j=0;j<3;j++){const b=a+Math.random()*.7-.35,len=.45+Math.random()*.3,c=new THREE.Mesh(new THREE.PlaneGeometry(.1-j*.027,len),new THREE.MeshBasicMaterial({color:0xdff4ff,transparent:true,depthWrite:false}));
    c.rotation.set(-Math.PI/2,0,Math.atan2(-Math.sin(b),Math.cos(b))-Math.PI/2);c.position.set(x+Math.cos(b)*len/2,0,z+Math.sin(b)*len/2);x+=Math.cos(b)*len;z+=Math.sin(b)*len;cracks.add(c)}}
cracks.visible=false;scene.add(cracks);
const LAND=.9;let skyTime=3,landT=0;
function slam(){landT=LAND;invuln=1.8;y=0;vy=0;squash=1;audio.boom();audio.land();burst(16,player.position.x,.1,0,7);
  ring.position.set(player.position.x,.06,0);cracks.position.set(player.position.x,.04,0);
  for(const i of items)if(!i.dead&&i.kind!=='gift'&&i.kind!=='power'&&i.g.position.z>-16&&i.g.position.z<2){i.dead=true;bonus+=25;explode(i.g.position.x,i.g.position.z)}}
function updateSlam(dt,move){
  landT=Math.max(0,landT-dt);const u=1-landT/LAND;
  ring.visible=cracks.visible=landT>0;if(!landT)return;
  ring.position.z+=move;ring.scale.setScalar(.5+u*9);ring.material.opacity=1-u;
  cracks.position.z+=move;cracks.scale.setScalar(Math.min(1,.4+u*5));cracks.children.forEach(c=>c.material.opacity=Math.min(1,(1-u)*2))}
// flying pose, then one knee and a fist on the ice
function heroPose(size){
  const [L,R]=rig.arms,[a,b]=rig.legs;
  if(fx.sky){const rise=fx.sky/skyTime>.45;
    body.rotation.set(rise?-.35:.12,0,0);R.rotation.set(0,0,2.95);L.rotation.set(-.3,0,-.35);a.rotation.set(rise?-.2:.9,0,-.05);b.rotation.set(rise?-.55:-.3,0,.05);rig.head.rotation.set(rise?.25:-.2,0,0)}
  else if(landT>0&&!fx.sleigh){const k=Math.min(1,landT*4);
    body.position.y-=.3*k;body.rotation.set(-.45*k,.85*k,0);body.scale.set(size*(1+squash*.1),size*(1-squash*.18),size*(1+squash*.1));
    a.rotation.set(1.35*k,0,-.15*k);b.rotation.set(-1.1*k,0,.15*k);R.rotation.set(1*k,0,.15);L.rotation.set(-.6*k,0,-1.5*k);rig.head.rotation.set((landT>LAND*.55?-.4:.4)*k,-.5*k,0)}
}
// ---------- the "Vote Wisely" drone ----------
const drone=new THREE.Group(),rotors=[];
{const dark=new THREE.MeshBasicMaterial({color:0x1b2036}),shell=new THREE.MeshBasicMaterial({color:0xf2f4fb}),disc=new THREE.MeshBasicMaterial({color:0xbfd8ff,transparent:true,opacity:.45,depthWrite:false});
  const part=(geo,mat,x,y,z)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);drone.add(o);return o};
  part(new THREE.BoxGeometry(1,.38,.7),shell,0,0,0);part(new THREE.SphereGeometry(.16,10,8),dark,0,-.2,.3);
  for(const x of[-1,1]){part(new THREE.BoxGeometry(1.1,.08,.1),dark,x*.95,.08,0);part(new THREE.CylinderGeometry(.08,.08,.22,8),dark,x*1.5,.2,0);
    part(new THREE.CylinderGeometry(.55,.55,.02,20),disc,x*1.5,.34,0);rotors.push(part(new THREE.BoxGeometry(1.1,.03,.09),dark,x*1.5,.36,0));
    part(new THREE.CylinderGeometry(.012,.012,.55,5),dark,x*1.2,-.33,0)}
  const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,512,128);g.strokeStyle='#0b7a43';g.lineWidth=14;g.strokeRect(7,7,498,114);
  g.fillStyle='#0b7a43';g.font='800 68px "Baloo 2",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('VOTE WISELY',256,68,470);
  const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
  part(new THREE.PlaneGeometry(4.4,1.1),new THREE.MeshBasicMaterial({map:tex,fog:false}),0,-1.1,0);
  drone.lamp=part(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0xff3344}),0,.26,0)}
drone.visible=false;scene.add(drone);
let droneT=-4;
function updateDrone(dt,now){if(state==='menu')droneT=-4;else droneT+=dt;
  if(droneT>26)droneT=0;drone.visible=state!=='menu'&&droneT>=0&&droneT<9;if(!drone.visible)return;
  drone.position.set(-11+droneT/9*22,6.4+Math.sin(now*1.7)*.18,-14);drone.rotation.z=-.07;
  rotors.forEach((r,i)=>r.rotation.y+=dt*(i?-31:31));drone.lamp.visible=now%1<.5}

// ---------- the skater's own skill: charge it up, then let it loose ----------
const skills=createSkills({scene,player,body,items:()=>items,hemi,night:nightSky,storm:gradient([[0,'#05060f'],[.45,'#14183a'],[1,'#2b3566']]),ink,explode,burst,audio,addBonus:n=>bonus+=n});
let charge=0,caster=-1;
const skillOn=who=>!!fx.skill&&(who===undefined||caster===who);
function useSkill(){if(state!=='play'||paused||charge<1||fx.skill)return;caster=data.sel;charge=0;
  const t=6+(data.sel===2?2:0);POW.skill={label:SKILLS[caster],t:6};fx.skill=t;duck=0;skills.start(caster)}

// ---------- game state ----------
let state='menu',lane=0,y=0,vy=0,vx=0,duck=0,dist=0,gifts=0,bonus=0,nextRow=0,fx={},items=[],t=0,invuln=0,rows=0,streak=0,stride=0,squash=0,paused=false;
const pose={air:0,duck:0,ride:0};
const EMOTE_TIME={wave:1.8,dance:2.8,spin:1.3,cheer:1.8,throw:.95};
let emo=null;
const snowball=new THREE.Mesh(new THREE.SphereGeometry(.17,16,12),M(0xf6f8ff,{roughness:.9,emissive:0x223355}));snowball.visible=false;scene.add(snowball);
function emote(name){if(paused||state==='over'||(emo&&emo.t<EMOTE_TIME[emo.name]))return;emo={name,t:0,thrown:false};audio.emote(name)}
function updateEmote(dt,menu){
  if(snowball.visible){const prev=snowball.position.z;snowball.position.z+=(menu?9:-34)*dt;snowball.position.y-=(menu?.4:.8)*dt;
    if(!menu)for(const it of items){const p=it.g.position;if(it.kind==='snowman'&&!it.dead&&Math.abs(p.x-snowball.position.x)<1&&prev>p.z-1&&snowball.position.z<p.z+1){it.dead=true;snowball.visible=false;audio.splat();burst(24,p.x,1.2,p.z,4);bonus+=25;break}}
    if(snowball.position.z<-45||snowball.position.z>6||snowball.position.y<0)snowball.visible=false}
  if(!emo||!rig)return;
  emo.t+=dt;const n=emo.name,T=EMOTE_TIME[n],u=emo.t/T;
  if(u>=1){emo=null;return}
  const w=Math.min(1,emo.t*7,(T-emo.t)*7),beat=emo.t*9,[L,R]=rig.arms;
  const blend=(o,k,v)=>o.rotation[k]+=(v-o.rotation[k])*w;
  if(n==='wave'){blend(R,'z',1.85+Math.sin(beat*1.6)*.4);blend(R,'x',.2);rig.head.rotation.z-=.14*w}
  if(n==='cheer'){blend(L,'z',-2.6-Math.sin(beat*1.5)*.15);blend(R,'z',2.6+Math.sin(beat*1.5)*.15);body.position.y+=Math.abs(Math.sin(u*Math.PI*3))*.35*w;rig.head.rotation.x+=.18*w}
  if(n==='dance'){const s=Math.sin(beat);blend(L,'z',-1.1-s*1.1);blend(R,'z',1.1-s*1.1);blend(L,'x',.5+s*.4);blend(R,'x',.5-s*.4);body.rotation.z+=s*.17*w;body.rotation.y+=Math.sin(beat*.5)*.45*w;body.position.y+=Math.abs(Math.cos(beat))*.12*w;rig.head.rotation.z-=s*.14*w}
  if(n==='spin'){const e=u*u*(3-2*u);body.rotation.y+=e*Math.PI*4;blend(L,'z',-1.45);blend(R,'z',1.45);body.position.y+=Math.sin(u*Math.PI)*.3}
  if(n==='throw'){const x=u<.4?-2.3*(u/.4):u<.62?-2.3+(u-.4)/.22*4.3:2;blend(R,'x',x);blend(R,'z',.35);blend(L,'x',.7);body.rotation.y+=(u<.4?-.5*(u/.4):.35)*w;
    if(!emo.thrown&&u>=.55){emo.thrown=true;snowball.visible=true;snowball.position.set(player.position.x,player.position.y+1.2,player.position.z+(menu?.5:-.6))}}
}
const score=()=>Math.floor(dist+bonus);
function make(kind,x,z,type){const g=kind==='gift'?giftProtos[Math.random()*3|0].clone():kind==='power'?powerProtos[type].clone():protos[kind].clone();
  g.position.set(x,0,z);if(kind!=='gift'&&kind!=='power'&&kind!=='arch')g.add(blob(1.1,kind==='danfo'?2.1:kind==='keke'?1.5:.8));scene.add(g);items.push({g,kind,type})}
function spawnRow(z){const lanes=[-1,0,1].sort(()=>Math.random()-.5),kinds=['snowman','danfo','keke','log','arch','log','arch'];
  const n=Math.random()<(data.hard?.65:.35)?2:1;
  for(let i=0;i<n;i++)make(kinds[Math.random()*kinds.length|0],lanes[i]*LANE,z);
  const free=lanes[2]*LANE;
  if(++rows%7===3){const keys=Object.keys(POW).filter(k=>k!=='skill');make('power',free,z,['sleigh','dash','sky','blast'][(rows-3)/7]||keys[Math.random()*keys.length|0])}
  else for(let i=0;i<3;i++)make('gift',free,z+i*1.6-1.6)}
function clear(){charge=0;skills.clear();clearPowers();botReset();emo=null;snowball.visible=false;items.forEach(i=>scene.remove(i.g));items=[];lane=0;y=vy=vx=duck=dist=gifts=bonus=t=invuln=rows=streak=squash=0;fx={};paused=false;player.position.set(0,0,0)}
function start(){clear();for(let i=0;i<5;i++)spawnRow(-28-i*14);nextRow=14;audio.sleigh(false);audio.startMusic();state='play';setScene(false);snap=true}
function end(){state='over';audio.stopMusic();audio.sleigh(false);audio.crash();ui.over(score(),gifts,Math.floor(ai.score),t)}
function home(){audio.stopMusic();audio.sleigh(false);clear();state='menu';setScene(true)}
function power(k){const extra=data.sel===2?2:0;if(k==='sky'){skyTime=POW.sky.t+extra;if(fx.sleigh){delete fx.sleigh;audio.sleigh(false)}duck=0;audio.leap()}fx[k]=k==='shield'?Infinity:POW[k].t+extra;audio.power(k);if(k==='sleigh'){audio.sleigh(true);ui.sleighRide()}}
let snap=true;
function setScene(menu){street.visible=!menu;island.visible=menu;scene.background=menu?(data.hard?hardSky:easySky):nightSky;fog.near=menu?100:30;fog.far=menu?200:90;
  hemi.intensity=menu?1.15:.5;hemi.groundColor.set(menu?0x9aa8d8:0x3a2048)}

const ui=initUI({skill:useSkill,click:()=>audio.click(),emote,select:i=>{select(i)},mode:()=>setScene(true),start,home,
  volume:(k,v)=>{audio.init();audio.volume(k,v)},
  sound:on=>{audio.init();if(audio.isMuted()===on)audio.toggle()},
  pause:p=>{paused=p;if(p)audio.stopMusic();else audio.startMusic()}});
if(!data.sound)audio.toggle();
for(const k of['music','sfx'])audio.volume(k,data[k]/100);

// head shots for the avatar and skater list
{const shot=new THREE.Scene();shot.background=new THREE.Color(0x3b62b8);shot.add(new THREE.HemisphereLight(0xffffff,0x445,1.2));const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(2,3,-4);shot.add(key);
  const cam=new THREE.PerspectiveCamera(30,1,.1,20);cam.position.set(0,2.1,-2.9);cam.lookAt(0,1.98,0);
  renderer.setPixelRatio(1);renderer.setSize(128,128,false);
  ui.setAvatars(rigs.slice(0,4).map(r=>{shot.add(r.root);renderer.render(shot,cam);const url=renderer.domElement.toDataURL();shot.remove(r.root);return url}));
  resize()}
select(data.sel);setScene(true);

rigs.forEach(r=>r.root.rotation.order='YXZ');body.rotation.order='YXZ';
// ---------- input ----------
addEventListener('keydown',e=>{if(e.key==='e'||e.key==='E')useSkill();const n=['wave','dance','spin','cheer','throw'][+e.key-1];if(n)emote(n)});
function input(a){if(state!=='play'||paused)return;
  if((a==='left'&&lane>-1)||(a==='right'&&lane<1)){const to=lane+(a==='left'?-1:1);if(fx.dash)flash(to);else{lane=to;audio.move();burst(8,player.position.x,.05,.2,1.5)}}
  if(a==='up'&&y===0&&!fx.sleigh&&!fx.sky&&!landT){vy=9.5;duck=0;audio.jump()}
  if(a==='down'&&!fx.sleigh&&!fx.sky&&!landT){duck=.75;if(y>0)vy=-12;audio.duck()}}
addEventListener('keydown',e=>{const a={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down',' ':'up'}[e.key];if(a&&state==='play'){e.preventDefault();input(a)}});
let down=null;
renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down[0],dy=e.clientY-down[1];if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;input(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));down=null});
addEventListener('pointerup',()=>down=null);addEventListener('pointercancel',()=>down=null);
document.addEventListener('visibilitychange',()=>{if(state==='play'&&document.hidden&&!paused)document.getElementById('pause').click()});

// ---------- loop ----------
const camAt=new THREE.Vector3(),camLook=new THREE.Vector3(),want=new THREE.Vector3(),look=new THREE.Vector3();
function update(dt,now){
  const playing=state==='play',menu=state==='menu';
  let speed=0;
  if(playing){t+=dt;speed=Math.min((data.hard?16:11)+t*(data.hard?.3:.2),data.hard?32:25);if(fx.star)speed*=1.4;if(fx.dash)speed*=1.6}
  const move=speed*dt;
  if(playing){
    const mult=(fx.star?2:1)*(data.hard?1.5:1);
    dist+=move*mult;invuln-=dt;
    for(const k in fx){fx[k]-=dt;if(fx[k]<=0){delete fx[k];if(k==='sleigh'||k==='star'||k==='dash')invuln=1.4;if(k==='sleigh')audio.sleigh(false);if(k==='sky')slam();if(k==='skill'){skills.stop();invuln=1.6}audio.powerEnd()}}
    if(!fx.skill)charge=Math.min(1,charge+dt*(data.sel===3?.055:.045));ui.skill(fx.skill?fx.skill/(data.sel===2?8:6):charge,charge>=1,!!fx.skill,SKILLS[data.sel]);
    nextRow-=move;if(nextRow<=0){spawnRow(-80);nextRow=14}
    // smooth critically damped lane change (stable at any frame rate)
    {const time=data.sel===1?.07:.1,w=2/time,k=w*dt,e=1/(1+k+.48*k*k+.235*k*k*k),d=player.position.x-lane*LANE,q=(vx+w*d)*dt;vx=(vx-w*q)*e;player.position.x=lane*LANE+(d+q)*e}
    if(fx.sky){y=5.2*Math.pow(Math.max(0,Math.sin(Math.PI*(1-fx.sky/skyTime))),.6);vy=0}
    else if(fx.sleigh){y=ease(y,1.25,4,dt);vy=0}
    else if(skillOn(1)){y=ease(y,2.1,4,dt);vy=0}
    else if(skillOn(2)){y=ease(y,.55,5,dt);vy=0}
    else{const air=y>0;vy-=26*dt;y=Math.max(0,y+vy*dt);if(y===0){vy=0;if(air){squash=1;audio.land();burst(16,player.position.x,.05,0,3)}}}
    duck=Math.max(0,duck-dt);
    for(const it of items){const p=it.g.position;p.z+=move;
      if(it.kind==='gift'||it.kind==='power'){it.g.rotation.y+=dt*2;it.g.position.y=it.pulled?p.y:Math.sin(now*4+p.z*.3)*.08;
        if((fx.sleigh||fx.magnet||skillOn(0)||skillOn(1))&&it.kind==='gift'&&p.z>-14){it.pulled=true;p.x=ease(p.x,player.position.x,10,dt);p.y=ease(p.y,y*.8,10,dt)}
        if(Math.abs(p.z)<1&&Math.abs(p.x-player.position.x)<1&&(fx.sleigh||fx.skill||y<1.7)){it.dead=true;
          if(it.kind==='gift'){gifts++;audio.gift(streak++);burst(6,p.x,1,0,3);bonus+=(data.sel===0?11:10)*mult*(skillOn(1)?2:1);charge=Math.min(1,charge+(data.sel===3?.04:.032))}else power(it.type)}}
      else if(!it.hit&&Math.abs(p.z)<(HALF[it.kind]||.7)&&Math.abs(p.x-player.position.x)<1.1){
        const ok=(it.kind==='log'&&y>.7)||(it.kind==='arch'&&duck>0&&y<.3);
        if(!ok&&!fx.skill&&!fx.sleigh&&!fx.sky&&!fx.star&&!fx.dash&&invuln<=0){it.hit=true;if(it.kind==='danfo'||it.kind==='keke')audio.horn();if(fx.shield){delete fx.shield;audio.shield();invuln=1;it.dead=true}else{end();break}}}}
    if(fx.dash){const solid=i=>!i.dead&&i.kind!=='gift'&&i.kind!=='power',at=(i,l)=>Math.abs(i.g.position.x-l*LANE)<1;
      if(items.some(i=>solid(i)&&at(i,lane)&&i.g.position.z>-6&&i.g.position.z<-2&&i.kind!=='log'&&i.kind!=='arch')){
        const open=[lane-1,lane+1].find(l=>Math.abs(l)<2&&!items.some(i=>solid(i)&&at(i,l)&&i.g.position.z>-10&&i.g.position.z<2));
        if(open!==undefined)flash(open)}}
    if(state==='play')botThink(dt,move,data.hard?1.5:1);
    items=items.filter(i=>{if(i.dead||i.g.position.z>9){scene.remove(i.g);return false}return true});
    const timed=Object.keys(fx).filter(k=>fx[k]!==Infinity);
    ui.hud(score(),gifts,Object.keys(fx).map(k=>POW[k].label).join(' · '),timed.length?fx[timed[0]]/(POW[timed[0]].t+(data.sel===2?2:0)):null,Math.floor(ai.score));
    iceTex.offset.y=(iceTex.offset.y+move/15)%1;
    marks.position.z=(marks.position.z+move)%4;
    for(const b of banks){b.position.z+=move;if(b.position.z>12)b.position.z-=114.4}
    for(const b of blocks){b.position.z+=move;if(b.position.z>14)b.position.z-=96}
    banner.position.z+=move;if(banner.position.z>2)banner.position.z-=120;
  }
  if(!paused){updateBlast(dt,move);updateDash(dt,move);updateSlam(dt,move);skills.update(dt,move);updateDrone(dt,now)}
  const frozen=state==='over';
  for(let i=1;i<450;i+=3){flakes[i]-=dt*1.4;if(flakes[i]<0)flakes[i]=18}fg.attributes.position.needsUpdate=true;
  for(const p of spray){p.life-=dt;p.m.visible=p.life>0;if(p.life>0){p.v.y-=9*dt;p.m.position.addScaledVector(p.v,dt);p.m.scale.setScalar(p.life*2.4)}}

  // ---------- pose: every value eases, so nothing pops ----------
  const riding=!!fx.sleigh;
  pose.air=ease(pose.air,y>0&&!riding?1:0,14,dt);pose.duck=ease(pose.duck,duck>0&&!riding?1:0,16,dt);pose.ride=ease(pose.ride,riding?1:0,7,dt);squash=ease(squash,0,9,dt);
  const ground=Math.max(0,1-pose.air-pose.ride);
  if(playing&&!paused&&y===0&&!riding){const prev=stride;stride+=dt*(4+speed*.16);if(Math.floor(prev/Math.PI)!==Math.floor(stride/Math.PI)){audio.stride();burst(3,player.position.x,.05,.3,1)}}
  if(playing&&!paused&&pose.duck>.6&&y===0&&Math.random()<dt*18)burst(1,player.position.x,.05,-.3,1);
  audio.skate(speed,playing&&y===0&&!riding,dt);
  const sw=menu?Math.sin(now*1.8)*.08:Math.sin(stride)*ground*(1-pose.duck*.8);
  rig.legs.forEach((l,i)=>{const s=i?1:-1;l.rotation.x=menu?0:sw*s*.6+pose.air*(i?-.8:.45)+pose.duck*(i?.75:.3);l.rotation.z=menu?0:s*(Math.max(0,sw*s)*.25+pose.duck*.12)});
  rig.arms.forEach((a,i)=>{const s=i?1:-1;a.rotation.x=menu?0:-sw*s*.75-pose.duck*.7-pose.ride*.6;a.rotation.z=s*(menu?.08+Math.sin(now*2)*.05:.22+pose.air*1.3+pose.duck*.8)});
  rig.head.rotation.set(menu?Math.sin(now*1.3)*.04:.08-pose.duck*.7,menu?Math.sin(now*.8)*.16:-vx*.02-pose.duck*.7,menu?Math.sin(now*1.1)*.05:0);
  sleigh.visible=pose.ride>.02;sleigh.scale.setScalar(.92*Math.min(1,pose.ride*1.15));
  shade.visible=!menu;shade.position.set(player.position.x,.025,0);shade.scale.set((.45+pose.ride*.35)*(1-Math.min(.5,y*.15)),1,(.5+pose.ride*.8)*(1-Math.min(.5,y*.15)));
  if(sleigh.visible)deer.forEach((d,n)=>{const g=now*13+n*.9;d.root.position.y=.4+Math.abs(Math.sin(g))*.1;d.root.rotation.x=Math.sin(g)*.06;d.legs.forEach((l,i)=>l.rotation.x=Math.sin(g+(i<2?0:2.4)+(i%2)*.5)*.7)});
  bubble.visible=!!fx.shield;bubble.scale.setScalar(1.4+Math.sin(now*4)*.04);
  if(menu){
    const float=Math.sin(now*1.2)*.07;island.position.y=float;island.rotation.y=Math.sin(now*.35)*.16;
    player.position.set(Math.sin(island.rotation.y)*1.25,float,Math.cos(island.rotation.y)*1.25);
    body.position.set(0,.14,0);body.scale.setScalar(.6);body.rotation.set(0,Math.PI+Math.sin(now*.6)*.3,0);
  }else{
    player.position.y=y;player.position.z=0;
    const bob=Math.abs(Math.cos(stride))*.05*ground,size=HERO*(1-pose.ride*.3);
    slideAt(body.position,pose.duck,size,.17-bob+pose.ride*.12,pose.ride*.2);
    body.scale.set(size*(1+squash*.08),size*(1-squash*.14*(1-pose.duck)),size*(1+squash*.08));
    body.rotation.set(-.13*ground*(1-pose.duck)+SLIDE*pose.duck,vx*-.035*(1-pose.duck)+sw*.08+TURN*pose.duck,vx*-.028+sw*.03);
    sleigh.rotation.z=vx*-.02;sleigh.position.y=Math.sin(now*5)*.05;
    heroPose(size);
    if(skillOn(1)||skillOn(2)){const[L,R]=rig.arms,open=caster===2?1.9:1.45;L.rotation.set(0,0,-open);R.rotation.set(0,0,open);rig.legs.forEach((l,i)=>l.rotation.set(i?-.25:.15,0,0))}
  }
  botPose(dt,now,speed);
  if(menu){ // Ivie stands beside you on the island
    const a=island.rotation.y;bot.position.set(Math.sin(a)*1.25-Math.cos(a)*.95,island.position.y,Math.cos(a)*1.25+Math.sin(a)*.95);
    ivie.root.scale.setScalar(.6);ivie.root.position.y=.14;ivie.root.rotation.set(0,Math.PI+.25,0);ivie.legs.forEach(l=>l.rotation.set(0,0,0));ivie.arms.forEach((a,i)=>a.rotation.set(0,0,(i?1:-1)*(.1+Math.sin(now*2+1)*.05)))
  }
  updateEmote(dt,menu);
  // ---------- camera ----------
  if(menu){const narrow=Math.max(1,.5/camera.aspect);want.set(0,3.6,12.4*narrow);look.set(0,.1,0);sun.position.set(3,7,8)}
  else{const tall=camera.aspect<.8;want.set(player.position.x*.55,(tall?4.9:4.1)+y*.2+pose.ride*1.3,(tall?7.6:6.4)+pose.ride*2.4);look.set(player.position.x*.35,.7+y*.25,-8);sun.position.set(3,8,-5)}
  const fov=menu?44:camera.aspect<.8?62:54;
  if(snap){camAt.copy(want);camLook.copy(look);camera.fov=fov;snap=false}
  else if(!frozen){camAt.lerp(want,1-Math.exp(-7*dt));camLook.lerp(look,1-Math.exp(-9*dt));camera.fov=ease(camera.fov,fov+(fx.dash?10:fx.star?7:0),5,dt)}
  camera.position.copy(camAt);if(landT>LAND-.35&&!paused){const s=(landT-(LAND-.35))*.7;camera.position.x+=(Math.random()-.5)*s;camera.position.y+=(Math.random()-.5)*s}camera.lookAt(camLook);camera.updateProjectionMatrix();
}
let last=performance.now(),slow=0;
renderer.setAnimationLoop(now=>{const raw=(now-last)/1000,dt=Math.min(raw,.05);last=now;
  // drop resolution once or twice if the device cannot keep up
  if(state==='play'&&!paused){slow=raw>.025&&raw<.5?slow+1:Math.max(0,slow-1);if(slow>30&&dpr>.75){dpr=Math.max(.75,dpr-.25);resize();slow=0}}
  if(!paused)update(dt,now/1000);renderer.render(scene,camera)});
window.skateDebug={slide:()=>{duck=30;ai.duck=30},bot:()=>({score:Math.floor(ai.score),lane:ai.lane}),power:k=>power(k),safe:()=>invuln=999,emote,charge:()=>charge=1,cast:useSkill,snowTest:()=>{make('snowman',lane*LANE,-14);const it=items[items.length-1];return()=>it.dead===true}};

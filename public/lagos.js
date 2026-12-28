// Snowy Lagos street: houses, shops, stalls, palms, danfos, kekes and a bridge skyline.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {M,glow,add,ball,box,bake} from './chars.js';
const cylG=new Map();
const cyl=(g,mat,p,rt,rb,h,r)=>{const k=[rt,rb,h]+'';if(!cylG.has(k))cylG.set(k,new THREE.CylinderGeometry(rt,rb,h,10));return add(g,cylG.get(k),mat,p,[1,1,1],r)};
const bulb=new THREE.OctahedronGeometry(1,0);
const snow=()=>M(0xc9cbea,{roughness:.9,envMapIntensity:.2});
const black=()=>M(0x15151d,{roughness:.5});
const yellow=()=>M(0xf2b705,{roughness:.32,metalness:.15});
const lights=[0xffd23a,0xff4f7a,0x4fd8ff,0x7dff6a];
const string=(g,a,b,n,sag=.15)=>{for(let i=0;i<=n;i++){const u=i/n;add(g,bulb,glow(lights[i%4]),[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*sag,a[2]+(b[2]-a[2])*u],[.055,.055,.055])}};

export function sign(text,bg,fg,w,h){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const x=c.getContext('2d');
  x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.strokeStyle=fg;x.lineWidth=10;x.strokeRect(10,10,c.width-20,c.height-20);
  x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let size=c.height*.55;do{x.font=`900 ${size}px system-ui,sans-serif`;size-=4}while(x.measureText(text).width>c.width-50);x.fillText(text,c.width/2,c.height/2);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,color:0xdddddd}))}

export function makeDanfo(){const g=new THREE.Group(),y=yellow(),glass=M(0x263b5c,{roughness:.08,metalness:.7});
  box(g,y,[0,.82,0],[1.68,.95,2.5],.22);box(g,y,[0,1.55,.05],[1.6,.7,2.3],.26);
  for(const s of[-1,1]){for(const h of[.66,.86])box(g,black(),[s*.845,h,0],[.015,.09,2.4],.005);
    for(let k=0;k<3;k++)box(g,glass,[s*.805,1.55,-.7+k*.7],[.03,.42,.58],.01);
    for(const z of[-.8,.8]){cyl(g,black(),[s*.78,.33,z],.33,.33,.24,[0,0,Math.PI/2]);cyl(g,M(0xaab0c0,{metalness:.9,roughness:.3}),[s*.91,.33,z],.13,.13,.03,[0,0,Math.PI/2])}
    box(g,glow(0xfff1c4,1.6),[s*.55,.72,1.26],[.27,.17,.04],.015);box(g,glow(0xff3a3a,1.4),[s*.6,.72,-1.26],[.2,.17,.04],.015)}
  for(const z of[-1.11,1.21]){box(g,glass,[0,1.55,z],[1.3,.45,.03],.01);box(g,black(),[0,.45,z*1.07],[1.6,.17,.14],.05)}
  box(g,snow(),[0,1.93,.05],[1.45,.14,2.1],.07);for(let k=0;k<5;k++)ball(g,snow(),[(k%2-.5)*.6,1.98,-.8+k*.4],[.45,.13,.35]);
  box(g,black(),[0,2.07,.2],[1.2,.06,1],.02);box(g,M(0xc4262f),[-.2,2.25,.2],[.55,.32,.6],.06);box(g,M(0x2e8b57),[.35,2.22,0],[.4,.26,.4],.05);
  string(g,[-.8,1.9,1.2],[.8,1.9,1.2],9,.1);string(g,[-.8,1.9,-1.1],[.8,1.9,-1.1],9,.1);return bake(g)}

export function makeKeke(){const g=new THREE.Group(),y=yellow(),glass=M(0x263b5c,{roughness:.08,metalness:.7});
  box(g,y,[0,.66,.1],[1.35,.6,1.55],.2);box(g,y,[0,.62,-.82],[.6,.55,.5],.22);
  for(const s of[-1,1]){cyl(g,black(),[s*.66,.31,.5],.31,.31,.2,[0,0,Math.PI/2]);for(const z of[-.55,.75])cyl(g,black(),[s*.62,1.35,z],.035,.035,.9);box(g,glow(0xff3a3a,1.4),[s*.5,.72,.89],[.16,.14,.04],.01)}
  cyl(g,black(),[0,.28,-.92],.28,.28,.18,[0,0,Math.PI/2]);box(g,glow(0xfff1c4,1.6),[0,.72,-1.09],[.2,.13,.03],.01);
  box(g,glass,[0,1.3,-.57],[1.1,.55,.04],.01);box(g,M(0x1d6b3a),[0,.92,.86],[1.3,.5,.08],.04);box(g,black(),[0,1.82,.1],[1.48,.14,1.65],.07);
  box(g,snow(),[0,1.93,.1],[1.35,.13,1.5],.06);string(g,[-.7,1.76,.93],[.7,1.76,.93],8,.08);return bake(g)}

export function makeTyres(){const g=new THREE.Group(),rubber=M(0x191920,{roughness:.85});
  const tg=new THREE.TorusGeometry(.24,.11,6,14);
  for(let k=0;k<3;k++){const x=-.62+k*.62;add(g,tg,rubber,[x,.34,0]);add(g,tg,M(0xf4f4ff),[x,.34,0],[.62,.62,1.05]);ball(g,snow(),[x,.69,0],[.25,.09,.14])}
  return bake(g)}

function palm(g,x,z){const bark=M(0x7a5232,{roughness:1}),leaf=M(0x1d7a4a,{roughness:.9});
  for(let k=0;k<8;k++){cyl(g,bark,[x+Math.sin(k*.22)*.18,.22+k*.4,z],.11-k*.004,.14-k*.004,.42);ball(g,glow(lights[k%4],2),[x+Math.sin(k*.22)*.18+.14,.3+k*.4,z+.06],.04)}
  const tx=x+.18,ty=3.45;
  for(let k=0;k<7;k++){const a=k/7*Math.PI*2;for(let j=1;j<=5;j++){const r=j*.24,h=ty+Math.sin(j/5*Math.PI)*.28-j*j*.025;
    ball(g,leaf,[tx+Math.cos(a)*r,h,z+Math.sin(a)*r],[.19,.04,.1],[0,-a,0]);if(j<4)ball(g,snow(),[tx+Math.cos(a)*r,h+.05,z+Math.sin(a)*r],[.12,.035,.07],[0,-a,0])}}
  for(let k=0;k<3;k++)ball(g,M(0x8a6a2a),[tx+Math.cos(k*2)*.14,ty-.14,z+Math.sin(k*2)*.14],.12)}

const WALLS=[0xd9895b,0x4f9d9a,0xe3c16f,0xb8607a,0x6f86c9,0xc9b8a0];
const SHOPS=[['MAMA T BUKKA','#1d6b3a','#fff4d0'],['SUYA SPOT','#a81d25','#ffe27a'],['PROVISIONS','#14418c','#ffffff'],['CHRISTMAS SALE','#d9a400','#2a0a0a'],['BARBING SALON','#3b1d6b','#8ff3ff'],['PHONE REPAIRS','#0d0d14','#d7f36b']];
// One 6 m street block. Built facing +x (toward the road on the left side).
export function makeBlock(i){const g=new THREE.Group(),wall=M(WALLS[i],{roughness:.9,envMapIntensity:.25}),trim=M(0xf0e6d6,{roughness:.8,envMapIntensity:.2});
  const h=2.9+(i%3)*1.15,floors=Math.round(h/1.15);
  box(g,wall,[-1.6,h/2,0],[2.6,h,5.3],.08);box(g,trim,[-1.6,h,0],[2.85,.14,5.55],.04);box(g,snow(),[-1.6,h+.17,0],[2.75,.24,5.4],.11);
  for(let f=1;f<floors;f++){const y=.6+f*1.1;box(g,trim,[-.2,y-.46,0],[.4,.09,5.3],.02);box(g,snow(),[-.14,y-.38,0],[.32,.08,5.25],.035);
    for(let k=0;k<4;k++){const z=-1.95+k*1.3;box(g,trim,[-.29,y,z],[.06,.66,.76],.02);box(g,(i+f+k)%3?glow(0xffc56b,.85):M(0x1c2444,{roughness:.1,metalness:.6}),[-.25,y,z],[.03,.54,.64],.01);box(g,black(),[-.22,y,z],[.02,.54,.025],.005)}
    for(let k=0;k<9;k++)box(g,black(),[0,y-.25,-2.5+k*.625],[.03,.35,.03],.008);box(g,black(),[0,y-.07,0],[.05,.04,5.2],.008);string(g,[.03,y-.05,-2.6],[.03,y-.05,2.6],9,.12)}
  for(const z of[-1.5,.3]){box(g,glow(0xffb45a,.7),[-.29,.55,z],[.04,1,1.15],.01);for(let s=0;s<3;s++){box(g,M(0x5a3a22),[-.24,.25+s*.32,z],[.08,.04,1.1],.01);for(let k=0;k<4;k++)box(g,M([0xc4262f,0x2e8b57,0xf2b705,0x2454d8][(k+s)%4]),[-.22,.35+s*.32,z-.42+k*.28],[.07,.18,.2],.015)}}
  box(g,M(0x4a2a1c),[-.29,.6,1.75],[.05,1.2,.7],.02);
  const aw=M([0xc4262f,0x1d6b3a,0x2454d8][i%3]);for(let k=0;k<12;k++)box(g,k%2?aw:trim,[.02,1.2,-2.42+k*.44],[.62,.06,.44],.015,[0,0,-.3]);
  // water tank and satellite dish on the roof
  cyl(g,M(i%2?0x111118:0x2454d8,{roughness:.4}),[-1.9,h+.85,(i%2?1.4:-1.4)],.48,.52,1);ball(g,snow(),[-1.9,h+1.36,(i%2?1.4:-1.4)],[.48,.17,.48]);ball(g,trim,[-.8,h+.55,(i%2?-1.8:1.8)],[.08,.34,.34]);
  if(i%3===0){ // roadside stall with umbrella
    cyl(g,black(),[.95,.9,1.4],.03,.03,1.8);for(let k=0;k<8;k++){add(g,new THREE.ConeGeometry(.95,.42,3,1,false,k*Math.PI/4,Math.PI/4),M(k%2?0xc4262f:0xf2b705),[.95,1.9,1.4])}ball(g,snow(),[.95,2.1,1.4],[.35,.12,.35]);
    box(g,M(0x7a5232),[.95,.45,1.4],[.6,.08,1.2],.02);for(let k=0;k<12;k++)ball(g,M(k%3?0xf77f1a:0x3f9a32),[.8+(k%2)*.24,.57,1+(k%6)*.15],.085)}
  else if(i%3===1)palm(g,.7,-1.7);
  else{ // street lamp with lights
    cyl(g,black(),[.75,1.6,-2],.05,.08,3.2);box(g,black(),[1.0,3.18,-2],[.55,.06,.08],.02);ball(g,glow(0xffd9a0,3),[1.25,3.08,-2],[.16,.09,.13]);string(g,[.75,3,-2],[0,2.6,1],10,.3)}
  const out=bake(g);const[t,bg,fg]=SHOPS[i];const s=sign(t,bg,fg,2.9,.46);s.position.set(.04,1.55,-.3);s.rotation.y=Math.PI/2;out.add(s);return out}

export function makeSkyline(){const g=new THREE.Group(),dark=new THREE.MeshBasicMaterial({color:0x2a1548,fog:false}),lit=new THREE.MeshBasicMaterial({color:0xffc877,fog:false}),cable=new THREE.LineBasicMaterial({color:0xe8d9ff,fog:false,transparent:true,opacity:.6});
  const bx=(m,x,y,z,w,h,d)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o};
  for(let k=0;k<34;k++){const x=-60+k*3.6+(k%3),h=4+((k*37)%11);if(Math.abs(x)<9)continue;bx(dark,x,h/2,0,2.6,h,1);for(let j=0;j<h*1.6;j++)if((j*7+k*3)%4<2)bx(lit,x-.8+(j%3)*.8,1+j*.55,.6,.3,.22,.05)}
  // cable-stayed bridge
  bx(dark,0,2.2,1,44,.7,1);const p=bx(dark,3,8,1,.8,15,.8);p.rotation.z=-.07;
  const pts=[];for(let k=1;k<=10;k++)for(const s of[-1,1])pts.push(new THREE.Vector3(3.5,15-k*.45,1.5),new THREE.Vector3(3+s*k*1.7,2.6,1.5));
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),cable));
  for(let k=0;k<30;k++)bx(lit,-21+k*1.45,2.65,1.6,.16,.16,.05);
  g.updateMatrixWorld(true);const out=new THREE.Group();for(const m of[dark,lit]){const list=g.children.filter(c=>c.isMesh&&c.material===m).map(c=>c.geometry.clone().applyMatrix4(c.matrix));out.add(new THREE.Mesh(mergeGeometries(list),m))}
  out.add(g.children.find(c=>c.isLineSegments));return out}

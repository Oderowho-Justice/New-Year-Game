// One special skill per skater: Clown Show, Angel Grace, Thunder God, Cyber Attack.
import * as THREE from 'three';

export const SKILLS=['Clown Show','Angel Grace','Thunder God','Cyber Attack'];

export function createSkills({scene,player,body,items,hemi,night,storm,ink,explode,burst,audio,addBonus}){
  const additive=(color,opacity=1)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
  const flat=color=>new THREE.MeshBasicMaterial({color});
  const mesh=(parent,geo,mat,p=[0,0,0],r=[0,0,0])=>{const m=new THREE.Mesh(geo,mat);m.position.set(...p);m.rotation.set(...r);parent.add(m);return m};
  const solid=i=>!i.dead&&i.kind!=='gift'&&i.kind!=='power';
  const ahead=range=>items().filter(i=>solid(i)&&i.g.position.z<-1&&i.g.position.z>-range).sort((a,b)=>b.g.position.z-a.g.position.z);
  const rainbow=[0xff3b4e,0xffc21f,0x34d058,0x2fa8ff,0xb05cff,0xff6fae].map(flat);
  const sphere=new THREE.SphereGeometry(1,12,9),cube=new THREE.BoxGeometry(1,1,1);

  // a jagged ribbon between two points, redrawn each time
  function zig(color,width,n=9){const geo=new THREE.BufferGeometry(),index=[];geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*6),3));
    for(let i=0;i<n-1;i++){const a=i*2;index.push(a,a+1,a+2,a+1,a+3,a+2)}geo.setIndex(index);
    const m=mesh(scene,geo,additive(color));m.frustumCulled=false;m.visible=false;
    m.draw=(a,b,jitter)=>{const at=geo.attributes.position;for(let i=0;i<n;i++){const u=i/(n-1),end=i&&i<n-1,w=width*(1-u*.6);
      const x=a.x+(b.x-a.x)*u+(end?(Math.random()-.5)*jitter:0),y=a.y+(b.y-a.y)*u,z=a.z+(b.z-a.z)*u+(end?(Math.random()-.5)*jitter:0);at.setXYZ(i*2,x-w,y,z);at.setXYZ(i*2+1,x+w,y,z)}at.needsUpdate=true};
    return m}

  // ---------- Thunder God ----------
  const aura=new THREE.Group(),flames=[];
  for(let i=0;i<14;i++){const a=i/14*Math.PI*2,f=mesh(aura,new THREE.ConeGeometry(.17,1.7,6,1,true),additive(i%2?0x35c8ff:0xffe14a,.24),[Math.cos(a)*.62,.9,Math.sin(a)*.5],[Math.sin(a)*.22,0,-Math.cos(a)*.22]);flames.push(f)}
  const halo1=mesh(aura,new THREE.TorusGeometry(1,.04,6,36),additive(0x8fe8ff,.9),[0,.08,0],[Math.PI/2,0,0]);
  const arcs=Array.from({length:4},()=>zig(0xdff6ff,.035,7)),strikes=Array.from({length:3},()=>({core:zig(0xffffff,.11,12),glow:zig(0x5fb8ff,.42,12),life:0,a:new THREE.Vector3(),b:new THREE.Vector3()}));
  const clouds=new THREE.Group(),dark=new THREE.MeshBasicMaterial({color:0x252a48,fog:false});
  for(let i=0;i<22;i++){const c=mesh(clouds,sphere,dark,[(i%11-5)*2.1+Math.random(),9.3+Math.random()*1.2,-24-(i>10?7:0)-Math.random()*3]);c.scale.set(2.3,.9,1.6)}
  function strike(x,z){const s=strikes.sort((a,b)=>a.life-b.life)[0];s.life=.28;s.a.set(x+Math.random()*3-1.5,11,z-2);s.b.set(x,.2,z)}

  // ---------- Clown Show ----------
  const balls=new THREE.Group();for(let i=0;i<6;i++){const b=mesh(balls,sphere,rainbow[i]);b.scale.setScalar(.17)}
  const confetti=Array.from({length:70},(_,i)=>{const m=mesh(scene,new THREE.PlaneGeometry(.14,.09),new THREE.MeshBasicMaterial({color:rainbow[i%6].color,side:THREE.DoubleSide}));m.visible=false;return m});
  const balloons=[];
  function balloon(x,y,z){const g=new THREE.Group();for(let i=0;i<5;i++){const at=[Math.random()-.5,Math.random()*.9,Math.random()-.5],b=mesh(g,sphere,rainbow[(i+balloons.length)%6],at);b.scale.set(.3,.38,.3);mesh(g,cube,rainbow[0],[at[0],at[1]-.7,at[2]]).scale.set(.012,.7,.012)}
    g.position.set(x,y,z);scene.add(g);balloons.push({g,life:2.2,vx:Math.random()-.5})}

  // ---------- Angel Grace ----------
  const angel=new THREE.Group(),wings=[];
  for(const s of[-1,1]){const w=new THREE.Group();w.position.set(s*.16,1.02,.22);for(let i=0;i<6;i++){const f=mesh(w,sphere,additive(i%2?0xffe9a0:0xffffff,.75),[s*(.3+i*.13),.28-i*.07-i*i*.012,0],[0,0,s*(.55-i*.2)]);f.scale.set(.34,.085,.035)}angel.add(w);wings.push(w)}
  const ringHalo=mesh(angel,new THREE.TorusGeometry(.28,.035,6,28),flat(0xffe27a),[0,1.95,0],[Math.PI/2,0,0]);
  const beam=mesh(angel,new THREE.CylinderGeometry(.55,.95,7,18,1,true),additive(0xffe9a0,.14),[0,3,0]);

  // ---------- Cyber Attack ----------
  const bits=Array.from({length:60},(_,i)=>{const m=mesh(scene,cube,flat([0xd7f36b,0x39ff8a,0x2fe6ff,0xff2e88][i%4]));m.visible=false;return{m,life:0,v:new THREE.Vector3()}});
  const rain=Array.from({length:40},()=>{const m=mesh(scene,cube,additive(0xd7f36b,.75));m.scale.set(.05,.8,.05);m.visible=false;return m});
  let copies=[];const hacked=[];
  function makeCopies(){for(const color of[0xff2e88,0x2fe6ff]){const g=body.clone(true),mat=additive(color,.24),drop=[];g.traverse(o=>{if(o.isMesh){if(o.material===ink)drop.push(o);else o.material=mat}});drop.forEach(o=>o.removeFromParent());scene.add(g);copies.push({g,mat})}}
  function dropCopies(){copies.forEach(c=>{scene.remove(c.g);c.mat.dispose()});copies=[]}
  function shatter(x,z){let n=16;for(const b of bits){if(n<=0)break;if(b.life>0)continue;n--;b.life=.6;b.m.position.set(x+Math.random()-.5,.3+Math.random()*1.6,z+Math.random()-.5);b.v.set(Math.random()*6-3,Math.random()*5-1,Math.random()*4-2)}}

  for(const g of[aura,balls,angel,clouds]){g.visible=false;scene.add(g)}
  let who=-1,clock=0,flashT=0;

  function stop(){if(who<0)return;who=-1;aura.visible=balls.visible=angel.visible=clouds.visible=false;arcs.forEach(a=>a.visible=false);confetti.forEach(c=>c.visible=false);rain.forEach(r=>r.visible=false);dropCopies();
    hacked.forEach(h=>h.it.g.scale.copy(h.size));hacked.length=0;scene.background=night;hemi.intensity=.5;document.body.classList.remove('glitch')}

  return{
    start(i){stop();who=i;clock=0;audio.skill(i);
      if(i===0){balls.visible=true;confetti.forEach(c=>{c.visible=true;c.position.set(Math.random()*10-5,Math.random()*7,-Math.random()*16+3)})}
      if(i===1)angel.visible=true;
      if(i===2){aura.visible=clouds.visible=true;scene.background=storm;flashT=.3}
      if(i===3){makeCopies();document.body.classList.add('glitch');rain.forEach(r=>{r.visible=true;r.position.set((Math.random()<.5?-1:1)*(3.4+Math.random()*2),Math.random()*8,-Math.random()*30)})}},
    stop,
    clear(){stop();balloons.splice(0).forEach(b=>scene.remove(b.g));strikes.forEach(s=>{s.life=0;s.core.visible=s.glow.visible=false});bits.forEach(b=>{b.life=0;b.m.visible=false})},
    update(dt,move){
      // leftovers finish even after the skill ends
      for(const s of strikes){s.life-=dt;s.core.visible=s.glow.visible=s.life>0;if(s.life>0){s.a.z+=move;s.b.z+=move;s.core.draw(s.a,s.b,.9);s.glow.draw(s.a,s.b,.9)}}
      for(let i=balloons.length-1;i>=0;i--){const b=balloons[i];b.life-=dt;b.g.position.y+=dt*4.5;b.g.position.x+=b.vx*dt*2;b.g.position.z+=move*.5;if(b.life<=0){scene.remove(b.g);balloons.splice(i,1)}}
      for(const b of bits){b.life-=dt;b.m.visible=b.life>0;if(b.life>0){b.m.position.addScaledVector(b.v,dt);b.m.position.z+=move;b.m.scale.setScalar(.05+b.life*.3)}}
      if(who<0)return;
      clock-=dt;const x=player.position.x,y=player.position.y,t=performance.now()/1000;
      if(who===2){
        aura.position.set(x,y,0);aura.rotation.y+=dt*3;flames.forEach((f,i)=>f.scale.set(1,.7+Math.random()*.7,1));halo1.scale.setScalar(.8+Math.sin(t*14)*.12);
        arcs.forEach(a=>{a.visible=true;const q=()=>new THREE.Vector3(x+Math.random()*1.6-.8,y+Math.random()*2,Math.random()*.8-.4);a.draw(q(),q(),.45)});
        flashT-=dt;hemi.intensity=flashT>0?2.2:.28;
        if(clock<=0){clock=.42;flashT=.1;const target=ahead(28)[0];
          if(target){const p=target.g.position;strike(p.x,p.z);target.dead=true;addBonus(25);explode(p.x,p.z)}else{strike((Math.random()-.5)*14,-14-Math.random()*14);audio.thunder()}}}
      if(who===0){
        balls.position.set(x,y+1.2,0);balls.children.forEach((b,i)=>{const a=t*6+i*Math.PI/3;b.position.set(Math.cos(a)*.95,Math.sin(a*2)*.45,Math.sin(a)*.5)});
        for(const c of confetti){c.position.y-=dt*2.5;c.position.z+=move*.3;c.rotation.x+=dt*7;c.rotation.z+=dt*4;if(c.position.y<0||c.position.z>5){c.position.y=5+Math.random()*3;c.position.z=-Math.random()*16+2}}
        for(const i of ahead(16)){const p=i.g.position;i.dead=true;addBonus(25);balloon(p.x,1,p.z);burst(10,p.x,1.4,p.z,5);audio.pop()}}
      if(who===1){
        angel.position.set(x,y,0);wings.forEach((w,i)=>{w.rotation.y=(i?-1:1)*Math.sin(t*9)*.55});ringHalo.position.y=1.95+Math.sin(t*4)*.05;beam.rotation.y+=dt;if(Math.random()<dt*25)burst(1,x+Math.random()*2-1,y+Math.random(),0,1)}
      if(who===3){
        copies.forEach((c,i)=>{const j=Math.random()<.25?.35:.09;c.g.position.copy(player.position).add(body.position);c.g.position.x+=(i?1:-1)*j;c.g.position.y+=(Math.random()-.5)*.08;c.g.quaternion.copy(body.quaternion);c.g.scale.copy(body.scale)});
        for(const r of rain){r.position.y-=dt*9;r.position.z+=move;if(r.position.y<0)r.position.y=7+Math.random()*2;if(r.position.z>4)r.position.z-=32}
        // hacked barriers shake, then break into pixels
        for(const i of ahead(20))if(!hacked.some(h=>h.it===i))hacked.push({it:i,life:.35,x:i.g.position.x,size:i.g.scale.clone()});
        for(let n=hacked.length-1;n>=0;n--){const h=hacked[n],p=h.it.g.position;h.life-=dt;p.x=h.x+(Math.random()-.5)*.4;h.it.g.scale.copy(h.size).multiplyScalar(Math.random()<.3?.6:1);
          if(h.life<=0){h.it.dead=true;addBonus(25);shatter(h.x,p.z);audio.glitch();hacked.splice(n,1)}}}
    }};
}

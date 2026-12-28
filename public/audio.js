// All sound is synthesized here, so there are no files or licences to manage.
// Music: "Jingle Bells" chorus (J. L. Pierpont, 1857, public domain).
export function createAudio(Ctx){
  const level={sfx:1,music:1};
  let ac,master,sfx,music,noiseBuf,hiss,hissGain,hissFilter,sleighOn=false,timer,step=0,next=0,muted=false,strideSide=1;
  const hz=n=>440*Math.pow(2,(n-69)/12);
  function init(){
    if(ac){ac.resume?.();return}
    ac=Ctx??new (window.AudioContext||window.webkitAudioContext)();
    const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;comp.connect(ac.destination);
    master=ac.createGain();master.gain.value=muted?0:.8;master.connect(comp);
    sfx=ac.createGain();sfx.gain.value=3.2*level.sfx;sfx.connect(master);music=ac.createGain();music.gain.value=.42*level.music;music.connect(master);
    noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const n=noiseBuf.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;
    hiss=ac.createBufferSource();hiss.buffer=noiseBuf;hiss.loop=true;hissFilter=ac.createBiquadFilter();hissFilter.type='bandpass';hissFilter.frequency.value=2600;hissFilter.Q.value=.7;
    hissGain=ac.createGain();hissGain.gain.value=0;hiss.connect(hissFilter);hissFilter.connect(hissGain);hissGain.connect(sfx);hiss.start();
  }
  function env(t,a,d,v,out,send){const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(out);return g}
  function tone(f,t,d,v,{type='sine',to,a=.005,out=sfx,send=true}={}){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+a+d);o.connect(env(t,a,d,v,out,send));o.start(t);o.stop(t+a+d+.05)}
  function noise(t,d,v,f,{to,q=1,type='bandpass',a=.01,out=sfx,send=false}={}){const s=ac.createBufferSource();s.buffer=noiseBuf;const b=ac.createBiquadFilter();b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+a+d);s.connect(b);b.connect(env(t,a,d,v,out,send));s.start(t,Math.random());s.stop(t+a+d+.05)}
  // metallic bell: inharmonic partials
  function bell(f,t,d,v,out=sfx){[[1,1],[2.76,.4]].forEach(([m,k])=>f*m<15000&&tone(f*m,t,d/Math.sqrt(m),v*k,{out,a:.002}))}
  function jingle(t,v,out=sfx){for(let i=0;i<2;i++)tone(3200+Math.random()*3400,t+Math.random()*.035,.09,v*(.4+Math.random()*.6),{out,type:'triangle',a:.001});noise(t,.07,v*.8,7600,{q:3,out})}

  const E=76,MEL=[E,0,E,0,E,0,0,0, E,0,E,0,E,0,0,0, E,0,79,0,72,0,0,74, E,0,0,0,0,0,0,0,
    77,0,77,0,77,0,0,77, 77,0,E,0,E,0,E,E, E,0,74,0,74,0,E,0, 74,0,0,0,79,0,0,0,
    E,0,E,0,E,0,0,0, E,0,E,0,E,0,0,0, E,0,79,0,72,0,0,74, E,0,0,0,0,0,0,0,
    77,0,77,0,77,0,0,77, 77,0,E,0,E,0,E,E, 79,0,79,0,77,0,74,0, 72,0,0,0,0,0,0,0];
  const BASS=[48,48,48,48,53,48,50,43,48,48,48,48,53,48,43,48];
  function schedule(){
    while(next<ac.currentTime+.25){const i=step%MEL.length,s=i%8,bar=i>>3;
      if(MEL[i])bell(hz(MEL[i]),next,.55,.19,music);
      if(s%4===0){tone(hz(BASS[bar]+(s===4?7:0)-12),next,.28,.45,{type:'triangle',out:music,send:false});tone(120,next,.1,.3,{to:45,out:music,send:false})}
      if(s===2||s===6){for(const k of[0,4,7])tone(hz(BASS[bar]+12+k),next,.14,.06,{type:'triangle',out:music});noise(next,.08,.12,1900,{out:music})}
      // Lagos bounce: shaker, clave and syncopated kick
      noise(next,.035,s%2?.09:.045,8200,{q:1.5,out:music,a:.003});
      if([0,3,6,10,12].includes(i%16))tone(1750,next,.05,.12,{out:music,type:'triangle',a:.001});
      if([7,11].includes(i%16))tone(100,next,.13,.4,{to:48,out:music,send:false});
      if(step%96===48){for(const d of[0,.22])for(const f of[392,494])tone(f,next+d,.14,.035,{type:'square',out:music})}
      if(s%2===0)jingle(next,(s%2?.008:.018)*(sleighOn?3.2:1),music);
      next+=.115;step++}
  }
  return{
    init,
    startMusic(){init();clearInterval(timer);step=0;next=ac.currentTime+.08;timer=setInterval(schedule,60)},
    stopMusic(){clearInterval(timer);if(hissGain)hissGain.gain.setTargetAtTime(0,ac.currentTime,.08)},
    skate(speed,ground,dt){if(!hissGain)return;const t=ac.currentTime;
      hissGain.gain.setTargetAtTime(ground?.025+speed*.0016:0,t,.06);hissFilter.frequency.setTargetAtTime(1800+speed*70,t,.1)},
    stride(){if(!ac)return;const t=ac.currentTime;strideSide*=-1;noise(t,.2,.13,4200+strideSide*600,{to:1500,q:2.2,a:.05})},
    sleigh(on){sleighOn=on},
    move(dir){if(!ac)return;const t=ac.currentTime;noise(t,.17,.3,900,{to:3800,q:1.6,a:.04});noise(t+.02,.12,.16,5200,{q:5})},
    jump(){const t=ac.currentTime;noise(t,.3,.35,500,{to:3200,q:1.2,a:.08});tone(330,t,.2,.18,{to:780,type:'triangle'})},
    land(){const t=ac.currentTime;tone(150,t,.14,.55,{to:50,send:false});noise(t,.16,.35,2400,{to:900,q:.8});noise(t,.06,.2,6500,{q:4})},
    duck(){const t=ac.currentTime;noise(t,.32,.3,3000,{to:600,q:2.5,a:.05})},
    gift(n){const t=ac.currentTime,s=[0,2,4,7,9,12,14,16][n%8];bell(hz(81+s),t,.45,.26);bell(hz(88+s),t+.065,.55,.2);jingle(t,.05)},
    power(k){const t=ac.currentTime;[0,4,7,12,16,19,24].forEach((n,i)=>{bell(hz(72+n),t+i*.055,.6,.17);tone(hz(60+n),t+i*.055,.18,.07,{type:'sawtooth'})});
      noise(t,.7,.2,800,{to:9000,q:2,a:.25,send:true});
      if(k==='sleigh')for(let i=0;i<10;i++)jingle(t+.2+i*.09,.14)},
    fuse(){const t=ac.currentTime;noise(t,.25,.35,3000,{to:8000,q:1.5});tone(500,t,.22,.2,{to:1600,type:'triangle'})},
    boom(){const t=ac.currentTime;tone(150,t,.5,.9,{to:35});noise(t,.4,.6,1800,{to:200,type:'lowpass'});for(let i=0;i<6;i++)noise(t+.06+i*.04,.05,.35,3000+Math.random()*4000,{q:2})},
    zap(){const t=ac.currentTime;tone(2400,t,.14,.3,{to:180,type:'sawtooth'});noise(t,.16,.45,7000,{to:1200,q:1.2})},
    leap(){const t=ac.currentTime;tone(160,t,.55,.5,{to:900,type:'triangle'});noise(t,.6,.45,500,{to:5000,q:1})},
    skill(i){const t=ac.currentTime;
      if(i===0)[60,64,67,72,67,72,76].forEach((n,k)=>tone(hz(n+12),t+k*.09,.14,.2,{type:'square'}));
      if(i===1)[0,4,7,11,14,19,23,26].forEach((n,k)=>bell(hz(72+n),t+k*.09,1.2,.2));
      if(i===2){tone(90,t,1.4,.8,{to:30});noise(t,1.2,.6,2200,{to:120,type:'lowpass'});noise(t,.18,.7,6000,{q:.7})}
      if(i===3)for(let k=0;k<14;k++)tone(150+Math.random()*2400,t+k*.045,.05,.22,{type:'square'})},
    thunder(){const t=ac.currentTime;noise(t,.5,.35,900,{to:100,type:'lowpass'})},
    pop(){const t=ac.currentTime;tone(500,t,.12,.3,{to:1500});noise(t,.06,.3,5000,{q:1})},
    glitch(){const t=ac.currentTime;for(let k=0;k<4;k++)tone(200+Math.random()*3000,t+k*.025,.03,.2,{type:'square'})},
    powerEnd(){const t=ac.currentTime;[84,79,72].forEach((n,i)=>tone(hz(n),t+i*.09,.16,.14,{type:'triangle'}))},
    shield(){const t=ac.currentTime;for(let i=0;i<9;i++)tone(2000+Math.random()*5000,t+i*.018,.28,.09,{type:'triangle'});noise(t,.35,.4,6000,{to:1500,q:.8});tone(220,t,.25,.4,{to:70})},
    crash(){const t=ac.currentTime;tone(190,t,.5,.8,{to:32,send:false});noise(t,.45,.7,1600,{to:200,type:'lowpass',send:true});noise(t,.12,.45,4500,{q:.8});
      for(let i=0;i<8;i++)jingle(t+.05+i*.06,.09*(1-i/9));[67,66,65,60].forEach((n,i)=>tone(hz(n),t+.35+i*.16,i===3?.6:.18,.2,{type:'triangle'}))},
    horn(){const t=ac.currentTime;for(const d of[0,.2])for(const f of[370,466])tone(f,t+d,.15,.14,{type:'square'})},
    emote(n){if(!ac)return;const t=ac.currentTime,s={wave:[84,88],dance:[72,76,79,76,84],spin:[72,74,76,79,81,84],cheer:[79,84,88,91],throw:[]}[n];s.forEach((m,i)=>bell(hz(m),t+i*.09,.3,.14));if(n==='throw')noise(t+.3,.22,.4,700,{to:4200,q:1.4,a:.05});if(n==='cheer')jingle(t+.3,.12)},
    splat(){if(!ac)return;const t=ac.currentTime;noise(t,.18,.55,1800,{to:300,type:'lowpass'});tone(160,t,.1,.3,{to:60,send:false})},
    click(){init();const t=ac.currentTime;bell(1320,t,.25,.2)},
    volume(k,v){level[k]=v;const node=k==='sfx'?sfx:music;if(node)node.gain.value=(k==='sfx'?3.2:.42)*v},
    isMuted:()=>muted,
    toggle(){muted=!muted;if(master)master.gain.setTargetAtTime(muted?0:.8,ac.currentTime,.02);return muted}
  };
}

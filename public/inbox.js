// Personal inbox: friends write to your link. Letters are encrypted on their phone (seal.js),
// and the database keeps them shut until 1 January 2027.
// Needs firebase-config.js. Without it the inbox stays off and link letters work as before.
import{makeKeys,unlock,lock,open}from'./seal.js';
const SDK='https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const OPENS=1798758000000; // 00:00 on 1 January 2027 in Lagos; firestore.rules holds the same number

export async function start({screen,on,show,home,envelope,fill}){
  let config;
  try{config=(await import('./firebase-config.js')).default}catch{return{}}
  const[{initializeApp},A,F]=await Promise.all([import(SDK+'app.js'),import(SDK+'auth.js'),import(SDK+'firestore.js')]);
  const app=initializeApp(config),auth=A.getAuth(app),db=F.getFirestore(app);
  if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){
    A.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});F.connectFirestoreEmulator(db,'127.0.0.1',8080)}
  const box=id=>F.doc(db,'inboxes',id),mail=id=>F.collection(db,'inboxes',id,'letters'),secretOf=id=>F.doc(db,'inboxes',id,'private','key');
  let timer,stop;
  const count=async()=>{await auth.authStateReady();const u=auth.currentUser;return u?(await F.getDoc(box(u.uid))).data()?.count||0:0};
  const countdown=(el,done)=>{const tick=()=>{if(!el.isConnected)return clearInterval(timer);const s=Math.floor((OPENS-Date.now())/1000);
    if(s<=0){el.textContent='Letters are open!';done&&done();return clearInterval(timer)}
    el.textContent=`Opens in ${Math.floor(s/86400)}d ${Math.floor(s/3600)%24}h ${Math.floor(s/60)%60}m ${s%60}s`};clearInterval(timer);timer=setInterval(tick,1000);tick()};

  // someone opened a friend's link
  async function write(uid){
    let $=screen(`${envelope}<p>Finding the inbox...</p>`),owner;
    try{owner=(await F.getDoc(box(uid))).data()}catch{}
    if(!owner||!owner.pub){$=screen(`<h1>Not found</h1><p>Check your connection and that you copied the whole link.</p><button class="btn" id="again">Try again</button><button class="btn plain" id="back">Home</button>`);on('#again',()=>write(uid));on('#back',home);return}
    $=screen(`<h1 id="for"></h1><p class="count" id="inside"></p><p>Your letter is locked on your phone and stays shut until 1 January 2027.</p>
      <label>From<input id="from" maxlength="40" placeholder="Your name"></label>
      <label>Message<textarea id="text" maxlength="800" rows="9" placeholder="Dear you, as the new year starts..."></textarea></label>
      <p class="warn" id="err"></p><button class="btn" id="send">Seal and send</button><button class="btn plain" id="back">Home</button>`,true);
    fill(document.querySelector('.jar'),owner.count);
    $('#inside').textContent=owner.count?owner.count+(owner.count===1?' letter inside':' letters inside'):'The jar is empty. Be the first!';
    $('#for').textContent='Write to '+owner.name;
    const key='skate-to-'+uid;
    try{const d=JSON.parse(localStorage.getItem(key));$('#from').value=d[0];$('#text').value=d[1]}catch{}
    for(const s of['#from','#text'])$(s).addEventListener('input',()=>{try{localStorage.setItem(key,JSON.stringify([$('#from').value,$('#text').value]))}catch{}});
    on('#back',home);
    on('#send',async()=>{const from=$('#from').value.trim(),text=$('#text').value.trim(),button=$('#send');
      if(!from||!text){$('#err').textContent='Add your name and a message first.';return}
      button.disabled=true;button.textContent='Sending...';
      try{const batch=F.writeBatch(db);
        batch.set(F.doc(mail(uid)),{...await lock(owner.pub,from,text),sentAt:F.serverTimestamp()});batch.update(box(uid),{count:F.increment(1)});
        await batch.commit();
        try{localStorage.removeItem(key)}catch{}
        sent(owner.name,owner.count)}
      catch{button.disabled=false;button.textContent='Seal and send';$('#err').textContent='It did not send. Check your connection and try again.'}})}

  function sent(name,before){const $=screen(`<h1>Sent!</h1><p id="by"></p><button class="btn" id="mine">Get my own inbox</button><button class="btn plain" id="back">Home</button>`,true);
    const glass=document.querySelector('.jar');fill(glass,before);setTimeout(()=>fill(glass,before+1),500);
    $('#by').textContent=name+' can open it on 1 January 2027.';on('#mine',inbox);on('#back',home)}

  function signIn(){const $=screen(`${envelope}<h1>Your inbox</h1><p>New here? Continue with Google and your account is created. Friends can write to you without one.</p>
      <p class="warn" id="err"></p><button class="btn alt" id="google">Continue with Google</button><button class="btn plain" id="back">Back</button>`);
    on('#back',home);
    on('#google',async()=>{try{await A.signInWithPopup(auth,new A.GoogleAuthProvider());inbox()}
      catch{$('#err').textContent='Sign in did not finish. If you opened this from a chat app, open it in Chrome or Safari.'}})}

  async function inbox(){
    await auth.authStateReady();const user=auth.currentUser;if(!user)return signIn();
    let $=screen(`${envelope}<p>Opening your inbox...</p>`),mine;
    try{const snap=await F.getDoc(box(user.uid));
      if(!snap.exists())return setUp(user);
      mine=snap.data()}
    catch{$=screen(`<h1>No connection</h1><p>Your inbox could not be reached.</p><button class="btn" id="again">Try again</button><button class="btn plain" id="back">Home</button>`);on('#again',inbox);on('#back',home);return}
    $=screen(`<h1>Your inbox</h1><p class="stat" id="n"></p><p class="count" id="cd"></p>
      <button class="btn" id="read" disabled>Sealed until 1 January</button>
      <button class="btn alt" id="check">Check my passphrase</button>
      <label>Your link<textarea id="link" rows="3" readonly></textarea></label><button class="btn green" id="copy">Copy my link</button>
      <label>Name your friends see<input id="name" maxlength="40"></label><button class="btn alt" id="save">Save name</button>
      <button class="btn plain" id="back">Home</button><button class="btn plain" id="out">Sign out</button>`,true);
    // new letters drop into the jar while the page is open
    const glass=document.querySelector('.jar');fill(glass,mine.count);stop&&stop();
    stop=F.onSnapshot(box(user.uid),snap=>{if(!glass.isConnected)return stop();const n=snap.data()?.count||0;mine.count=n;
      fill(glass,n);$('#n').textContent=n+(n===1?' letter waiting':' letters waiting')},()=>{});
    const link=location.origin+location.pathname+'#to-'+user.uid;
    $('#n').textContent=mine.count+(mine.count===1?' letter waiting':' letters waiting');$('#link').value=link;$('#name').value=mine.name;
    countdown($('#cd'),()=>{$('#read').disabled=false;$('#read').textContent='Read my letters'});
    on('#read',()=>ask(user.uid,key=>read(user.uid,mine.name,key)));
    on('#check',()=>ask(user.uid,()=>{const $=screen(`<h1>That is it!</h1><p>Your passphrase works. Keep it safe until 1 January.</p><button class="btn" id="back">Back</button>`);on('#back',inbox)}));on('#back',home);on('#out',async()=>{await A.signOut(auth);home()});
    on('#copy',async()=>{try{await navigator.clipboard.writeText(link);$('#copy').textContent='Copied!'}catch{$('#link').select();$('#copy').textContent='Press and hold the link to copy'}});
    on('#save',async()=>{const name=$('#name').value.trim();if(!name)return;
      try{await F.updateDoc(box(user.uid),{name});mine.name=name;$('#save').textContent='Saved!'}catch{$('#save').textContent='Not saved, try again'}})}

  // first visit: choose the passphrase that will open the letters
  function setUp(user){const $=screen(`<h1>Lock your inbox</h1><p>Choose a passphrase, such as four random words. You need it to read your letters.</p>
      <p class="warn">If you forget it, the letters are lost. Nobody can reset it.</p>
      <label>Passphrase<input id="one" type="password" maxlength="100" autocomplete="new-password"></label>
      <label>Type it again<input id="two" type="password" maxlength="100" autocomplete="new-password"></label>
      <p class="warn" id="err"></p><button class="btn" id="make">Create my inbox</button><button class="btn plain" id="back">Back</button>`);
    on('#back',home);
    on('#make',async()=>{const pass=$('#one').value.trim(),button=$('#make');
      if(pass.length<12){$('#err').textContent='Use at least 12 characters.';return}
      if(pass!==$('#two').value.trim()){$('#err').textContent='The two do not match.';return}
      button.disabled=true;button.textContent='Locking...';
      try{const keys=await makeKeys(pass),batch=F.writeBatch(db);
        batch.set(box(user.uid),{name:(user.displayName||'').split(' ')[0].slice(0,40)||'Friend',count:0,pub:keys.pub});
        batch.set(secretOf(user.uid),keys.secret);await batch.commit();inbox()}
      catch{button.disabled=false;button.textContent='Create my inbox';$('#err').textContent='It was not saved. Check your connection and try again.'}})}

  // ask for the passphrase; it stays on this phone and is never sent
  function ask(uid,then){const $=screen(`<h1>Passphrase</h1><label>Your passphrase<input id="one" type="password" maxlength="100" autocomplete="current-password"></label>
      <p class="warn" id="err"></p><button class="btn" id="go2">Unlock</button><button class="btn plain" id="back">Back</button>`);
    on('#back',inbox);
    on('#go2',async()=>{let secret,key;$('#err').textContent='';
      try{secret=(await F.getDoc(secretOf(uid))).data()}catch{}
      if(!secret){$('#err').textContent='Could not reach your inbox. Try again.';return}
      try{key=await unlock($('#one').value,secret)}catch{$('#err').textContent='That passphrase is not right.';return}
      then(key)})}

  async function read(uid,name,key){
    let letters;
    try{const docs=(await F.getDocs(F.query(mail(uid),F.orderBy('sentAt')))).docs;
      letters=await Promise.all(docs.map(d=>open(key,d.data()).catch(()=>({from:'unknown',text:'This letter could not be unlocked.'}))))}
    catch{const $=screen(`<h1>Not yet</h1><p>The letters could not be opened. If your phone clock is ahead, wait for 1 January.</p><button class="btn" id="back">Back</button>`);on('#back',inbox);return}
    list(letters,name)}
  function list(letters,name){const $=screen(`<h1>Your letters</h1><div id="all"></div><button class="btn plain" id="back">Back</button>`);
    if(!letters.length)$('#all').textContent='No letters yet.';
    for(const l of letters){const b=document.createElement('button');b.className='row';b.textContent='From '+l.from;
      b.addEventListener('click',()=>show({to:name,from:l.from,text:l.text},()=>list(letters,name)));$('#all').append(b)}
    on('#back',inbox)}

  return{write,inbox,count};
}

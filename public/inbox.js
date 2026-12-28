// Personal inbox: friends write to your link. Letters are encrypted on their phone (seal.js),
// and the database keeps them shut until 1 January 2027.
// Needs firebase-config.js. Without it the inbox stays off and link letters work as before.
import{makeKeys,unlock,lock,open,authSecret}from'./seal.js';
import{post}from'./jar.js';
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
  // Firebase signs people in by email, so each username is stored as a made-up address
  const DOMAIN='@'+config.authDomain,nameOf=u=>u.email.split('@')[0];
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
    post(document.querySelector('.jar'),before);
    $('#by').textContent=name+' can open it on 1 January 2027.';on('#mine',inbox);on('#back',home)}

  const field=(id,label,type,auto)=>`<label>${label}<input id="${id}" type="${type}" maxlength="${type==='password'?100:20}" autocomplete="${auto}" autocapitalize="none" spellcheck="false"></label>`;
  const why=e=>({'auth/email-already-in-use':'That username is taken. Pick another.','auth/invalid-credential':'Wrong username or password.',
    'auth/too-many-requests':'Too many tries. Wait a few minutes.','auth/operation-not-allowed':'Accounts are not switched on yet.'})[e&&e.code]||'That did not work. Check your connection and try again.';
  async function makeInbox(user,pass){const keys=await makeKeys(pass),batch=F.writeBatch(db);
    batch.set(box(user.uid),{name:nameOf(user),count:0,pub:keys.pub});batch.set(secretOf(user.uid),keys.secret);await batch.commit()}
  // one button at a time: shows progress, then what went wrong
  async function busy(button,label,job){const was=button.textContent;button.disabled=true;button.textContent=label;
    root('#err').textContent='';
    try{await job()}catch(e){button.disabled=false;button.textContent=was;root('#err').textContent=why(e)}}
  const root=s=>document.querySelector('#letters '+s);

  function signIn(){const $=screen(`${envelope}<h1>Your inbox</h1><p>Sign in to see your letters. Friends can write to you without an account.</p>
      ${field('user','Username','text','username')}${field('pass','Password','password','current-password')}
      <p class="warn" id="err"></p><button class="btn" id="in">Sign in</button><button class="btn alt" id="new">Create an account</button><button class="btn plain" id="back">Back</button>`);
    on('#back',home);on('#new',signUp);
    on('#in',()=>{const name=$('#user').value.trim().toLowerCase(),pass=$('#pass').value.trim();
      if(!name||!pass){$('#err').textContent='Enter your username and password.';return}
      busy($('#in'),'Signing in...',async()=>{await A.signInWithEmailAndPassword(auth,name+DOMAIN,await authSecret(name,pass));await inbox()})})}

  function signUp(){const $=screen(`<h1>Create an account</h1>${field('user','Username','text','username')}
      ${field('pass','Password (12 characters or more)','password','new-password')}${field('two','Password again','password','new-password')}
      <p class="warn">Write your password down. If you forget it, your letters are lost. Nobody can reset it.</p>
      <p class="warn" id="err"></p><button class="btn" id="make">Create account</button><button class="btn plain" id="back">Back</button>`);
    on('#back',signIn);
    on('#make',()=>{const name=$('#user').value.trim().toLowerCase(),pass=$('#pass').value.trim();
      if(!/^[a-z0-9_]{3,20}$/.test(name)){$('#err').textContent='Username: 3 to 20 letters, numbers or _ with no spaces.';return}
      if(pass.length<12){$('#err').textContent='Use at least 12 characters for your password.';return}
      if(pass!==$('#two').value.trim()){$('#err').textContent='The two passwords do not match.';return}
      busy($('#make'),'Creating...',async()=>{
        const{user}=await A.createUserWithEmailAndPassword(auth,name+DOMAIN,await authSecret(name,pass));
        try{await makeInbox(user,pass)}catch{}
        await inbox()})})}

  async function inbox(){
    await auth.authStateReady();const user=auth.currentUser;if(!user)return signIn();
    if(!user.email?.endsWith(DOMAIN)){await A.signOut(auth);return signIn()}
    let $=screen(`${envelope}<p>Opening your inbox...</p>`),mine;
    try{const snap=await F.getDoc(box(user.uid));
      if(!snap.exists())return setUp(user);
      mine=snap.data()}
    catch{$=screen(`<h1>No connection</h1><p>Your inbox could not be reached.</p><button class="btn" id="again">Try again</button><button class="btn plain" id="back">Home</button>`);on('#again',inbox);on('#back',home);return}
    $=screen(`<h1>Your inbox</h1><p class="stat" id="n"></p><p class="count" id="cd"></p>
      <button class="btn" id="read" disabled>Sealed until 1 January</button>
      <button class="btn alt" id="check">Check my password</button>
      <label>Your link<textarea id="link" rows="3" readonly></textarea></label><button class="btn green" id="copy">Copy my link</button>
      <label>Name your friends see<input id="name" maxlength="40"></label><button class="btn alt" id="save">Save name</button>
      <button class="btn plain" id="back">Home</button><button class="btn plain" id="out">Sign out</button>`,true);
    // new letters drop into the jar while the page is open
    const glass=document.querySelector('.jar');fill(glass,mine.count);stop&&stop();
    stop=F.onSnapshot(box(user.uid),snap=>{if(!glass.isConnected)return stop();const n=snap.data()?.count||0,had=mine.count;mine.count=n;
      n>had?post(glass,had,n):fill(glass,n);$('#n').textContent=n+(n===1?' letter waiting':' letters waiting')},()=>{});
    const link=location.origin+location.pathname+'#to-'+user.uid;
    $('#n').textContent=mine.count+(mine.count===1?' letter waiting':' letters waiting');$('#link').value=link;$('#name').value=mine.name;
    countdown($('#cd'),()=>{$('#read').disabled=false;$('#read').textContent='Read my letters'});
    on('#read',()=>ask(user.uid,key=>read(user.uid,mine.name,key)));
    on('#check',()=>ask(user.uid,()=>{const $=screen(`<h1>That is it!</h1><p>Your password works. Keep it safe until 1 January.</p><button class="btn" id="back">Back</button>`);on('#back',inbox)}));on('#back',home);on('#out',async()=>{await A.signOut(auth);home()});
    on('#copy',async()=>{try{await navigator.clipboard.writeText(link);$('#copy').textContent='Copied!'}catch{$('#link').select();$('#copy').textContent='Press and hold the link to copy'}});
    on('#save',async()=>{const name=$('#name').value.trim();if(!name)return;
      try{await F.updateDoc(box(user.uid),{name});mine.name=name;$('#save').textContent='Saved!'}catch{$('#save').textContent='Not saved, try again'}})}

  // the account exists but its inbox was not saved: finish it with the same password
  function setUp(user){const $=screen(`<h1>Finish your inbox</h1><p>Enter your password once more.</p>
      ${field('pass','Password','password','current-password')}<p class="warn" id="err"></p><button class="btn" id="make">Finish</button><button class="btn plain" id="back">Home</button>`);
    on('#back',home);
    on('#make',()=>{const pass=$('#pass').value.trim();busy($('#make'),'Saving...',async()=>{
      await A.signInWithEmailAndPassword(auth,user.email,await authSecret(nameOf(user),pass));await makeInbox(user,pass);await inbox()})})}

  // ask for the password again; it opens the letters on this phone
  function ask(uid,then){const $=screen(`<h1>Your password</h1>${field('one','Password','password','current-password')}
      <p class="warn" id="err"></p><button class="btn" id="go2">Unlock</button><button class="btn plain" id="back">Back</button>`);
    on('#back',inbox);
    on('#go2',async()=>{let secret,key;$('#err').textContent='';
      try{secret=(await F.getDoc(secretOf(uid))).data()}catch{}
      if(!secret){$('#err').textContent='Could not reach your inbox. Try again.';return}
      try{key=await unlock($('#one').value,secret)}catch{$('#err').textContent='That password is not right.';return}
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

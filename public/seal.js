// End-to-end encryption for inbox letters. Only the inbox owner's passphrase can open them.
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const CURVE={name:'ECDH',namedCurve:'P-256'};
const random=n=>crypto.getRandomValues(new Uint8Array(n));
const fromPass=async(pass,salt)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},
  await crypto.subtle.importKey('raw',enc.encode(pass.trim()),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const shared=(priv,pub,use)=>crypto.subtle.deriveKey({name:'ECDH',public:pub},priv,{name:'AES-GCM',length:256},false,[use]);
const publicKey=s=>crypto.subtle.importKey('raw',un64(s),CURVE,false,[]);

// a new inbox: the public half locks letters, the private half is stored locked by the passphrase
export async function makeKeys(pass){
  const pair=await crypto.subtle.generateKey(CURVE,true,['deriveKey']),salt=random(16),iv=random(12);
  const wrapped=await crypto.subtle.encrypt({name:'AES-GCM',iv},await fromPass(pass,salt),await crypto.subtle.exportKey('pkcs8',pair.privateKey));
  return{pub:b64(await crypto.subtle.exportKey('raw',pair.publicKey)),secret:{wrapped:b64(wrapped),salt:b64(salt),iv:b64(iv)}}}

// throws when the passphrase is wrong
export async function unlock(pass,secret){
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(secret.iv)},await fromPass(pass,un64(secret.salt)),un64(secret.wrapped));
  return crypto.subtle.importKey('pkcs8',raw,CURVE,false,['deriveKey'])}

export async function lock(pub,from,text){
  const once=await crypto.subtle.generateKey(CURVE,false,['deriveKey']),iv=random(12);
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await shared(once.privateKey,await publicKey(pub),'encrypt'),enc.encode(JSON.stringify([from,text])));
  return{epk:b64(await crypto.subtle.exportKey('raw',once.publicKey)),iv:b64(iv),data:b64(data)}}

export async function open(priv,letter){
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(letter.iv)},await shared(priv,await publicKey(letter.epk),'decrypt'),un64(letter.data));
  const[from,text]=JSON.parse(dec.decode(raw));return{from:String(from),text:String(text)}}

// What the sign-in service gets instead of the password, so it never sees the word that opens the letters.
export async function authSecret(username,pass){
  const key=await crypto.subtle.importKey('raw',enc.encode(pass.trim()),'PBKDF2',false,['deriveBits']);
  return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('letters-sign-in:'+username),iterations:600000},key,256))}

// Paste the config object from Firebase > Project settings > Your apps > Web. It is safe to be public; firestore.rules protects the data.
const FIREBASE_CONFIG=null;
if(FIREBASE_CONFIG){
const add=n=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=`https://www.gstatic.com/firebasejs/10.12.2/firebase-${n}-compat.js`;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
add('app').then(()=>Promise.all([add('auth'),add('firestore')])).then(()=>{
firebase.initializeApp(FIREBASE_CONFIG);
const auth=firebase.auth(),col=firebase.firestore().collection('bookings');
let user=null,busy=false;
const load=async()=>{
 try{const q=await col.where('uid','==',user.uid).get();
  d.books=q.docs.map(x=>({...x.data(),id:x.id})).sort((m,n)=>(n.created?.seconds||0)-(m.created?.seconds||0))
   .map(o=>({id:o.id,c:o.category,items:o.service,total:o.total,day:o.day,h:o.hour,who:W[o.category][0],ad:o.address}));save();draw()}
 catch(x){say('Could not load bookings')}};
P.login=()=>head('Account')+(user?`<p class="m">${esc(user.email)}</p>${b('signout','','Sign out','btn')}`:`<input id="em" type="email" placeholder="Email" aria-label="Email" autocomplete="email"><input id="pw" type="password" placeholder="Password (8+ characters)" aria-label="Password" autocomplete="current-password">${b('signin','','Sign in','btn')}${b('signup','','Create account','btn')}<br>${b('forgot','','Forgot password?')}`);
const profile=P.profile;
P.profile=()=>profile()+b('go','login',`${I['user-round']}<div>Account</div>${I['chevron-right']}`,'row');
auth.onAuthStateChanged(u=>{const left=user&&!u;user=u;if(u)load();else if(left){d.books=[];save();draw()}});
const acts={
 signin:c=>auth.signInWithEmailAndPassword(c.email,c.pw),
 signup:async c=>{if(c.pw.length<8)throw Error('Use 8 or more characters');await auth.createUserWithEmailAndPassword(c.email,c.pw)},
 forgot:c=>auth.sendPasswordResetEmail(c.email),
 signout:()=>auth.signOut(),
 out:()=>auth.signOut(),
 confirm:()=>col.doc(`${draft.c}_${draft.day}_${draft.h}`).set({uid:user.uid,service:draft.items,category:draft.c,total:draft.total,day:draft.day,hour:draft.h,address:d.ads[d.a].join(', '),status:'pending',created:firebase.firestore.FieldValue.serverTimestamp()}),
 cancel:(c,v)=>col.doc(d.books[v].id).delete()};
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-a]'),a=t&&t.dataset.a;
 if(!a||!Object.hasOwn(acts,a))return;
 if(a==='cancel'&&!user)return;
 e.stopPropagation();
 if(a==='confirm'&&!user){say('Sign in to book');return go('login')}
 if(busy)return;busy=true;
 const c={email:document.querySelector('#em')?.value.trim(),pw:document.querySelector('#pw')?.value};
 try{
  await acts[a](c,+t.dataset.v);
  if(a==='confirm'){await load();hist=[['home']];v=['done'];draw()}
  else if(a==='cancel'){await load();say('Booking cancelled')}
  else if(a==='forgot')say('Reset link sent');
  else if(a==='out'){v=['out'];draw()}
  else{hist=[];v=['profile'];draw()}
 }catch(x){say(a==='confirm'&&x.code==='permission-denied'?'That time is unavailable':x.message.replace('Firebase: ',''))}
 busy=false},true);
draw()}).catch(()=>say('Could not reach the server'))}

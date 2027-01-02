// Paste Firebase web config here (Project settings > Your apps). Safe to be public; firestore.rules protects data.
const FIREBASE_CONFIG={apiKey:"AIzaSyDmBGTaZuCUKctOaLtWAQg2paB2yyVYE4k",authDomain:"homecare-60ffa.firebaseapp.com",projectId:"homecare-60ffa",storageBucket:"homecare-60ffa.firebasestorage.app",messagingSenderId:"470159802107",appId:"1:470159802107:web:7fa91276284d9cd88aba5e"};
let user=null,me={},prov=null,admin=false,provs=[],revs=[],jobs=[],users=[],all=[],step=1,ps={},pin=null,pinFor='home',map,pending=null,db,auth;
const fb=(f,v,t,c='btn')=>`<button class="${c}" data-f="${f}" data-v="${esc(v)}">${t}</button>`;
const inp=(id,ph,val='',type='text')=>`<input id="${id}" type="${type}" placeholder="${ph}" aria-label="${ph}" value="${esc(val)}">`;
const val=id=>($('#'+id)?.value||'').trim();
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const rating=id=>{const r=revs.filter(x=>x.pid===id);return r.length?'★ '+(r.reduce((a,x)=>a+x.stars,0)/r.length).toFixed(1)+' ('+r.length+')':'New, no ratings yet'};
const km=p=>d.ll&&p.loc?Math.hypot(p.loc.lat-d.ll[0],(p.loc.lng-d.ll[1])*Math.cos(d.ll[0]*Math.PI/180))*111:null;
const rows=q=>q.docs.map(x=>({id:x.id,...x.data()}));

const oldHome=P.home,oldProfile=P.profile,oldDraw=draw;
draw=function(){if(!user)v=['auth',v[0]==='auth'?v[1]:'in'];oldDraw();if(!user)$('#nav').hidden=true;if(v[0]==='address')showMap()};
P.auth=m=>`<h2>${m==='up'?'Create account':'Log in'}</h2>`+(FIREBASE_CONFIG?'':'<p class="m">Setup needed: add the Firebase config in app.js.</p>')+
(m==='up'?inp('nm','Full name')+inp('ph','Phone','','tel')+'<select id="type" aria-label="Account type"><option value="customer">I need services</option><option value="provider">I offer services</option></select>':'')+
inp('em','Email','','email')+inp('pw','Password (8+ characters)','','password')+(m==='up'?fb('signup','','Sign up')+fb('mode','in','I already have an account',''):fb('signin','','Log in')+fb('mode','up','Create an account','')+'<br>'+fb('forgot','','Forgot password?',''));

const provRow=(p,s)=>`<div class="row"><div><h3>${esc(p.name)}</h3><small>${rating(p.id)} · ${p.years} yrs${km(p)!=null?' · '+km(p).toFixed(1)+' km':''}<br>${esc(p.bio)}</small></div>${s?fb('book',s.id+'|'+p.id,'Book',''):''}</div>`;
const live=()=>provs.filter(p=>p.status==='approved'&&p.id!==user.uid).sort((a,b)=>(km(a)??1e9)-(km(b)??1e9));
P.svc=id=>{const s=S.find(s=>s.id===id),l=live().filter(p=>p.services.includes(s.n));return head(s.n)+`<img class="big" src="${s.img}" alt=""><h2>${R(s.p)}</h2><p class="m">Plus ${R(1000)} visit fee.</p>`+(l.map(p=>provRow(p,s)).join('')||'<p class="m">No service person offers this yet.</p>')};

const jobRow=(o,mine)=>`<div class="row"><div><h3>${esc(o.service)}</h3><small>${nice(o.day)}, ${clock(o.hour)} · ${esc(o.status)}<br>${esc(mine?o.providerName:o.customerName)} ${esc((mine?o.providerPhone:o.customerPhone)||'')}<br>${esc(o.address)}<br>${R(o.total)}</small></div><div>${
mine?(o.status!=='done'?fb('drop',o.id,'Cancel',''):revs.some(r=>r.id===o.id)?'<small>Rated</small>':[1,2,3,4,5].map(n=>fb('rate',o.id+'|'+n,'★'+n,'')).join('')):
o.status==='pending'?fb('accept',o.id,'Accept','')+fb('drop',o.id,'Decline',''):o.status==='accepted'?fb('done',o.id,'Mark done',''):''}</div></div>`;
P.booked=()=>'<h2>Booked services</h2>'+(d.books.map(o=>jobRow(o,true)).join('')||'<p class="m">No booked services yet.</p>')+fb('refresh','','Refresh');
P.home=()=>{if(me.mode==='provider')return `<div class="page"><h2>My jobs</h2>${!prov?'<p class="m">Finish your service profile to receive jobs.</p>'+fb('setup','','Set up profile'):`<p class="m">Profile ${prov.status} · ${rating(user.uid)}</p>`+(jobs.map(o=>jobRow(o)).join('')||'<p class="m">No jobs yet.</p>')+fb('refresh','','Refresh')}</div>`;
const l=live();return oldHome()+`<div class="sheet" style="margin-top:0"><h2>Service people</h2>${l.map(p=>provRow(p)+fb('cat',p.cat,'See '+C[p.cat][0]+' services','')).join('')||'<p class="m">No service people have enrolled yet.</p>'}</div>`};
P.profile=()=>oldProfile()+fb('switch','',me.mode==='provider'?'Switch to customer':'Switch to service person')+(prov?fb('setup','','Edit service profile'):'')+(admin?fb('admin','','Admin dashboard'):'');

P.pset=()=>{const top=head(`Service profile, step ${step} of 3`);
if(step===1)return top+inp('nm','Full name',ps.name)+inp('ph','Phone',ps.phone,'tel')+fb('next','','Continue');
if(step===2)return top+`<select id="cat" aria-label="Category">${C.map((c,i)=>`<option value="${i}" ${i===ps.cat?'selected':''}>${c[0]}</option>`).join('')}</select>`+C.map((c,i)=>`<div class="svcs" data-c="${i}" ${i===ps.cat?'':'hidden'}>${c[3].map(([n])=>`<label class="sum">${n}<input type="checkbox" style="width:auto" value="${n}" ${ps.services.includes(n)?'checked':''}></label>`).join('')}</div>`).join('')+inp('yr','Years of experience',ps.years,'number')+inp('bio','Describe your work',ps.bio)+fb('next','','Continue');
return top+'<h3>Working days</h3>'+DAYS.map((x,i)=>`<label class="sum">${x}<input class="day" type="checkbox" style="width:auto" value="${i}" ${ps.days.includes(i)?'checked':''}></label>`).join('')+fb('pin','provider',ps.loc?'Change work location':'Pin work location')+(ps.loc?`<p class="m">${esc(ps.loc.label)}</p>`:'')+fb('submit','','Submit for approval')};

P.address=()=>head(pinFor==='home'?'Your location':'Work location')+inp('sq','Search a street or place')+fb('search','','Search')+'<div id="hits"></div><div style="position:relative"><div id="map" style="height:340px;border-radius:20px;z-index:0"></div><div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-100%);font-size:34px;pointer-events:none">📍</div></div><p class="m" id="lbl">Move the map to place the pin.</p>'+fb('gps','','Use my current location','')+fb('usepin','','Confirm location');
const geo=async u=>(await fetch('https://nominatim.openstreetmap.org/'+u+'&format=jsonv2')).json();
const locate=()=>new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok([p.coords.latitude,p.coords.longitude]),no,{enableHighAccuracy:true,timeout:10000}):no());
const label=async(a,b)=>(await geo(`reverse?lat=${a}&lon=${b}`)).display_name||'Pinned location';
function showMap(){map?.remove();pin=null;map=L.map('map').setView(d.ll||[9.08,8.68],d.ll?16:6);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap'}).addTo(map);
let t;map.on('movestart',()=>pin=null);map.on('moveend',()=>{clearTimeout(t);t=setTimeout(async()=>{const c=map.getCenter(),l=await label(c.lat,c.lng).catch(()=>'Pinned location');pin={lat:c.lat,lng:c.lng,label:l};if($('#lbl'))$('#lbl').textContent=l},800)});
locate().then(x=>map.setView(x,17)).catch(()=>say('Search or move the map'))}
function setHome(p){const a=p.label.split(', ');d.ads=[[a.slice(0,2).join(', '),a.slice(2).join(', ')]];d.a=0;d.ll=[p.lat,p.lng];save()}

P.admin=()=>head('Admin')+`<p class="m">${users.length} users · ${provs.length} service people · ${all.length} bookings</p><h3>Service people</h3>`+(provs.map(p=>`<div class="row"><div><h3>${esc(p.name)}</h3><small>${C[p.cat][0]} · ${esc(p.phone||'')} · ${p.status}<br>${esc(p.loc.label)}</small></div><div>${fb('status',p.id+'|approved','Approve','')}${fb('status',p.id+'|suspended','Suspend','')}</div></div>`).join('')||'<p class="m">None yet.</p>')+'<h3>Bookings</h3>'+(all.map(o=>`<div class="row"><div><h3>${esc(o.service)}</h3><small>${o.day} · ${o.status} · ${esc(o.customerName)} → ${esc(o.providerName)}</small></div></div>`).join('')||'<p class="m">None yet.</p>');

async function load(){const u=user.uid,ref=db.doc('users/'+u);let s=await ref.get();
if(!s.exists){await ref.set({name:pending?.name||user.email.split('@')[0],phone:pending?.phone||'',mode:pending?.type||'customer'});s=await ref.get()}
me=s.data();d.name=me.name;d.phone=me.phone;
const [pv,rv,mine,theirs,ad]=await Promise.all([db.collection('providers').get(),db.collection('reviews').get(),db.collection('bookings').where('uid','==',u).get(),db.collection('bookings').where('pid','==',u).get(),db.doc('admins/'+u).get()]);
provs=rows(pv);revs=rows(rv);prov=provs.find(p=>p.id===u)||null;admin=ad.exists;jobs=rows(theirs);
d.books=rows(mine).map(o=>({...o,c:o.category,h:o.hour}));save()}
function setup(){step=1;ps={name:me.name,phone:me.phone,cat:0,services:[],years:'',bio:'',days:[],loc:null,...prov};go('pset')}

const act={
mode:x=>{v=['auth',x]},
signin:()=>auth.signInWithEmailAndPassword(val('em'),val('pw')),
signup:async()=>{if(!val('nm')||!val('ph'))throw Error('Enter your name and phone');if(val('pw').length<8)throw Error('Use 8 or more characters');pending={name:val('nm'),phone:val('ph'),type:val('type')};await auth.createUserWithEmailAndPassword(val('em'),val('pw'))},
forgot:async()=>{await auth.sendPasswordResetEmail(val('em'));say('Reset link sent')},
switch:async()=>{me.mode=me.mode==='provider'?'customer':'provider';await db.doc('users/'+user.uid).update({mode:me.mode});hist=[];v=['home'];if(me.mode==='provider'&&!prov)setup()},
setup,cat:x=>go('cat',+x),
next:()=>{if(step===1){ps.name=val('nm');ps.phone=val('ph');if(!ps.name||!ps.phone)throw Error('Enter name and phone')}else{ps.cat=+val('cat');ps.services=[...document.querySelectorAll(`[data-c="${ps.cat}"] :checked`)].map(x=>x.value);ps.years=+val('yr');ps.bio=val('bio').slice(0,300);if(!ps.services.length||!ps.bio)throw Error('Pick a service and describe your work')}step++},
pin:x=>{ps.days=[...document.querySelectorAll('.day:checked')].map(x=>+x.value);pinFor=x;go('address')},
search:async()=>{const h=await geo('search?limit=5&q='+encodeURIComponent(val('sq')));$('#hits').innerHTML=h.map(r=>fb('hit',r.lat+'|'+r.lon,esc(r.display_name),'row')).join('')||'<p class="m">Nothing found.</p>'},
hit:x=>{map.setView(x.split('|').map(Number),17);$('#hits').innerHTML=''},
gps:async()=>map.setView(await locate().catch(()=>{throw Error('Allow location access, or search')}),17),
usepin:()=>{if(!pin)throw Error('Wait for the address to load');if(pinFor==='home')setHome(pin);else ps.loc=pin;pinFor='home';v=hist.pop()||['home']},
submit:async()=>{ps.days=[...document.querySelectorAll('.day:checked')].map(x=>+x.value);if(!ps.days.length||!ps.loc)throw Error('Pick working days and your location');const {id,...data}=ps;await db.doc('providers/'+user.uid).set({...data,status:prov?.status||'pending'});await load();hist=[];v=['home'];say('Profile saved')},
book:x=>{const[sid,pid]=x.split('|'),s=S.find(s=>s.id===sid),p=provs.find(p=>p.id===pid);if(!d.ll){go('address');throw Error('Set your location first')}W[s.c]=[esc(p.name),p.days];draft={c:s.c,items:s.n,total:s.p+1000,mo:0,pm:false,pid};go('book')},
confirm:async()=>{const p=provs.find(p=>p.id===draft.pid);await db.doc(`bookings/${p.id}_${draft.day}_${draft.h}`).set({uid:user.uid,pid:p.id,providerName:p.name,customerName:me.name,customerPhone:me.phone,service:draft.items,category:draft.c,total:draft.total,day:draft.day,hour:draft.h,address:d.ads[d.a].join(', '),status:'pending'}).catch(()=>{throw Error('That time is unavailable')});await load();hist=[['home']];v=['done']},
accept:async x=>{await db.doc('bookings/'+x).update({status:'accepted',providerPhone:prov.phone});await load()},
done:async x=>{await db.doc('bookings/'+x).update({status:'done'});await load()},
drop:async x=>{await db.doc('bookings/'+x).delete();await load()},
rate:async x=>{const[id,n]=x.split('|'),o=d.books.find(o=>o.id===id);await db.doc('reviews/'+id).set({uid:user.uid,pid:o.pid,stars:+n});await load();say('Thanks for rating')},
refresh:load,
admin:async()=>{const[u,b]=await Promise.all([db.collection('users').get(),db.collection('bookings').get()]);users=rows(u);all=rows(b);await load();go('admin')},
status:async x=>{const[id,s]=x.split('|');await db.doc('providers/'+id).update({status:s});await load()},
savep:async()=>{if(!val('nm'))throw Error('Enter your name');me.name=d.name=val('nm');me.phone=d.phone=val('ph');await db.doc('users/'+user.uid).update({name:me.name,phone:me.phone});say('Saved')},
out:async()=>{await auth.signOut();localStorage.removeItem('homecare-v2');location.reload()}};

let busy=false;
const quiet=['search','hit','gps','forgot','signin','signup','setup','cat','pin','book','admin'];
async function run(f,x){if(busy)return;if(!db&&f!=='mode')return say('Firebase is not set up');busy=true;
try{await act[f](x);if(!quiet.includes(f))draw()}catch(e){say(e.message.replace('Firebase: ',''))}busy=false}
document.addEventListener('click',e=>{const t=e.target.closest('[data-f],[data-a]');if(!t)return;const f=t.dataset.f||t.dataset.a;
if(t.dataset.a&&!['confirm','savep','out'].includes(f))return;e.stopPropagation();run(f,t.dataset.v)},true);
document.addEventListener('change',e=>{if(e.target.id==='cat')document.querySelectorAll('.svcs').forEach(x=>x.hidden=x.dataset.c!==e.target.value)});

if(FIREBASE_CONFIG){firebase.initializeApp(FIREBASE_CONFIG);auth=firebase.auth();db=firebase.firestore();
auth.onAuthStateChanged(async u=>{user=u;if(!u)return draw();try{await load();hist=[];v=['home'];draw();
if(pending?.type==='provider')setup();else if(!d.ll)locate().then(async([a,b])=>{setHome({lat:a,lng:b,label:await label(a,b)});if(v[0]==='home')draw()}).catch(()=>say('Set your location'))}catch(e){say('Could not load your data')}})}
draw();

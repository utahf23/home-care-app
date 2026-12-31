// Fill these two from Supabase > Project Settings > API. The anon key is public by design; never put the service_role key here.
const SUPABASE_URL='', SUPABASE_ANON_KEY='';
if(SUPABASE_URL&&SUPABASE_ANON_KEY){
const lib=document.createElement('script');
lib.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
lib.onerror=()=>say('Could not reach the server');
lib.onload=()=>{
const sb=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
let user=null,busy=false;
const load=async()=>{
 const{data,error}=await sb.from('bookings').select('*').neq('status','cancelled').order('created_at',{ascending:false});
 if(error)return say('Could not load bookings');
 d.books=data.map(o=>({id:o.id,c:o.category,items:o.service,total:o.total,day:o.day,h:o.hour,who:W[o.category][0],ad:o.address}));save();draw()};
P.login=()=>head('Account')+(user?`<p class="m">${esc(user.email)}</p>${b('signout','','Sign out','btn')}`:`<input id="em" type="email" placeholder="Email" aria-label="Email" autocomplete="email"><input id="pw" type="password" placeholder="Password (8+ characters)" aria-label="Password" autocomplete="current-password">${b('signin','','Sign in','btn')}${b('signup','','Create account','btn')}<br>${b('forgot','','Forgot password?')}`);
P.newpw=()=>head('New password')+`<input id="pw" type="password" aria-label="New password" autocomplete="new-password">${b('setpw','','Save password','btn')}`;
const profile=P.profile;
P.profile=()=>profile()+b('go','login',`${I['user-round']}<div>Account</div>${I['chevron-right']}`,'row');
sb.auth.onAuthStateChange((ev,s)=>{user=s&&s.user;
 if(ev==='PASSWORD_RECOVERY')return setTimeout(()=>go('newpw'));
 if(ev==='SIGNED_OUT'){d.books=[];save();draw()}
 if(user&&(ev==='SIGNED_IN'||ev==='INITIAL_SESSION'))setTimeout(load)});
const acts={
 signin:c=>sb.auth.signInWithPassword(c),
 signup:c=>sb.auth.signUp({...c,options:{emailRedirectTo:location.href}}),
 forgot:c=>sb.auth.resetPasswordForEmail(c.email,{redirectTo:location.href}),
 setpw:c=>sb.auth.updateUser({password:c.password}),
 signout:()=>sb.auth.signOut(),
 out:()=>sb.auth.signOut(),
 confirm:()=>sb.rpc('create_booking',{p_service:draft.items,p_day:draft.day,p_hour:draft.h,p_address:d.ads[d.a].join(', ')}),
 cancel:(c,v)=>sb.rpc('cancel_booking',{p_id:d.books[v].id})};
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-a]'),a=t&&t.dataset.a;
 if(!a||!Object.hasOwn(acts,a))return;
 if(a==='cancel'&&!user)return;
 e.stopPropagation();
 if(a==='confirm'&&!user){say('Sign in to book');return go('login')}
 if(busy)return;busy=true;
 const c={email:(document.querySelector('#em')||{}).value,password:(document.querySelector('#pw')||{}).value};
 try{
  const{data,error}=await acts[a](c,+t.dataset.v);
  if(error)say(error.message);
  else if(a==='confirm'){await load();hist=[['home']];v=['done'];draw()}
  else if(a==='cancel'){await load();say('Booking cancelled')}
  else if(a==='signup'&&!data.session)say('Check your email to confirm');
  else if(a==='forgot')say('Reset link sent');
  else if(a==='out'){v=['out'];draw()}
  else{hist=[];v=['profile'];draw()}
 }catch(x){say('Network error. Try again.')}
 busy=false},true);
draw()};
document.head.appendChild(lib)}

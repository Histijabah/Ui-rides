const $=s=>document.querySelector(s),LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
if(LS('ui_session',null))location.href='app.html';
let rIn='rider',rUp='rider';
document.querySelectorAll('.seg').forEach(s=>s.onclick=e=>{const b=e.target.closest('button');if(!b)return;
 s.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
 if(s.dataset.f==='in')rIn=b.dataset.role;else{rUp=b.dataset.role;$('#dv').hidden=rUp!=='driver'}});
document.querySelectorAll('[data-swap]').forEach(b=>b.onclick=e=>{e.preventDefault();$('#box').classList.toggle('up')});
$('#upForm').onsubmit=e=>{e.preventDefault();const v=id=>$(id).value.trim(),users=LS('ui_users',[]),err=$('#upErr');
 const u={id:'u'+Date.now(),role:rUp,name:v('#upName'),phone:v('#upPhone'),email:v('#upEmail').toLowerCase(),pass:$('#upPass').value,online:false};
 if(!u.name||!u.phone||!/\S+@\S+\.\S+/.test(u.email))return err.textContent='Enter your name, phone and a valid email.';
 if(u.pass.length<6)return err.textContent='Password must be at least 6 characters.';
 if(users.some(x=>x.email===u.email))return err.textContent='That email is already registered. Sign in instead.';
 if(rUp==='driver'){u.vehicle={type:v('#vType'),plate:v('#vPlate').toUpperCase(),model:v('#vModel'),seats:v('#vSeats'),licence:v('#vLic')};
  if(!u.vehicle.type||!u.vehicle.plate||!u.vehicle.licence)return err.textContent='Add your vehicle type, plate number and licence number.'}
 users.push(u);localStorage.setItem('ui_users',JSON.stringify(users));localStorage.setItem('ui_session',JSON.stringify(u.id));location.href='app.html'};
$('#inForm').onsubmit=e=>{e.preventDefault();const em=$('#inEmail').value.trim().toLowerCase(),u=LS('ui_users',[]).find(x=>x.email===em&&x.pass===$('#inPass').value);
 if(!u)return $('#inErr').textContent='Email or password is incorrect.';
 if(u.role!==rIn)return $('#inErr').textContent=`This account is registered as a ${u.role}. Switch to ${u.role==='driver'?'Driver':'Rider'} above.`;
 localStorage.setItem('ui_session',JSON.stringify(u.id));location.href='app.html'};

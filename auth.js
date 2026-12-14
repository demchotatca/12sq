// BEGIN: world.auth.v1
(function(){
const OWNER=(typeof window.__OWNER==='string'?window.__OWNER:'khoapham1891@gmail.com').toLowerCase(),LS='g3d.auth.v1',LE='g3d.auth.email',CFG='du-lieu/online.json';
let cfg=null,S=null,lastJ=null,mode='cloud',busy=false,st='',stT=0;
const rd=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
const wr=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const isOwner=e=>!!OWNER&&String(e||'').trim().toLowerCase()===OWNER;window.__authUser=()=>S&&S.email||'';
async function loadCfg(){const r=await fetch(CFG+'?t='+Date.now());if(!r.ok)throw Error('cfg');const c=await r.json();if(!c.url||!c.key)throw Error('cfg');c.url=String(c.url).replace(/\/+$/,'');return c}
async function api(path,o,tok){o=o||{};const h=Object.assign({apikey:cfg.key,'Content-Type':'application/json'},o.headers||{});h.Authorization='Bearer '+(tok||cfg.key);
 const r=await fetch(cfg.url+path,{method:o.method||'GET',headers:h,body:o.body});let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok){const e=Error((j&&(j.msg||j.message||j.error_description||j.error))||('HTTP '+r.status));e.status=r.status;e.code=j&&(j.error_code||j.code||'');throw e}return j}
const mkS=j=>({at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000-30000,id:j.user.id,email:j.user.email});
const signIn=async(e,p)=>mkS(await api('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:e,password:p})}));
async function signUp(e,p){const j=await api('/auth/v1/signup',{method:'POST',body:JSON.stringify({email:e,password:p})});if(!j||!j.access_token)throw Error('NOCONFIRM');return mkS(j)}
async function fresh(){if(!S)throw Error('Chưa đăng nhập');if(Date.now()<S.exp)return S.at;const j=await api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:S.rt})});S=mkS(j);wr(LS,S);return S.at}
async function cloudGet(){const t=await fresh();const j=await api('/rest/v1/saves?select=data,updated_at&user_id=eq.'+S.id,{},t);return j&&j[0]||null}
async function cloudPut(d){const t=await fresh();await api('/rest/v1/saves?on_conflict=user_id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({user_id:S.id,data:d,updated_at:new Date().toISOString()})},t)}
const snap=()=>{try{return JSON.stringify(G.api.duLieuTong?G.api.duLieuTong():G.data)}catch(e){return null}};
async function push(force){if(window.__noSync||mode!=='cloud'||!S||busy)return;const j=snap();if(!j||(j===lastJ&&!force))return;busy=true;try{await cloudPut(JSON.parse(j));lastJ=j;st='Đã lưu online '+new Date().toLocaleTimeString();stT=Date.now()}catch(e){st='Lưu online lỗi: '+vn(e)}busy=false}
function vn(e){const m=String(e&&e.message||e),c=e&&e.code||'';
 if(/Failed to fetch|NetworkError|Load failed/i.test(m))return 'Không kết nối được máy chủ. Kiểm tra mạng, hoặc dự án Supabase có đang bị tạm dừng không.';
 if(c==='invalid_credentials'||/Invalid login/i.test(m))return 'Sai email hoặc mật khẩu.';
 if(c==='user_already_exists'||/already registered/i.test(m))return 'Email này đã đăng ký rồi.';
 if(c==='weak_password'||/at least/i.test(m))return 'Mật khẩu tối thiểu 6 ký tự.';
 if(m==='NOCONFIRM')return 'Supabase đang bật xác thực email. Vào Authentication → Providers → Email, tắt Confirm email.';
 if(c==='over_email_send_rate_limit'||/rate limit/i.test(m))return 'Thao tác quá nhanh, thử lại sau ít phút.';
 return m}
function css(){if(document.getElementById('g3d-auth-css'))return;const s=document.createElement('style');s.id='g3d-auth-css';
 s.textContent='#g3d-auth{position:fixed;inset:0;z-index:2147483000;background:#05070d;display:flex;align-items:center;justify-content:center;font-family:system-ui,Roboto,sans-serif;color:#fff;overflow:auto}#g3d-auth .c{width:min(92vw,420px);background:#141a29;border:1px solid #2a3350;border-radius:28px;padding:28px 22px;box-sizing:border-box;margin:auto}#g3d-auth h1{margin:0 0 6px;text-align:center;font-size:30px}#g3d-auth p.s{margin:0 0 18px;text-align:center;color:#9aa3b8}#g3d-auth input[type=email],#g3d-auth input[type=password],#g3d-auth input[type=text]{width:100%;box-sizing:border-box;margin:0 0 12px;padding:15px 16px;border-radius:18px;border:1px solid #333c58;background:#252a3a;color:#fff;font-size:18px;outline:none}#g3d-auth .pw{position:relative}#g3d-auth .pw b{position:absolute;right:14px;top:12px;font-size:22px;cursor:pointer;font-weight:400}#g3d-auth label.k{display:flex;gap:10px;align-items:center;margin:2px 0 12px;font-size:17px}#g3d-auth label.k input{width:22px;height:22px}#g3d-auth a{display:block;text-align:center;color:#6da2ff;margin:8px 0;font-size:17px;cursor:pointer}#g3d-auth button.m{width:100%;padding:16px;border:0;border-radius:18px;background:linear-gradient(135deg,#4f7fcf,#3a5f9f);color:#fff;font-size:20px;font-weight:700;margin:8px 0}#g3d-auth button.o{width:100%;padding:13px;border:1px solid #3a4565;border-radius:16px;background:#202638;color:#cfd6ea;font-size:16px;margin-top:8px}#g3d-auth .e{margin-top:10px;padding:13px 15px;border-radius:16px;background:#3a2230;border:1px solid #7a3a4d;color:#ffb4c0;font-size:16px;display:none}#g3d-auth .e.on{display:block}#g3d-auth .e.ok{background:#1f3a2c;border-color:#3a7a54;color:#b4ffd0}#g3d-me{position:fixed;left:2px;top:46%;z-index:2147482000;width:26px;height:26px;border-radius:13px;background:rgba(20,26,41,.45);color:#fff;font-size:14px;line-height:26px;text-align:center;user-select:none;-webkit-user-select:none}#g3d-pop{position:fixed;left:34px;top:40%;z-index:2147482001;background:#141a29;color:#fff;border:1px solid #2a3350;border-radius:14px;padding:12px;font:14px system-ui;min-width:210px;max-width:70vw}#g3d-pop button{width:100%;padding:10px;margin-top:8px;border:0;border-radius:10px;background:#3a5f9f;color:#fff;font-size:15px}#g3d-pop small{color:#9aa3b8;display:block;margin-top:6px;word-break:break-word}';
 document.head.appendChild(s)}
function gate(run,why){css();const ov=document.createElement('div');ov.id='g3d-auth';let reg=false;
 const last=rd(LE)||'';
 ov.innerHTML='<div class="c"><h1>Đăng nhập game</h1><p class="s">Đăng nhập để bắt đầu chơi</p><input id="ga-e" type="email" autocomplete="username" placeholder="Email"><div class="pw"><input id="ga-p" type="password" autocomplete="current-password" placeholder="Mật khẩu"><b id="ga-eye">👁</b></div><label class="k"><input id="ga-k" type="checkbox" checked>Nhớ tài khoản</label><a id="ga-f">Quên mật khẩu?</a><button class="m" id="ga-go">Đăng nhập</button><a id="ga-t">Chưa có tài khoản? Đăng ký</a><div class="e" id="ga-m"></div><button class="o" id="ga-off" style="display:none">Vào chơi offline (không lưu online)</button></div>';
 document.body.appendChild(ov);const $=id=>ov.querySelector('#'+id),em=$('ga-e'),pw=$('ga-p'),msg=$('ga-m');em.value=last;
 const say=(t,ok)=>{msg.textContent=t||'';msg.className='e'+(t?' on':'')+(ok?' ok':'')};
 const offBtn=()=>{$('ga-off').style.display='block'};
 if(why==='nocfg'){say('Chưa có file du-lieu/online.json (địa chỉ máy chủ). Chạy lệnh tạo file đó, hoặc vào chơi offline.');offBtn()}
 $('ga-eye').onclick=()=>{pw.type=pw.type==='password'?'text':'password'};
 $('ga-t').onclick=()=>{reg=!reg;$('ga-t').textContent=reg?'Đã có tài khoản? Đăng nhập':'Chưa có tài khoản? Đăng ký';$('ga-go').textContent=reg?'Đăng ký':'Đăng nhập';ov.querySelector('h1').textContent=reg?'Đăng ký tài khoản':'Đăng nhập game';pw.autocomplete=reg?'new-password':'current-password';say('')};
 $('ga-off').onclick=()=>{mode='local';ov.remove();go(run,true)};
 $('ga-f').onclick=async()=>{const e=em.value.trim();if(!e)return say('Nhập email trước.');if(!cfg)return say('Chưa cấu hình máy chủ.');try{await api('/auth/v1/recover',{method:'POST',body:JSON.stringify({email:e})});say('Đã gửi email đặt lại mật khẩu (nếu email tồn tại).',1)}catch(x){say(vn(x))}};
 $('ga-go').onclick=async()=>{const e=em.value.trim(),p=pw.value;if(!cfg)return say('Chưa cấu hình máy chủ.');if(!e||!p)return say('Nhập email và mật khẩu.');if(!/^\S+@\S+\.\S+$/.test(e))return say('Email chưa đúng.');
  const b=$('ga-go');b.disabled=true;say('Đang xử lý...',1);
  try{S=reg?await signUp(e,p):await signIn(e,p);wr(LE,e);if($('ga-k').checked)wr(LS,S);else wr(LS,null);ov.remove();if(isOwner(S.email))mode='local';go(run,false)}
  catch(x){S=null;say(vn(x));if(/kết nối/.test(vn(x)))offBtn()}b.disabled=false}};
window.__authFresh=()=>fresh();window.__authCfg=()=>cfg;
window.__authLogout=async()=>{try{await push(true)}catch(e){}wr(LS,null);S=null;location.reload()};
function pop(){let p=document.getElementById('g3d-pop');if(p){p.remove();return}p=document.createElement('div');p.id='g3d-pop';
 p.innerHTML='<b>Tài khoản</b><small>'+(S?S.email:'(chơi offline)')+'</small><small>'+(mode==='cloud'?(st||'Chưa lưu online'):'Dữ liệu chỉ lưu trên máy')+'</small><button id="g3d-lo">Đăng xuất / đổi tài khoản</button>';
 document.body.appendChild(p);p.querySelector('#g3d-lo').onclick=()=>{p.querySelector('#g3d-lo').textContent='Đang lưu...';window.__authLogout()}}
function addBtn(){if(document.getElementById('g3d-me'))return;css();const b=document.createElement('div');b.id='g3d-me';b.textContent='👤';b.onclick=pop;document.body.appendChild(b)}
async function go(run,off){let cloud=null,ok=!off&&mode==='cloud';
 if(ok){try{cloud=await cloudGet()}catch(e){ok=false;st='Offline: lần này không lưu online'}}
 window.__cloudAt=cloud&&cloud.updated_at||null;
 run(function(){if(!ok)return;const d=cloud&&cloud.data;
  if(d&&d.schema===2){Object.keys(d).forEach(k=>{G.data[k]=d[k]})}
  else if(!isOwner(S&&S.email)){try{delete G.data.sq12}catch(e){}}});
 if(ok){lastJ=snap();if(!cloud||window.__forcePush)lastJ=null;setInterval(()=>push(),20000);addEventListener('pagehide',()=>push());document.addEventListener('visibilitychange',()=>{if(document.hidden)push()});setTimeout(()=>push(),4000)}
 addBtn()}
window.__AUTH_BOOT=async function(run){
 let c;try{cfg=await loadCfg()}catch(e){return gate(run,'nocfg')}
 S=rd(LS);
 if(S&&S.rt){ if(isOwner(S.email)){mode='local';return go(run,true)}
  try{await fresh();return go(run,false)}catch(e){if(e.status&&e.status>=400&&e.status<500){S=null;wr(LS,null)}else return go(run,true)}}
 gate(run)};
})();
// END: world.auth.v1

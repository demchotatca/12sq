/* Bật bộ giải mã (sw.js) và đưa khoá cho nó. Khoá chỉ tài khoản được duyệt đọc được. */
window.__sqReady=async function(url,apikey,token){
 if(!('serviceWorker' in navigator)||!window.caches)throw Error('Trình duyệt này không mở được game. Hãy dùng Chrome, không dùng tab ẩn danh.');
 const r=await fetch(url+'/rest/v1/khoa_anh?select=k',{headers:{apikey,Authorization:'Bearer '+token}});
 if(!r.ok)throw Error('Không lấy được khoá ('+r.status+')');
 const rows=await r.json();if(rows[0])await (await caches.open('sq-key')).put('k',new Response(rows[0].k));
 try{const q=await fetch(url+'/rest/v1/admin_emails?select=email',{headers:{apikey:apikey,Authorization:'Bearer '+token}});window.__isAdmin=q.ok&&(await q.json()).length>0}catch(e){window.__isAdmin=false}
 await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;
 if(!navigator.serviceWorker.controller){
  await new Promise(res=>{navigator.serviceWorker.addEventListener('controllerchange',res,{once:true});setTimeout(res,4000)});
  if(!navigator.serviceWorker.controller){if(!sessionStorage.getItem('sq-rl')){sessionStorage.setItem('sq-rl','1');location.reload();await new Promise(()=>{})}throw Error('Chưa bật được bộ giải mã, tải lại trang.')}}
 sessionStorage.removeItem('sq-rl')};

/* Giải mã ảnh và code của kho kín ngay trên máy người chơi. File chưa mã hoá thì để nguyên. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const TYPE={png:'image/png',js:'text/javascript; charset=utf-8',json:'application/json',txt:'text/plain; charset=utf-8'};
let KEY=null,RAW='';
async function key(){const c=await caches.open('sq-key'),r=await c.match('k');if(!r)return null;const raw=await r.text();
 if(raw!==RAW){KEY=await crypto.subtle.importKey('raw',Uint8Array.from(atob(raw),x=>x.charCodeAt(0)),'AES-GCM',false,['decrypt']);RAW=raw}return KEY}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
 if(q.method!=='GET'||!u.hostname.endsWith('.supabase.co')||!u.pathname.startsWith('/storage/v1/object/'))return;
 e.respondWith(open(q,u))});
async function open(q,u){
 const r=await (q.mode==='no-cors'?fetch(q.url):fetch(q));
 if(!r.ok)return r;
 const b=new Uint8Array(await r.arrayBuffer()),type=TYPE[u.pathname.split('.').pop()]||r.headers.get('Content-Type')||'application/octet-stream';
 const head={'Content-Type':type,'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'};
 if(!(b[0]===83&&b[1]===81&&b[2]===69&&b[3]===49))return new Response(b,{headers:head});
 const k=await key();if(!k)return new Response('',{status:403});
 try{return new Response(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.subarray(4,16)},k,b.subarray(16)),{headers:head})}catch(err){return new Response('',{status:500})}}

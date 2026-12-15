/* Kho vật phẩm (chủ game) và Cửa hàng. Sửa đổi lưu ở bảng item_edits, áp cho mọi người. */
(function(){
const OWNER='khoapham1891@gmail.com';
const ST=[['atk','Tấn công'],['def','Phòng thủ'],['hp','Máu'],['jump','Nhảy %'],['lv','Cấp']];
const CATS=[['all','Tất cả'],['hat','Mũ, tóc'],['cloth','Quần áo'],['weapon','Vũ khí'],['wing','Cánh'],['ring','Nhẫn'],['pet','Thú cưng'],['potion','Thuốc'],['card','Thẻ'],['badge','Huy hiệu'],['other','Khác']];
const SN={hat:'Mũ',cloth:'Áo',weapon:'Vũ khí',wing:'Cánh',ring:'Nhẫn',misc:'Vật phẩm',pet:'Thú cưng',potion:'Thuốc'};
let NUM={},E={},last='',ov=null,mode='shop',cat='all',page=0,q='';
const isOwner=()=>window.__isAdmin===true;
const G12=()=>window.__gx;

async function rest(path,opt){const cfg=window.__authCfg(),tok=await window.__authFresh();opt=opt||{};
 const r=await fetch(cfg.url+'/rest/v1/'+path,Object.assign({},opt,{headers:Object.assign({apikey:cfg.key,Authorization:'Bearer '+tok,'Content-Type':'application/json'},opt.headers||{})}));
 if(!r.ok)throw Error(r.status);return r}

/* Một số icon trước đây xếp nhầm vào "Thẻ/Khác": thật ra là nhẫn, cánh, đồ phi hành (mã món giữ nguyên) */
const RING={1216:'Lông Phượng',1217:'Cổ Thần',1218:'Huyết Châu',1219:'Quỷ Vương',1220:'Kiếm Khách',1221:'Băng Nữ',1222:'Hỏa Quyền',1223:'Kim Cương',1224:'Hầu Vương',1225:'Dạ Hành',1280:'Sư Vương',1281:'Ẩn Giả',1282:'Thiền Sư',1283:'Hỏa Nữ'};
const WING={1300:['Cánh Bạch Vũ',40,6,4,90,18],1301:['Cánh Long Thần',45,8,5,120,20]};
const RIDE={7058:['Cân Đẩu Vân',30,4,2,60,20],7059:['Phi Kiếm Băng',35,8,2,60,18],7060:['Phong Hỏa Luân',40,10,2,70,18],7061:['Lá Phỉ Thúy',25,3,5,120,16]};
const CARD={2079:'Thẻ Chân Dung 1',2089:'Thẻ Chân Dung 2',2099:'Thẻ Chân Dung 3',2109:'Thẻ Chân Dung 4',1400:'Ấn Huyết Ma'};
function fix(i){if(i._f)return;i._f=1;const g=i.g,set=(slot,n,lv,atk,def,hp,jump,d)=>Object.assign(i,{slot,n,lv,atk,def,hp,jump,fdesc:d});
 if(RING[g]){const k=Object.keys(RING).indexOf(String(g));set('ring','Nhẫn '+RING[g],40+k,8+(k>>1),4+(k>>2),240+k*20,0,'Chiếc nhẫn mang linh khí '+RING[g]+'.')}
 else if(WING[g]){const w=WING[g];set('wing',w[0],w[1],w[2],w[3],w[4],w[5],'Đôi cánh quý, đeo vào lưng.')}
 else if(RIDE[g]){const w=RIDE[g];set('wing',w[0],w[1],w[2],w[3],w[4],w[5],'Đồ phi hành, mặc ở ô Cánh, đứng lên để bay.');i.ride=1}
 else if(CARD[g])i.n=CARD[g]}

window.__itemEdits=function(list){for(const i of list){fix(i);
  if(!i._b)i._b={n:i.n,lv:i.lv,atk:i.atk,def:i.def,hp:i.hp,jump:i.jump};
  Object.assign(i,i._b);delete i.desc;delete i.price;if(i.fdesc)i.desc=i.fdesc;
  const e=E[i.id];if(!e)continue;
  if(e.n)i.n=e.n;if(e.desc)i.desc=e.desc;if(e.price!=null)i.price=e.price;
  for(const [k] of ST)if(e[k]!=null)i[k]=e[k]}};

function applyAll(){const g=G12();if(!g)return;window.__itemEdits(g.items());const p=E.potion;g.CFG().potionPrice=p&&p.price!=null?Math.max(1,Math.round(p.price/10)):30}

async function load(){try{const rows=await(await rest('item_edits?select=id,data')).json();const s=JSON.stringify(rows);if(s===last)return false;last=s;E={};for(const r of rows)E[r.id]=r.data||{};applyAll();return true}catch(e){return false}}
window.__loadEdits=load;
setInterval(async()=>{if(G12()&&await load()&&ov&&!ov.querySelector('.g-form'))render()},30000);

const loai=i=>i.ride?'Cánh (phi hành)':i.slot==='misc'?(i.n.startsWith('Thẻ')?'Thẻ':i.n.startsWith('Huy Hiệu')?'Huy hiệu':'Vật phẩm'):i.slot==='hat'?'Mũ, tóc':i.slot==='cloth'?'Quần áo':SN[i.slot];
window.__loai=loai;
window.__itemDesc=function(i){if(!i.desc)return null;const s=ST.slice(0,4).filter(([k])=>i[k]).map(([k,n])=>n+' +'+i[k]);
 return [i.n+' — '+loai(i),'Loại: '+loai(i)+' · Cấp '+i.lv,i.desc,s.join(' · '),'Giá bán: '+window.__sell(i)+' vàng'].filter(Boolean).join('\n')};
window.__sell=function(it){const b=Math.max(1,it.lv*5);return it.price!=null?Math.min(b,Math.floor(it.price/2)):b};

/* ---- danh sách: đồ, thuốc, thú ---- */
function catOf(x){if(x.slot==='misc')return x.n0.startsWith('Thẻ')?'card':x.n0.startsWith('Huy Hiệu')?'badge':'other';return x.slot}
function entries(){const g=G12(),out=[];
 for(const i of g.items())out.push({id:i.id,slot:i.slot,n:i.n,n0:(i._b||i).n,lv:i.lv,it:i,price:i.price!=null?i.price:Math.max(10,i.lv*10),desc:i.desc});
 const mons=g.mons();for(const m of Object.keys(mons)){const e=E['pet:'+m]||{};out.push({id:'pet:'+m,slot:'pet',m,n:e.n||mons[m].n,n0:mons[m].n,price:e.price!=null?e.price:200*(mons[m].tier||1),desc:e.desc})}
 const p=E.potion||{};out.push({id:'potion',slot:'potion',n:p.n||'Bình máu ×10',n0:'Bình máu ×10',price:p.price!=null?p.price:300,desc:p.desc});
 for(const x of out){x.shop=(E[x.id]||{}).shop;if(x.shop==null)x.shop=x.id==='potion';x.cat=catOf(x)}
 return out}
const find=id=>entries().find(x=>x.id===id);
const owned=x=>{const d=G12().sd();return x.slot==='pet'?d.pets.some(p=>p.m===x.m):x.slot==='potion'?false:d.inv.includes(x.id)};

function give(x){const g=G12(),d=g.sd();
 if(x.slot==='potion')d.potions+=10;
 else if(x.slot==='pet'){if(!g.addPet(x.m))return 'Chuồng thú đã đầy'}
 else{d.inv.push(x.id);d.bag=Math.max(d.bag||0,Math.ceil(d.inv.length/6)*6)}
 g.saveNow();return ''}
function buy(x){const d=G12().sd();
 if(x.slot!=='potion'&&owned(x))return toast('Đã có rồi');
 if(d.gold<x.price)return toast('Chưa đủ vàng');
 const err=give(x);if(err)return toast(err);
 d.gold-=x.price;G12().saveNow();toast('Đã mua '+x.n);render()}
function takeOut(x){const d=G12().sd();d.inv=d.inv.filter(i=>i!==x.id);for(const k in d.chars){const eq=d.chars[k].eq;for(const s in eq)if(eq[s]===x.id)eq[s]=null}G12().saveNow()}

async function saveEdit(id,data){
 await rest('item_edits?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id,data,updated_at:new Date().toISOString()})});
 E[id]=data;last='';applyAll()}
async function resetEdit(id){await rest('item_edits?id=eq.'+encodeURIComponent(id),{method:'DELETE'});delete E[id];last='';applyAll()}

/* ---- giao diện ---- */
const el=(t,txt,cls)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const btn=(txt,fn,cls)=>{const b=el('button',txt,cls);b.onclick=fn;return b};
const CSS=`#g-ov{position:fixed;inset:0;z-index:2147483200;background:#0b0f1a;color:#fff;font:14px system-ui,sans-serif;overflow:auto;padding:8px 8px 40px;touch-action:pan-y}
#g-ov button,#g-ov input,#g-ov select,#g-ov textarea,#g-dl button,#g-dl input,#g-dl select,#g-dl textarea{font:inherit;color:#fff;background:#252c42;border:1px solid #3a4565;border-radius:10px;padding:9px 10px}
#g-ov .on,#g-dl .on{background:#4f7fcf}#g-ov .row,#g-dl .row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;align-items:center}
#g-ov .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
#g-ov .top{position:sticky;top:-8px;z-index:3;background:#0b0f1a;margin:-8px -8px 6px;padding:8px 8px 2px}
#g-ov .cell{content-visibility:auto;contain-intrinsic-size:auto 80px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px;font-size:11px;line-height:1.2;position:relative;word-break:break-word}
#g-ov .cell i{position:absolute;top:2px;right:4px;font-style:normal}
#g-dl{color:#fff;font:14px system-ui,sans-serif;position:fixed;inset:0;z-index:2147483300;background:#000b;display:flex;align-items:center;justify-content:center;padding:10px}
#g-dl>div{background:#161d30;border:1px solid #3a4565;border-radius:16px;padding:12px;width:min(94vw,420px);max-height:90vh;overflow:auto;display:flex;flex-direction:column;gap:8px}
#g-dl .g-form{display:flex;flex-direction:column;gap:8px}#g-dl .st{display:flex;gap:6px}#g-dl .st select{flex:1;min-width:0}#g-dl .st input{width:90px}
#g-dl label{display:flex;flex-direction:column;gap:3px;font-size:12px;color:#9fb0d8}#g-dl pre{white-space:pre-wrap;font:inherit;margin:0;color:#c9d4ee}
#g-dl input,#g-dl select,#g-dl textarea{width:100%;box-sizing:border-box;user-select:text;-webkit-user-select:text}
#g-toast{position:fixed;left:50%;bottom:30px;transform:translateX(-50%);z-index:2147483400;background:#000d;color:#fff;padding:9px 14px;border-radius:12px;font:14px system-ui}`;
function toast(t){const o=document.getElementById('g-toast');if(o)o.remove();const d=el('div',t);d.id='g-toast';document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
function icon(x,size){const g=G12();
 if(x.it)return g.itIcon(x.it,size);
 if(x.slot==='pet')return g.pCanvas({m:x.m,lv:1,xp:0,hg:100},size,true);
 const s=el('span','🧪');s.style.fontSize=size*.75+'px';return s}

function close(){if(ov){ov.remove();ov=null}closeDl();const g=G12();if(g)g.updHud()}
function closeDl(){const d=document.getElementById('g-dl');if(d)d.remove()}
function open(m){mode=m;page=0;q='';cat='all';
 if(!document.getElementById('g-css')){const s=el('style',CSS);s.id='g-css';document.head.appendChild(s)}
 if(ov)ov.remove();ov=el('div');ov.id='g-ov';document.body.appendChild(ov);
  render();load().then(c=>{if(c&&ov)render()})}

function render(){if(!ov)return;const d=G12().sd(),all=entries().filter(x=>mode==='kho'||x.shop),keep=ov.scrollTop;ov.textContent='';
 const top=el('div',null,'top');
 const h=el('div',null,'row');h.append(el('b',mode==='kho'?'📦 Kho vật phẩm':'🛒 Cửa hàng'),el('span','💰'+d.gold+' · 🧪'+d.potions));const x=btn('✕ Đóng',close);x.style.marginLeft='auto';h.append(x);top.append(h);
 const tabs=el('div',null,'row');for(const [k,n] of CATS){const c=all.filter(v=>k==='all'||v.cat===k).length;if(c)tabs.append(btn(n+' ('+c+')',()=>{cat=k;render();ov.scrollTop=0},cat===k?'on':''))}top.append(tabs);ov.append(top);
 const g=el('div',null,'grid');ov.append(g);
 const base=all.filter(v=>cat==='all'||v.cat===cat);NUM={};base.forEach((v,i)=>NUM[v.id]=i+1);
 for(const v of base){const c=btn('',()=>detail(v.id),'cell');c.dataset.id=v.id;c.append(icon(v,40),el('span',(NUM[v.id]?NUM[v.id]+'. ':'')+v.n));if(mode==='shop')c.append(el('span','💰'+v.price));if(mode==='kho'&&v.shop)c.append(el('i','🏪'));g.append(c)}
 if(!base.length)g.append(el('div',mode==='shop'?'Chưa có món nào trong cửa hàng.':'Không thấy.'));
 ov.scrollTop=keep}

function sheet(){closeDl();const o=el('div');o.id='g-dl';const bx=el('div');o.append(bx);o.onclick=e=>{if(e.target===o)closeDl()};document.body.appendChild(o);return bx}
function detail(id){const x=find(id);if(!x)return;const bx=sheet();
 const h=el('div',null,'row');h.append(icon(x,56),el('b',(NUM[id]?NUM[id]+'. ':'')+x.n));bx.append(h);
 let text;if(x.it)text=G12().itDesc(x.it).split('\n').slice(1).filter(l=>!l.startsWith('Giá bán')).join('\n')
 else text='Loại: '+(x.slot==='pet'?'Thú cưng':'Thuốc')+'\n'+(x.desc||(x.slot==='pet'?'Mua về vào chuồng ở cấp 1.':'10 bình thuốc, mỗi bình hồi '+G12().CFG().potion+' máu.'));
 bx.append(el('pre',text),el('div','Giá: '+x.price+' vàng'+(owned(x)?' · Đã có':'')));
 if(mode==='shop')bx.append(btn('Mua ('+x.price+' vàng)',()=>{buy(x);closeDl()},'on'));
 else{
  bx.append(btn(x.slot==='potion'?'🎒 Vào hành trang (10 bình)':'🎒 Vào hành trang',()=>{const err=give(x);if(err)toast(err);render()},'on'));
  if(x.it&&owned(x))bx.append(btn('Bỏ khỏi hành trang',()=>{takeOut(x);toast('Đã bỏ ra');render();detail(id)}));
  bx.append(btn(x.shop?'🏪 Gỡ khỏi cửa hàng':'🏪 Đưa vào cửa hàng ('+x.price+' vàng)',async()=>{try{await saveEdit(id,Object.assign({},E[id],{shop:!x.shop,price:x.price}));toast(x.shop?'Đã gỡ':'Đã đưa vào cửa hàng');render();detail(id)}catch(e){toast('Chưa lưu được lên server')}}));
  bx.append(btn('🏷 Đổi tên',async()=>{const n=prompt('Tên mới',x.n);if(!n||!n.trim()||n.trim()===x.n)return;try{await saveEdit(id,Object.assign({},E[id],{n:n.trim()}));toast('Đã đổi tên');render();detail(id)}catch(e){toast('Chưa lưu được lên server')}}));
  bx.append(btn('✏️ Sửa giá, mô tả, chỉ số',()=>edit(id)))}
 bx.append(btn('Đóng',closeDl))}

function edit(id){const x=find(id);if(!x)return;const bx=sheet(),f=el('div',null,'g-form');bx.append(el('b','Sửa: '+x.n),f);
 const field=(label,node)=>{const l=el('label',label);l.append(node);f.append(l);return node};
 const name=field('Tên',el('input'));name.value=x.n;
 const price=field(x.slot==='potion'?'Giá 10 bình (vàng)':'Giá bán trong cửa hàng (vàng)',el('input'));price.type='number';price.min=0;price.value=x.price;
 const desc=field('Mô tả (để trống là dùng mô tả gốc)',el('textarea'));desc.rows=3;desc.value=x.desc||'';
 const rows=el('div',null,'g-form');
 const addRow=(k,v)=>{const r=el('div',null,'st'),sel=el('select');for(const [key,n] of ST){const o=el('option',n);o.value=key;sel.append(o)}sel.value=k;const num=el('input');num.type='number';num.value=v;r.append(sel,num,btn('✕',()=>{num.value=0;if(k==='lv')num.value=1;r.hidden=true}));rows.append(r)};
 if(x.it&&x.slot!=='misc'){f.append(el('b','Chỉ số'),rows);for(const [k] of ST)if(x.it[k])addRow(k,x.it[k]);
  f.append(btn('+ Thêm chỉ số',()=>{const used=[...rows.querySelectorAll('.st:not([hidden]) select')].map(s=>s.value);addRow((ST.find(s=>!used.includes(s[0]))||ST[0])[0],1)}))}
 f.append(btn('💾 Lưu lên server',async()=>{
  const data=Object.assign({},E[id]);delete data.n;delete data.desc;
  if(name.value.trim()&&name.value.trim()!==x.n0)data.n=name.value.trim();
  if(desc.value.trim())data.desc=desc.value.trim();
  data.price=Math.max(0,Math.round(+price.value||0));data.shop=x.shop;
  for(const r of rows.querySelectorAll('.st')){const k=r.querySelector('select').value;if(r.hidden)data[k]=k==='lv'?1:0}
  for(const r of rows.querySelectorAll('.st')){if(!r.hidden)data[r.querySelector('select').value]=Math.round(+r.querySelector('input').value||0)}
  if(data.lv!=null)data.lv=Math.max(1,data.lv);
  try{await saveEdit(id,data);toast('Đã lưu');render();detail(id)}catch(e){toast('Chưa lưu được lên server')}},'on'));
 f.append(btn('↺ Về gốc',async()=>{try{await resetEdit(id);toast('Đã về gốc');render();detail(id)}catch(e){toast('Chưa lưu được lên server')}}));
 f.append(btn('← Quay lại',()=>detail(id)))}

window.__shop=()=>open('shop');
/* nối vào code game */
window.__shopFix=function(code){
 const hook="ITEM={};ITEMS.forEach(i=>ITEM[i.id]=i);",fn="function shopScreen(){";
 if(!code.includes(hook)||!code.includes(fn))return code;
 const api="window.__gx={sd:()=>sd(),items:()=>ITEMS,mons:()=>MONS,CFG:()=>CFG,itIcon:(a,b)=>itIcon(a,b),itDesc:i=>itDesc(i),pCanvas:(a,b,c)=>pCanvas(a,b,c),addPet:m=>addPet(m),updHud:()=>{try{if(W)updHud()}catch(e){}},saveNow:()=>{clearTimeout(saveT);flush()}};";
 return code.split(hook).join(hook+"window.__itemEdits&&window.__itemEdits(ITEMS);")
  .split(fn).join(api+fn+"if(window.__shop){window.__shop();return}")
  .split("function itDesc(i){").join("function itDesc(i){const own=window.__itemDesc&&window.__itemDesc(i);if(own)return own;const t=itDesc0(i).split('\\n');t.splice(1,0,'Loại: '+window.__loai(i)+(i.slot==='misc'?'':' · Cấp '+i.lv));return t.join('\\n')}function itDesc0(i){")
  .split("const fw=Math.floor(im.width/4),fh=im.height;").join("if(it.ride){const w=im.width/8,h=im.height,k=(air?4:0)+Math.floor(T*8)%4;c.save();c.translate(Math.round(x),Math.round(y));c.scale(face<0?-s:s,s);c.drawImage(im,k*w,0,w,h,-({7058:70,7059:106,7060:51,7061:115}[it.g]||w/2),-16,w,h);c.restore();return}const fw=Math.floor(im.width/4),fh=im.height;")
  .split("Math.max(1,it.lv*5)").join("(window.__sell?window.__sell(it):Math.max(1,it.lv*5))")
  .split("if(d.gotAll!==ITEMS.length&&ITEMS.length){").join("if(0){")
  .split("ui.style.setProperty('--bh',(80/dpr)+'px');ui.style.setProperty('--f3',(3/dpr)+'px');ui.style.setProperty('--f4',(4/dpr)+'px');").join("{if(!document.getElementById('sq-ui-fix')){const st=document.createElement('style');st.id='sq-ui-fix';st.textContent='#sq12-gauge{width:46%!important;top:0!important}#sq12-map{top:0!important}#sq12-bar{align-items:center!important;padding:0 3px!important}#sq12-sm{width:min(210px,58vw)!important}#sq12-sm div{font-size:calc(var(--f3,3px)*11)!important;padding:6px 8px!important;margin:1px 0!important}#sq12-bar button span{transform:scale(1.5)!important}#sq12-bar button{display:flex!important;align-items:center;justify-content:center;overflow:visible}#sq12-bar button span{transform-origin:center center!important;flex:none}#sq12-bar>span{flex:1;text-align:center;line-height:var(--bh)}#sq12-map{padding:3px 12px!important}#sq12-pad button{font-size:24px!important}#sq12-pad button.atk{font-size:30px!important}';document.head.appendChild(st)}ui.style.setProperty('--bh','26px');ui.style.setProperty('--f3',Math.min(4.5/dpr,1.9)+'px');ui.style.setProperty('--f4',Math.min(5/dpr,2.2)+'px')};")
  .split("{t:'🛠 Tool',sub:1,fn:tool},").join("...(window.__isAdmin===true?[{t:'🛠 Tool',sub:1,fn:tool}]:[]),")
  .split(",{t:'🛠 Tool',sub:1,fn:tool}])").join(",...(window.__isAdmin===true?[{t:'🛠 Tool',sub:1,fn:tool}]:[])])")
  .split("function sd(){let d=G.data.sq12;if(!d)d=G.data.sq12=fresh();").join("function sd(){let d=G.data.sq12;if(!d)d=G.data.sq12=fresh();if(window.__isAdmin===false&&!d.itemReset&&DB&&DB.start){d.itemReset=1;d.inv=DB.start.inv.slice();for(const k of Object.keys(d.chars||{}))d.chars[k].eq=Object.assign({},DB.start.eq)}")
  /* chi so pet: giap, mau cho chu khi xuat chien; chi mang khi danh */
  .split("if(pf){atk+=pf.lv*.35;hp+=pf.lv*3}").join("if(pf){atk+=pf.lv*.35;hp+=pf.lv*3}const po=d.petOn!=null&&d.pets&&d.pets[d.petOn];if(po&&po.hg>0){def+=pDef(po);hp+=pHp(po)}")
  .split("const pPow=p=>Math.round(6+p.lv*2.4+pForm(p)*6);").join("const pPow=p=>Math.round(6+p.lv*2.4+pForm(p)*6);const pDef=p=>Math.round(p.lv*.5+pForm(p)*2);const pHp=p=>p.lv*4;const pCrit=p=>5+pForm(p)*5;")
  .split("hurt(B.foe,pPow(p)*em,'#ffe27a');say(m.n+' tấn công!')").join("const cr=Math.random()*100<pCrit(p);hurt(B.foe,pPow(p)*em*(cr?1.5:1),'#ffe27a');say(m.n+(cr?' đánh chí mạng!':' tấn công!'))")
  .split("el('div','Tấn công khi xuất chiến: '+pPow(p)+' (mỗi 2 lượt)'),").join("el('div','Công: '+pPow(p)+' (đánh mỗi 2 lượt) · Chí mạng: '+pCrit(p)+'% (×1,5)'),el('div','Xuất chiến: +'+pDef(p)+' giáp, +'+pHp(p)+' máu cho chủ'),")
  .split("const fr=stFree(d,cc);\n S4.forEach(").join("box.append(Object.assign(el('div','⚔ Dame '+Math.round(ps.atk)+' · 🛡 Giáp '+Math.round(ps.def)+' · 💨 Né '+Math.round(ps.dodge)+'% · ✨ Chiêu ×'+ps.sdmg.toFixed(2)),{className:'msg'}),Object.assign(el('div','🔥 Nộ: đầy 100 thì đòn đánh ×2'),{className:'msg'}));const fr=stFree(d,cc);\n S4.forEach(")};
window.__khoBtn=function(){if(!isOwner()||document.getElementById('g-kho'))return;const b=el('button','📦');b.id='g-kho';b.title='Kho vật phẩm';b.style.cssText='position:fixed;left:76px;top:96px;z-index:2147482000;width:32px;height:32px;border:0;border-radius:16px;background:rgba(20,26,41,.75);font-size:17px;padding:0';b.onclick=()=>{if(G12())open('kho')};document.body.appendChild(b);const q=document.createElement('a');q.id='g-quai';q.href='quai.html';q.textContent='👾';q.title='Thư viện quái, NPC, pet';q.style.cssText='position:fixed;left:112px;top:96px;z-index:2147482000;width:32px;height:32px;border-radius:16px;background:rgba(20,26,41,.75);font-size:17px;line-height:32px;text-align:center;text-decoration:none';document.body.appendChild(q)};
/* menu game: nền đen, bấm nền để tắt */
(function(){let ov=null;const sync=()=>{const sm=document.getElementById('sq12-sm');if(sm&&!ov){ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:5';ov.onclick=()=>{const m=document.getElementById('sq12-sm');if(m)m.remove();ov.remove();ov=null};sm.parentNode.insertBefore(ov,sm)}else if(!sm&&ov){ov.remove();ov=null}};new MutationObserver(sync).observe(document.documentElement,{childList:true,subtree:true})})();
})();

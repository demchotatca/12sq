/* Kho vật phẩm (chủ game) và Cửa hàng. Sửa đổi lưu ở bảng item_edits, áp cho mọi người. */
(function(){
const OWNER='khoapham1891@gmail.com';
const ST=[['atk','Tấn công'],['def','Phòng thủ'],['hp','Máu'],['jump','Nhảy %'],['crit','Chí mạng %'],['pierce','Xuyên giáp %'],['dodge','Né %'],['reflect','Phản sát thương %'],['ls','Hút máu %'],['lv','Cấp']];
const CATS=[['all','Tất cả'],['hat','Mũ, tóc'],['cloth','Quần áo'],['weapon','Vũ khí'],['wing','Cánh'],['ring','Nhẫn'],['pet','Thú cưng'],['potion','Thuốc'],['use','Vật dụng'],['card','Thẻ'],['badge','Huy hiệu'],['other','Khác']];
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
const ICFIX={w806:'offline/82698',w5000:'offline/502098',w5027:'offline/500798',c3095:'offline/307598',c3111:'offline/309198',t900:'offline/92098',t4061:'offline/404198',t4070:'offline/405098'};
const POT={potion:{sh:0,f:'potions',n:'Bình máu nhỏ',hp:1,k:1},potionL:{sh:17,f:'potL',n:'Bình máu lớn',hp:1,k:3},potionM:{sh:1,f:'potM',n:'Bình mana nhỏ',mp:30},potionML:{sh:16,f:'potML',n:'Bình mana lớn',mp:100}};
const POTP={potion:300,potionL:800,potionM:400,potionML:1000};
const CONS={2:'Búa sắt',3:'Trứng thường',4:'Trứng hoa văn',5:'Trứng xanh',6:'Trứng rồng',7:'Sao x2 kinh nghiệm',8:'Bùa âm dương',9:'Ngọc vàng',10:'Ngọc đỏ',11:'Bùa đỏ',12:'Vỏ sò thần',13:'Lông vũ',14:'Vuốt thú',15:'Bí ngô',18:'Hỏa cầu',19:'Lôi cầu',20:'Thủy cầu',21:'Bông tuyết',22:'Hộp quà đỏ',23:'Tất đỏ',24:'Tất xanh',25:'Bao lì xì',26:'Quả dừa',27:'Anh đào',28:'Xoài',29:'Lê vàng',30:'Dưa xanh',31:'Mâm trái cây',32:'Bùa xanh',33:'Hộp quà tím',34:'Cánh vàng'};
window.__xpMul=2;
setInterval(()=>{const m=document.getElementById('sq12-sm');if(m)for(const r of m.children)if(r._lv)r._lv()},150);
window.__pvClick=el=>()=>{const c=el.querySelector('canvas');if(!c)return;const T=performance.now()/1000;c.__loop=!c.__loop;c.__a={r:1,t:T,d:1.3}};
window.__pAv=function(p,sz,still,el,img,MAN){const c=el('canvas');c.width=c.height=sz;c.style.cssText='width:'+sz+'px;height:'+sz+'px;image-rendering:pixelated';const g=c.getContext('2d');g.imageSmoothingEnabled=false;const m=MAN.mons[p.m];let bb=null,n=0;
 const bbox=im=>{const t=document.createElement('canvas');t.width=m.cw;t.height=m.ch;const x=t.getContext('2d');x.drawImage(im,0,0,m.cw,m.ch,0,0,m.cw,m.ch);const d=x.getImageData(0,0,m.cw,m.ch).data;let x0=m.cw,y0=m.ch,x1=0,y1=0;for(let j=0;j<m.ch;j++)for(let i=0;i<m.cw;i++)if(d[(j*m.cw+i)*4+3]>20){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}return x1>=x0?[x0,y0,x1-x0+1,y1-y0+1]:[0,0,m.cw,m.ch]};
 const go=()=>{if(!m)return;const im=img('hoalu/m_'+p.m);if(!im||!im.width){if(n++<60)setTimeout(go,150);return}if(!bb)bb=bbox(im);const f=still?0:Math.floor(performance.now()/1000*3)%m.n[0],k=Math.min((sz-4)/bb[2],(sz-4)/bb[3]),dw=bb[2]*k,dh=bb[3]*k;g.clearRect(0,0,sz,sz);g.drawImage(im,f*m.cw+bb[0],bb[1],bb[2],bb[3],Math.round((sz-dw)/2),Math.round((sz-dh)/2),dw,dh);if(!still&&c.isConnected)setTimeout(go,300)};go();return c};
const _ap=setInterval(()=>{if(G12()){clearInterval(_ap);applyAll()}},500);
window.__addItems=function(list){for(const k of Object.keys(CONS)){const id='u'+k;if(list.some(x=>x.id===id))continue;list.push({id,slot:'misc',g:900000+(+k),n:CONS[k],lv:1,atk:0,def:0,hp:0,jump:0,sh:+k,desc:k==='7'?'Đang bật: mọi trận nhận gấp đôi kinh nghiệm (x2 EXP).':'Vật phẩm sưu tầm.'})}};
window.__pots=function(d){const g=G12(),cf=g?g.CFG():{potion:40},o={};for(const id of Object.keys(POT)){const p=POT[id],e=E[id]||{};o[id]={name:e.n||p.n,sh:p.sh,hp:p.hp?Math.round((cf.potion||40)*p.k):0,mp:p.mp||0,n:()=>d[p.f]||0,dec:()=>{d[p.f]=(d[p.f]||0)-1}}}return o};
window.__potMenu=function(d,mine,B,cl,skill){const P=window.__pots(d),out=[];for(const id of Object.keys(P)){const p=P[id],n=p.n();out.push({t:p.name+' ×'+n,i:window.__shIcon&&0,live:()=>!(B.turn==='me'&&!B.busy&&!B.over)||B.usedPotion||p.n()<1||(p.hp?B.me.hp>=B.me.max:B.me.mp>=100),fn:()=>{cl();skill(id)}})}return out};
window.__shIcon=function(k,s,img,IMG,el){const sz=(s||36)+'px',c=el('canvas');c.width=32;c.height=32;c.style.cssText='width:'+sz+';height:'+sz+';image-rendering:pixelated';const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 const draw=()=>{const a=img('offline/30099');if(a&&a.width){g.clearRect(0,0,32,32);g.drawImage(a,(k%16)*32,((k/16)|0)*32,32,32,0,0,32,32);return 1}return 0};
 if(!draw()){let n=0;const t=setInterval(()=>{if(draw()||++n>400)clearInterval(t)},120)}return c};
function fix(i){if(i._f)return;i._f=1;if(ICFIX[i.id])i.ic=ICFIX[i.id];const g=i.g,set=(slot,n,lv,atk,def,hp,jump,d)=>Object.assign(i,{slot,n,lv,atk,def,hp,jump,fdesc:d});
 if(RING[g]){const k=Object.keys(RING).indexOf(String(g));set('ring','Nhẫn '+RING[g],40+k,8+(k>>1),4+(k>>2),240+k*20,0,'Chiếc nhẫn mang linh khí '+RING[g]+'.')}
 else if(WING[g]){const w=WING[g];set('wing',w[0],w[1],w[2],w[3],w[4],w[5],'Đôi cánh quý, đeo vào lưng.')}
 else if(RIDE[g]){const w=RIDE[g];set('wing',w[0],w[1],w[2],w[3],w[4],w[5],'Đồ phi hành, mặc ở ô Cánh, đứng lên để bay.');i.ride=1}
 else if(CARD[g])i.n=CARD[g]}

window.__itemEdits=function(list){for(const i of list){fix(i);
  if(!i._b)i._b={n:i.n,lv:i.lv,atk:i.atk,def:i.def,hp:i.hp,jump:i.jump};
  Object.assign(i,i._b);i.crit=i.pierce=i.dodge=i.reflect=i.ls=0;i.gender=null;delete i.desc;delete i.price;if(i.fdesc)i.desc=i.fdesc;
  const e=E[i.id];if(!e)continue;
  if(e.n)i.n=e.n;if(e.desc)i.desc=e.desc;if(e.price!=null)i.price=e.price;
  for(const [k] of ST)if(e[k]!=null)i[k]=e[k];if(e.gender)i.gender=e.gender}
 try{const me=window.__mapItemEff?window.__mapItemEff(list):{};for(const i of list){const m=me[i.id];if(!m)continue;const e=E[i.id]||{},f=MIF[i.slot](m.lv);if(e.lv==null)i.lv=m.lv;for(const k in f)if(e[k]==null)i[k]=f[k]}}catch(_){}};
const MIL=[['weapon',1],['cloth',2],['ring',4],['hat',5]];
const MIF={weapon:L=>({atk:Math.round(2+1.5*L),crit:Math.min(25,Math.round(1+L*.1)),pierce:Math.min(20,Math.round(L*.06))}),cloth:L=>({def:Math.round(2+.9*L),hp:Math.round(10+7*L),dodge:Math.min(15,Math.round(L*.06)),reflect:Math.min(15,Math.round(L*.05))}),ring:L=>({atk:Math.round(1+.45*L),hp:Math.round(5+4*L),ls:Math.min(12,Math.round(L*.04))}),hat:L=>({def:Math.round(1+.6*L),hp:Math.round(5+4*L),dodge:Math.min(10,Math.round(L*.04))})};
window.__mapItemEff=function(list){const A=window.__areaLib?window.__areaLib():[];if(!A.length)return {};const M=window.__mapItems||{},out={},used=new Set();
 for(const [sl,b] of MIL){const pool=list.filter(i=>i.slot===sl).sort((x,y)=>((x._b||x).lv-(y._b||y).lv)||(x.g-y.g));
  A.forEach((a,n)=>{const c=M[a.id]&&M[a.id][sl];let id=c&&c.id&&list.some(i=>i.id===c.id)?c.id:null;
   if(!id&&pool.length){let k=Math.round(n*(pool.length-1)/Math.max(1,A.length-1));while(k<pool.length-1&&used.has(pool[k].id))k++;id=pool[k].id}
   if(id){used.add(id);out[id]={area:a.id,slot:sl,lv:c&&c.lv>0?c.lv|0:b+10*n}}})}
 return out};
window.__mapItemF=(sl,L)=>MIF[sl]?MIF[sl](L):{};
window.__mapItemFor=function(aid){const g=G12(),l=g&&g.items?g.items():[],me=window.__mapItemEff(l),o={};for(const id in me)if(me[id].area===aid)o[me[id].slot]={id,lv:me[id].lv};return o};

function applyNames(g){try{const m=g.mons();for(const k of Object.keys(m)){const e=E['pet:'+k];if(m[k]._n0==null)m[k]._n0=m[k].n;m[k].n=e&&e.n?e.n:m[k]._n0}
 const nd=g.npcdef&&g.npcdef();if(nd)for(const k of Object.keys(nd)){const e=E['npc:'+(nd[k].spr||k)];if(nd[k]._n0==null)nd[k]._n0=nd[k].name;nd[k].name=e&&e.n?e.n:nd[k]._n0}}catch(e){}}
function applyAll(){const g=G12();if(!g)return;window.__itemEdits(g.items());applyNames(g);const p=E.potion;g.CFG().potionPrice=p&&p.price!=null?Math.max(1,Math.round(p.price/10)):30}

async function load(){try{const rows=await(await rest('item_edits?select=id,data')).json();const s=JSON.stringify(rows);if(s===last)return false;last=s;E={};for(const r of rows)E[r.id]=r.data||{};window.__skUrl=E.skicons&&E.skicons.png?'data:image/png;base64,'+E.skicons.png:null;window.__quests=E.quests&&Array.isArray(E.quests.list)?E.quests.list:null;window.__mapMons=E.map_mons&&typeof E.map_mons==='object'?E.map_mons:null;window.__mapReq=E.map_req&&typeof E.map_req==='object'?E.map_req:null;window.__quests2=E.quests2&&typeof E.quests2==='object'?E.quests2:null;window.__npcs2=E.npcs2&&typeof E.npcs2==='object'?E.npcs2:null;window.__mapItems=E.map_items&&typeof E.map_items==='object'?E.map_items:null;window.__baseLook=E.base_look&&typeof E.base_look==='object'?E.base_look:null;window.__dropCfg=E.drop_cfg&&typeof E.drop_cfg==='object'?E.drop_cfg:null;applyAll();return true}catch(e){return false}}
window.__loadEdits=load;
let touching=0,pend=0;document.addEventListener('pointerdown',()=>{touching=1},true);document.addEventListener('pointerup',()=>{touching=0;if(pend){pend=0;setTimeout(()=>{if(ov&&!ov.querySelector('.g-form')&&!document.getElementById('g-dl'))render()},60)}},true);document.addEventListener('pointercancel',()=>{touching=0},true);
function softRender(){if(touching){pend=1;return}if(ov&&!ov.querySelector('.g-form')&&!document.getElementById('g-dl'))render()}
setInterval(async()=>{if(isOwner()&&G12()&&await load())softRender()},30000);

const loai=i=>i.ride?'Cánh (phi hành)':i.slot==='misc'?(i.n.startsWith('Thẻ')?'Thẻ':i.n.startsWith('Huy Hiệu')?'Huy hiệu':'Vật phẩm'):i.slot==='hat'?'Mũ, tóc':i.slot==='cloth'?'Quần áo':SN[i.slot];
window.__loai=loai;
window.__itemDesc=function(i){if(!i.desc)return null;const s=ST.slice(0,4).filter(([k])=>i[k]).map(([k,n])=>n+' +'+i[k]);
 return [i.n+' — '+loai(i),'Loại: '+loai(i)+' · Cấp '+i.lv,i.desc,s.join(' · '),'Giá bán: '+window.__sell(i)+' ken'].filter(Boolean).join('\n')};
window.__sell=function(it){const b=Math.max(1,it.lv*5);return it.price!=null?Math.min(b,Math.floor(it.price/2)):b};

/* ---- danh sách: đồ, thuốc, thú ---- */
function catOf(x){if(x.it&&x.it.sh!=null)return 'use';if(x.slot==='misc')return x.n0.startsWith('Thẻ')?'card':x.n0.startsWith('Huy Hiệu')?'badge':'other';return x.slot}
function entries(){const g=G12(),out=[];
 for(const i of g.items())out.push({id:i.id,slot:i.slot,n:i.n,n0:(i._b||i).n,lv:i.lv,it:i,price:i.price!=null?i.price:Math.max(10,i.lv*10),desc:i.desc});
 const mons=g.mons();for(const m of Object.keys(mons)){const e=E['pet:'+m]||{};out.push({id:'pet:'+m,slot:'pet',m,n:e.n||mons[m].n,n0:mons[m].n,price:e.price!=null?e.price:200*(mons[m].tier||1),desc:e.desc})}
 for(const id of Object.keys(POT)){const p=E[id]||{};out.push({id:id,slot:'potion',n:p.n||POT[id].n,n0:POT[id].n,price:p.price!=null?p.price:POTP[id],desc:p.desc})}
 for(const x of out){x.shop=(E[x.id]||{}).shop;if(x.shop==null)x.shop=x.id==='potion';x.cat=catOf(x)}
 return out}
const find=id=>entries().find(x=>x.id===id);
const owned=x=>{const d=G12().sd();return x.slot==='pet'?d.pets.some(p=>p.m===x.m):x.slot==='potion'?false:d.inv.includes(x.id)};

function give(x){const g=G12(),d=g.sd();
 if(x.slot==='potion')d[POT[x.id].f]=(d[POT[x.id].f]||0)+10;
 else if(x.slot==='pet'){if(!g.addPet(x.m))return 'Chuồng thú đã đầy'}
 else{d.inv.push(x.id);d.bag=Math.max(d.bag||0,Math.ceil(d.inv.length/6)*6)}
 g.saveNow();refreshBag();return ''}
function buy(x){const d=G12().sd();
 if(x.slot!=='potion'&&owned(x))return toast('Đã có rồi');
 if((d.ken||0)<x.price)return toast('Chưa đủ ken');
 const err=give(x);if(err)return toast(err);
 d.ken-=x.price;G12().saveNow();toast('Đã mua '+x.n);render()}
function refreshBag(){const g=G12();try{if(g&&g.bag&&document.getElementById('sq12-tabs'))g.bag()}catch(e){}}

async function saveEdit(id,data){
 await rest('item_edits?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id,data,updated_at:new Date().toISOString()})});
 E[id]=data;last='';applyAll()}
async function resetEdit(id){await rest('item_edits?id=eq.'+encodeURIComponent(id),{method:'DELETE'});delete E[id];last='';applyAll()}

/* ---- giao diện ---- */
const el=(t,txt,cls)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e};
const btn=(txt,fn,cls)=>{const b=el('button',txt,cls);b.onclick=fn;return b};
const CSS=`#g-ov{position:fixed;inset:0;z-index:2147483200;background:#0b0f1a;color:#fff;font:14px system-ui,sans-serif;overflow:hidden;padding:6px;box-sizing:border-box}
#g-ov .frame{height:100%;box-sizing:border-box;border:3px solid #3b82f0;box-shadow:0 0 0 2px #9a63f0;border-radius:6px;display:flex;flex-direction:column;overflow:hidden;background:#0f1424}
#g-ov .body{flex:1;min-height:0;overflow-y:auto;padding:8px 8px calc(96px + env(safe-area-inset-bottom,0px));touch-action:pan-y}
#g-ov .body::-webkit-scrollbar{width:10px}#g-ov .body::-webkit-scrollbar-track{background:#1a2238}#g-ov .body::-webkit-scrollbar-thumb{background:#4f7fcf;border-radius:5px}
#g-ov button,#g-ov input,#g-ov select,#g-ov textarea,#g-dl button,#g-dl input,#g-dl select,#g-dl textarea{font:inherit;color:#fff;background:#252c42;border:1px solid #3a4565;border-radius:10px;padding:9px 10px}
#g-ov .on,#g-dl .on{background:#4f7fcf}#g-ov .row,#g-dl .row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;align-items:center}
#g-ov .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
#g-ov .top .row button{padding:6px 9px;font-size:13px}
#g-ov .top .row{gap:5px;margin:6px 0}
#g-ov .top{flex:none;background:#0f1424;padding:6px 8px 0;border-bottom:1px solid #2a3350}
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
 if(x.slot==='potion')return g.itIcon({sh:POT[x.id].sh},size);
 const s=el('span','🧪');s.style.fontSize=size*.75+'px';return s}

function close(){if(ov){ov.remove();ov=null}closeDl();const g=G12();if(g)g.updHud();refreshBag()}
function closeDl(){const d=document.getElementById('g-dl');if(d)d.remove()}
function open(m){mode=m;page=0;q='';cat='all';
 if(!document.getElementById('g-css')){const s=el('style',CSS);s.id='g-css';document.head.appendChild(s)}
 if(ov)ov.remove();ov=el('div');ov.id='g-ov';document.body.appendChild(ov);
  render();load().then(c=>{if(c)softRender()})}

function render(reset){if(!ov)return;const all=entries().filter(x=>mode==='kho'||x.shop),sc=ov.querySelector('.body'),keep=sc&&!reset?sc.scrollTop:0;ov.textContent='';
 const fr=el('div',null,'frame');ov.append(fr);
 const top=el('div',null,'top');
 const h=el('div',null,'row');h.append(el('b',mode==='kho'?'📦 Kho vật phẩm':'🛒 Cửa hàng'));const x=btn('✕ Đóng',close);x.style.cssText='margin-left:auto;padding:12px 18px;font-size:15px;min-height:44px';h.append(x);top.append(h);
 const tabs=el('div',null,'row');for(const [k,n] of CATS){const c=all.filter(v=>k==='all'||v.cat===k).length;if(c)tabs.append(btn(n+' ('+c+')',()=>{cat=k;render(true)},cat===k?'on':''))}top.append(tabs);fr.append(top);
 const body=el('div',null,'body');fr.append(body);
 const g=el('div',null,'grid');body.append(g);
 const base=all.filter(v=>cat==='all'||v.cat===cat);NUM={};base.forEach((v,i)=>NUM[v.id]=i+1);
 for(const v of base){const c=btn('',()=>detail(v.id),'cell');c.dataset.id=v.id;c.append(icon(v,40),el('span',(NUM[v.id]?NUM[v.id]+'. ':'')+v.n));if(mode==='shop')c.append(el('span',v.price+' ken'));if(mode==='kho'&&v.shop)c.append(el('i','🏪'));g.append(c)}
 if(!base.length)g.append(el('div',mode==='shop'?'Chưa có món nào trong cửa hàng.':'Không thấy.'));
 body.scrollTop=keep}

function sheet(){closeDl();const o=el('div');o.id='g-dl';const bx=el('div');o.append(bx);o.onclick=e=>{if(e.target===o)closeDl()};document.body.appendChild(o);return bx}
function detail(id){const x=find(id);if(!x)return;const bx=sheet();
 const h=el('div',null,'row');h.append(icon(x,56),el('b',(NUM[id]?NUM[id]+'. ':'')+x.n));bx.append(h);
 let text;if(x.it)text=G12().itDesc(x.it).split('\n').slice(1).filter(l=>!l.startsWith('Giá bán')).join('\n')
 else text='Loại: '+(x.slot==='pet'?'Thú cưng':'Thuốc')+'\n'+(x.desc||(x.slot==='pet'?'Mua về vào chuồng ở cấp 1.':(()=>{const p=window.__pots(G12().sd())[x.id];return 'Vào hành trang được 10 bình. Mỗi bình hồi '+(p.hp?p.hp+' máu':p.mp+' mana')+' trong trận (mỗi trận dùng 1 lần).'})()));
 bx.append(el('pre',text),el('div','Giá: '+x.price+' ken'));
 if(mode==='shop')bx.append(btn('Mua ('+x.price+' ken)',()=>{buy(x);closeDl()},'on'));
 else{
  bx.append(btn(x.slot==='potion'?'🎒 Vào hành trang (10 bình)':'🎒 Vào hành trang',()=>{const err=give(x);toast(err||('Đã thêm '+x.n+(x.slot==='potion'?' ×10':'')+' vào hành trang'))},'on'));
  bx.append(btn(x.shop?'🏪 Gỡ khỏi cửa hàng':'🏪 Đưa vào cửa hàng ('+x.price+' ken)',async()=>{try{await saveEdit(id,Object.assign({},E[id],{shop:!x.shop,price:x.price}));toast(x.shop?'Đã gỡ':'Đã đưa vào cửa hàng');render();detail(id)}catch(e){toast('Chưa lưu được lên server')}}));
  bx.append(btn('🏷 Đổi tên',async()=>{const n=prompt('Tên mới',x.n);if(!n||!n.trim()||n.trim()===x.n)return;try{await saveEdit(id,Object.assign({},E[id],{n:n.trim()}));toast('Đã đổi tên');render();detail(id)}catch(e){toast('Chưa lưu được lên server')}}));
  bx.append(btn('✏️ Sửa giá, mô tả, chỉ số',()=>edit(id)))}
 bx.append(btn('Đóng',closeDl))}

function edit(id){const x=find(id);if(!x)return;const bx=sheet(),f=el('div',null,'g-form');bx.append(el('b','Sửa: '+x.n),f);
 const field=(label,node)=>{const l=el('label',label);l.append(node);f.append(l);return node};
 const name=field('Tên',el('input'));name.value=x.n;
 const price=field(x.slot==='potion'?'Giá 10 bình (ken)':'Giá bán trong cửa hàng (ken)',el('input'));price.type='number';price.min=0;price.value=x.price;
 const desc=field('Mô tả (để trống là dùng mô tả gốc)',el('textarea'));desc.rows=3;desc.value=x.desc||'';
 const rows=el('div',null,'g-form');
 const addRow=(k,v)=>{const r=el('div',null,'st'),sel=el('select');for(const [key,n] of ST){const o=el('option',n);o.value=key;sel.append(o)}sel.value=k;const num=el('input');num.type='number';num.value=v;r.append(sel,num,btn('✕',()=>{num.value=0;if(k==='lv')num.value=1;r.hidden=true}));rows.append(r)};
 let gsel=null;if(x.it&&x.slot==='cloth'){gsel=field('Giới tính',el('select'));for(const [v,t] of [['','Cả nam và nữ'],['m','Chỉ nam'],['f','Chỉ nữ']]){const o=el('option',t);o.value=v;gsel.append(o)}gsel.value=x.it.gender||''}
 if(x.it&&x.slot!=='misc'){f.append(el('b','Chỉ số'),rows);for(const [k] of ST)if(x.it[k])addRow(k,x.it[k]);
  f.append(btn('+ Thêm chỉ số',()=>{const used=[...rows.querySelectorAll('.st:not([hidden]) select')].map(s=>s.value);addRow((ST.find(s=>!used.includes(s[0]))||ST[0])[0],1)}))}
 f.append(btn('💾 Lưu lên server',async()=>{
  const data=Object.assign({},E[id]);delete data.n;delete data.desc;
  if(name.value.trim()&&name.value.trim()!==x.n0)data.n=name.value.trim();
  if(desc.value.trim())data.desc=desc.value.trim();
  data.price=Math.max(0,Math.round(+price.value||0));data.shop=x.shop;if(gsel){if(gsel.value)data.gender=gsel.value;else delete data.gender}
  for(const r of rows.querySelectorAll('.st')){const k=r.querySelector('select').value;if(r.hidden)data[k]=k==='lv'?1:0}
  for(const r of rows.querySelectorAll('.st')){if(!r.hidden)data[r.querySelector('select').value]=Math.round(+r.querySelector('input').value||0)}
  if(data.lv!=null)data.lv=Math.max(1,data.lv);
  try{await saveEdit(id,data);toast('Đã lưu');render();detail(id)}catch(e){toast('Chưa lưu được lên server')}},'on'));
 f.append(btn('↺ Về gốc',async()=>{try{await resetEdit(id);toast('Đã về gốc');render();detail(id)}catch(e){toast('Chưa lưu được lên server')}}));
 f.append(btn('← Quay lại',()=>detail(id)))}

window.__shop=()=>open('shop');
/* nối vào code game */
/* ===== chỉnh trận cờ / bảng thắng thua / bảng tuyệt chiêu (chạy trong phạm vi code game) ===== */
function __frame4(p){for(let i=0;i<4;i++){const c=document.createElement('canvas');c.width=c.height=15;c.className='cn';c.style.cssText='position:absolute;width:30px;height:30px;image-rendering:pixelated;pointer-events:none;z-index:3;'+['left:-5px;top:-5px','right:-5px;top:-5px;transform:scaleX(-1)','left:-5px;bottom:-5px;transform:scaleY(-1)','right:-5px;bottom:-5px;transform:scale(-1,-1)'][i];const paint=()=>{const im=img('_corner');if(im&&im.width){const g=c.getContext('2d');g.clearRect(0,0,15,15);g.drawImage(im,0,0);return 1}};if(!paint()){const t=setInterval(()=>{if(paint()||!c.isConnected)clearInterval(t)},200);try{preload(['_corner'])}catch(e){}}p.append(c)}}
function __areaRefresh(){if(!W||!AR||!ui||B||W.dlgOpen||W.gateBusy)return false;const d=sd();d.wx=W.px;d.wy=W.py;const id=AR.id;AR=null;W=null;enterWorld(false,undefined);return true}
function __mmDefaults(){const out={},ids=['9038','9022','9001'];DB.areas.forEach((a,n)=>{const lv=[1+10*n,5+10*n,10+10*n];const pool=(a.mons&&a.mons.length)?a.mons:ids,m=pool.length,pk=[pool[0],pool[Math.floor(m/2)],pool[m-1]].filter((x,i,r)=>r.indexOf(x)===i);out[a.id]=pk.map((id,i)=>({id,lv:lv[i]}))});return out}
function __wearErr(d,it){if(it.slot==='cloth'&&it.gender&&it.gender!==d.gender)return 'Đồ này chỉ dành cho '+(it.gender==='m'?'nam':'nữ');if(!d.toolWear&&d.level<it.lv)return 'Cần đạt cấp '+it.lv+' để mặc';return ''}
function __ensureVar(id){if(typeof id!=='string'||ITEM[id]||id.indexOf('~')<0)return;const [b,p]=id.split('~'),base=ITEM[b];if(!base)return;const k=1+(+p||0)/100,o=Object.create(base),g=(f)=>({get:()=>Math.round((base[f]||0)*k)});Object.defineProperties(o,{id:{value:id},atk:g('atk'),def:g('def'),hp:g('hp'),n:{get:()=>base.n+' ['+((+p||0)>=0?'+':'')+(+p||0)+'%]'},isVar:{value:1}});ITEM[id]=o}
function __mapDrop(d){try{const R=window.__dropCfg&&typeof window.__dropCfg.rate==='number'?window.__dropCfg.rate:8;if(Math.random()*100>=R)return '';const k=window.__mapItemFor?window.__mapItemFor(d.area):{},sl=Object.keys(k);if(!sl.length)return '';if(d.inv.length>=bagCap(d))return ' · Túi đầy, đồ rơi mất';const e=k[sl[Math.random()*sl.length|0]];const pct=Math.floor(Math.random()*21)-10,id=e.id+'~'+pct;ensureVar(id);if(!ITEM[id])return '';d.inv.push(id);return ' · Nhận '+ITEM[id].n}catch(x){return ''}}
function __baseC(g){const b=window.__baseLook;return (b&&b[g])||'c710'}
function __wearFix(){try{const d=sd(),c=ch(d);for(const k of Object.keys(c.eq)){const it=c.eq[k]&&ITEM[c.eq[k]];if(it&&wearErr(d,it))c.eq[k]=null}save()}catch(e){}}
function __exs(d){const c=ch(d),o={crit:0,pierce:0,dodge:0,reflect:0,ls:0};for(const id of Object.values(c.eq)){const it=id&&ITEM[id];if(it)for(const k in o)o[k]+=it[k]||0}return o}
function __mmKit(aid){try{const d=sd(),c=ch(d),k=window.__mapItemFor?window.__mapItemFor(aid):{};let ch2=0;for(const sl in k){const it=ITEM[k[sl].id];if(it&&!c.eq[sl]&&d.level>=it.lv&&d.inv.includes(it.id)&&!wearErr(d,it)){c.eq[sl]=it.id;ch2=1}}if(ch2){save()}}catch(e){}}
function __mmList(aid){const M=window.__mapMons;return(M&&Array.isArray(M[aid])&&M[aid].length?M[aid]:(window.__mmD||(window.__mmD=mmDefaults()))[aid])||[]}
function __mmPick(i){if(!AR)return null;const L=mmList(AR.id).filter(q=>MONS[q.id]);return L.length?{id:L[i%L.length].id,lv:Math.max(1,L[i%L.length].lv|0)}:null}

const __QNS=[{"a": "Nữ binh Thu Mạnh", "b": "Cụ Tư Lúa", "bt": "granny", "prob": "Từ ngày loạn mười hai sứ quân, quái vật tràn ra đồng ruộng quanh kinh đô, dân không dám ra gặt lúa.", "twist": "Quái ở đây mạnh lên mỗi đêm. Muốn giữ được Hoa Lư, cậu cần trang bị tử tế.", "secret": "Hỏa Long Châu của Cờ Lau đã vỡ thành mười lăm mảnh, mỗi vùng giữ một mảnh. Quái vật sinh ra từ những mảnh vỡ ấy.", "end": "Trạm canh Hoa Lư đã vững. Cụ Tư dặn: hãy đi tìm mảnh Châu ở Bình Kiều, nơi Ngô Xương Xí đóng quân.", "side": {"c": "Trưởng làng Bảo", "cs": "merchant", "ct": "elder", "d": "Bé Tiến", "ds": "lien", "dt": "child", "thing": "bị quái bắt vào hang sau đồng từ chiều qua", "plead": "Dân làng chỉ dám đứng ngoài khóc.", "done": "Cảm ơn anh đã cứu em! Lúc ở trong hang, em nghe bọn quái nhắc đến một mảnh Châu gì đó. Anh nhớ báo trưởng làng nhé."}}, {"a": "Nữ binh Bình An", "b": "Bé Tí", "bt": "lien", "prob": "Quân của Ngô Xương Xí bỏ đi, quái vật chiếm luôn cầu Bình Kiều, thương lái không qua được.", "twist": "Quái bên cầu cứng đầu lắm, phải có đồ tốt mới đánh nổi.", "secret": "Bé Tí nhặt được mảnh vỡ sáng lấp lánh dưới gầm cầu. Nó bảo mảnh ấy thì thầm gọi những con quái về.", "end": "Cầu Bình Kiều thông rồi. Mảnh vỡ tiếp theo hình như ở Đỗ Động Giang, nơi sơn khê âm u.", "side": {"c": "Bác lái đò Sáu", "cs": "granny", "ct": "elder", "d": "Cô Thủy", "ds": "b0", "dt": "", "thing": "bị quái lôi xuống chân cầu đêm qua", "plead": "Ta chỉ có mình nó là con.", "done": "Cha tôi chắc lo lắm! Tôi thoát được là nhờ anh. Dưới chân cầu có thứ ánh sáng lạ, anh nhớ cẩn thận."}}, {"a": "Nữ binh Đỗ Quyên", "b": "Cụ Hòa", "bt": "granny", "prob": "Sông Đỗ Động tràn đầy quái, thuyền chài không dám thả lưới, cả làng sắp đói.", "twist": "Quái ven sông ăn cá của dân, lại hung hăng gấp đôi quái đồng ruộng.", "secret": "Cụ Hòa kể: Đỗ Cảnh Thạc từng giấu một chiếc rương dưới đáy sông, trong đó có mảnh Châu thứ ba.", "end": "Sông Đỗ Động lại có cá. Cụ Hòa nhắn: bên cửa biển Bố Hải Khẩu có người đang chờ tin cậu.", "side": {"c": "Ông Hai chài", "cs": "granny", "ct": "elder", "d": "Bé Cá", "ds": "lien", "dt": "child", "thing": "bị quái cuốn mất khi theo ta đi thả lưới", "plead": "Ta già rồi, không đánh nổi.", "done": "Anh ơi, em sợ quá! Quái ở đây ăn cá của dân, còn thì thào về một viên đá đỏ nữa."}}, {"a": "Nữ binh Khải Lan", "b": "Bé Sò", "bt": "lien", "prob": "Cửa biển Bố Hải Khẩu bị quái chặn lối, thuyền buôn của Trần Lãm không vào được bến.", "twist": "Bọn quái ngoài khơi thổi gió mang theo mùi lạ. Phải mặc đủ giáp mới chịu nổi.", "secret": "Bé Sò nói đêm trăng nó thấy một vầng sáng đỏ trôi vào bờ, rồi quái vật kéo đến ngày một đông.", "end": "Bến cảng đã thông. Bé Sò chỉ tay lên phía bắc: Phong Châu, đất cũ của Kiều Công Hãn.", "side": {"c": "Bà Sáu muối", "cs": "b0", "ct": "elder", "d": "Bé Hải", "ds": "lien", "dt": "child", "thing": "bị quái biển bắt ra bãi đá", "plead": "Bà chỉ còn mỗi đứa cháu này.", "done": "Cháu cảm ơn anh! Bọn quái cứ nhìn về phía núi và gầm gừ, như đang sợ thứ gì trên đó."}}, {"a": "Nữ binh Ngạn Hà", "b": "Ông Lão Gạo", "bt": "granny", "prob": "Phong Châu rừng núi, đường lương thực bị quái cắt đứt, binh lính bỏ đói nhiều ngày.", "twist": "Quái trên núi hung dữ, ta cần thấy cậu có đồ tốt rồi mới dám giao việc nặng.", "secret": "Ông Lão Gạo nhớ Kiều Công Hãn từng nói: mảnh Châu hút quái như nam châm, tốt nhất đừng để nó rơi vào tay kẻ ác.", "end": "Lương thảo đã về. Lão Gạo bảo: Tam Đái phía trước có quái lạ, cẩn thận.", "side": {"c": "Trưởng làng Kiều", "cs": "doctor", "ct": "elder", "d": "Lão nông Tâm", "ds": "granny", "dt": "elder", "thing": "bị quái chặn trong hang khi lên núi hái thuốc", "plead": "Ông ấy chữa bệnh cho cả làng.", "done": "Nhờ cậu mà lão thoát nạn! Trong hang lão thấy những vết nứt tỏa sáng như mảnh Châu, quái đều tụ về đó."}}, {"a": "Nữ binh Dũng Mai", "b": "Bé Nam", "bt": "lien", "prob": "Tam Đái ba ngả sông gặp nhau, quái từ cả ba ngả đổ về, đồn của Nguyễn Khoan nguy ngập.", "twist": "Quái Tam Đái chia bè kéo cánh, mỗi bầy một kiểu đánh. Đừng coi thường.", "secret": "Bé Nam lén chỉ cho cậu một hang nhỏ, nơi mảnh Châu đang tỏa ánh vàng mỗi đêm.", "end": "Tam Đái đã yên. Bé Nam gửi lời chào cậu, rồi dặn tới Đường Lâm tìm người.", "side": {"c": "Nữ binh Đậu", "cs": "guard", "ct": "", "d": "Bé Đậu", "ds": "lien", "dt": "child", "thing": "bị quái bắt đi khi chạy ra bờ sông chơi", "plead": "Đứa nhỏ bướng lắm.", "done": "Anh cứu em rồi! Em thấy con quái to đeo một mảnh vỡ sáng trên cổ."}}, {"a": "Nữ binh Quyền Thu", "b": "Cụ Thạch", "bt": "granny", "prob": "Đường Lâm quê hương của các anh hùng nay quái vật hoành hành, mồ mả tổ tiên bị quấy phá.", "twist": "Quái ở đây không biết sợ. Có đồ tốt trên người thì hãy bước tiếp.", "secret": "Cụ Thạch từng thấy Ngô Nhật Khánh cầm mảnh Châu bước vào đền thờ rồi biến mất, để lại tiếng gầm sau đó.", "end": "Mồ mả tổ tiên đã yên. Cụ Thạch chống gậy chỉ về Siêu Loại.", "side": {"c": "Cụ Lý", "cs": "merchant", "ct": "elder", "d": "Bà Hạnh", "ds": "b0", "dt": "elder", "thing": "bị lạc vào khu mồ mả đầy quái", "plead": "Bà ấy lẫn rồi, ra khỏi nhà là không nhớ đường về.", "done": "Cảm ơn cậu, già này suýt mất mạng. Trong mồ mả có tiếng gọi từ lòng đất."}}, {"a": "Nữ binh Lý Hiền", "b": "Bé Cường", "bt": "lien", "prob": "Siêu Loại tím ngát sương mù, quái trong sương lạc lối cắn người qua lại.", "twist": "Sương dày che mắt, quái mạnh lên theo từng bước. Phải có đồ chuẩn mới đi tiếp được.", "secret": "Bé Cường nghe tiếng thì thầm trong sương: mọi mảnh Châu muốn ghép lại làm một.", "end": "Sương đã tan bớt. Bé Cường bảo Tiên Du có vị tiên đang đợi.", "side": {"c": "Thầy đồ Khải", "cs": "doctor", "ct": "elder", "d": "Bé Mạnh", "ds": "lien", "dt": "child", "thing": "bị quái trong sương bắt đi trên đường đến lớp", "plead": "Cả lớp đang khóc.", "done": "Em sợ lắm! Sương dày quá, rồi có thứ gì đó kéo em đi. Em nghe tiếng thì thầm."}}, {"a": "Nữ binh Tiệp Nhi", "b": "Cụ Tiên Du", "bt": "granny", "prob": "Núi Tiên Du khói tỏa, nhưng quái vật cũng nhiều như cây, các đạo sĩ không thể xuống núi.", "twist": "Quái trên núi tu luyện lâu năm, mạnh hơn quái đồng bằng nhiều.", "secret": "Cụ Tiên Du nói: nếu ghép đủ mảnh Châu, quái sẽ ngừng sinh ra, nhưng phải có người đủ sức mang nó.", "end": "Các đạo sĩ đã xuống núi. Cụ nhắn: Tế Giang còn một mảnh nữa.", "side": {"c": "Trưởng làng Tiên", "cs": "merchant", "ct": "elder", "d": "Đạo sĩ Vân", "ds": "doctor", "dt": "elder", "thing": "bị quái vây trên sườn núi khi xuống núi", "plead": "Đạo sĩ giữ bí quyết trấn quái của vùng.", "done": "Ơn cậu! Ta xin nhắn: ghép đủ mảnh Châu thì quái ngừng sinh, nhưng phải có người đủ sức mang nó."}}, {"a": "Nữ binh Thanh Thành", "b": "Bé Gạo", "bt": "lien", "prob": "Tế Giang nắng cháy, quái vật hang lửa tràn ra, ruộng muối của Lữ Đường bị bỏ hoang.", "twist": "Nóng thế này quái càng hung. Cậu cần đồ chắc tay mới trụ được.", "secret": "Bé Gạo bảo mảnh Châu nằm trong đống tro nguội phía tây, quái nào chạm vào cũng hóa dữ.", "end": "Ruộng muối lại trắng. Bé Gạo vẫy tay, bảo hãy sang Tây Phù Liệt.", "side": {"c": "Cô Tư Muối", "cs": "b0", "ct": "", "d": "Bé Muối", "ds": "lien", "dt": "child", "thing": "bị quái lửa bắt khỏi ruộng muối", "plead": "Con ơi, về với mẹ!", "done": "Mẹ ơi con đây! Anh ơi, quái lửa cứ canh cái hố tro phía tây, nóng lắm."}}, {"a": "Nữ binh Hải Yến", "b": "Cụ Đồ Sương", "bt": "granny", "prob": "Tây Phù Liệt hoang vắng, quái ban đêm gào hú, trường học của cụ đồ chẳng còn ai.", "twist": "Quái nơi này đã nếm máu người. Đừng đi mà không mặc đủ bộ.", "secret": "Cụ Đồ Sương đọc được cổ thư: Hỏa Long Châu từng là bảo vật trấn quái, giờ vỡ nên quái mới sinh.", "end": "Trường học mở lại tiếng đọc sách. Cụ dặn: Hồi Hồ có người cần cậu.", "side": {"c": "Ông Từ", "cs": "granny", "ct": "elder", "d": "Cô học trò Mai", "ds": "b0", "dt": "", "thing": "bị quái bắt giữa đêm khi đi học muộn", "plead": "Cô ấy là học trò giỏi nhất của làng.", "done": "Thầy ơi em về rồi! Em nghe quái hú như đang gọi một thứ đã mất."}}, {"a": "Nữ binh Phong Thuận", "b": "Bé Sơn", "bt": "lien", "prob": "Hồ Hồi sen nở trái mùa, nhưng quái nước đục kéo lên bờ, thuyền hái sen chẳng dám ra.", "twist": "Quái đầm lầy trơn và nhanh. Có đồ tốt trên người mới đỡ được đòn.", "secret": "Bé Sơn thấy một viên sáng đỏ nổi lên giữa hồ mỗi rằm, kéo quái từ khắp nơi tụ về.", "end": "Sen lại nở thơm. Bé Sơn thì thầm: Đằng Châu là nơi mảnh cuối cùng.", "side": {"c": "Bác Sen", "cs": "granny", "ct": "elder", "d": "Bé Ốc", "ds": "lien", "dt": "child", "thing": "bị quái nước kéo xuống hồ khi hái sen", "plead": "Thằng bé bơi giỏi mà vẫn không thoát.", "done": "Cảm ơn anh! Dưới hồ có viên đá đỏ nhấp nháy, quái nào đến gần cũng hóa dữ."}}, {"a": "Nữ binh Hổ Nhỏ", "b": "Cụ Chài Bạch", "bt": "granny", "prob": "Đằng Châu cửa sông dữ, quái vật của Phạm Bạch Hổ bỏ lại nay hoành hành khắp bến.", "twist": "Đây là vùng cuối của mười hai sứ quân, quái mạnh nhất. Hãy mặc đủ đồ đã.", "secret": "Cụ Chài Bạch xác nhận: mảnh Châu cuối cùng nằm ở bãi bồi, nhưng có thứ gì đó canh giữ trong Hang Sọ.", "end": "Mười hai vùng đất đã yên. Cụ Chài thì thầm: phía sau còn Hang Sọ đáng sợ.", "side": {"c": "Cụ Hồ", "cs": "merchant", "ct": "elder", "d": "Cụ Sóng", "ds": "granny", "dt": "elder", "thing": "bị quái chặn ở bãi bồi khi đi vớt lưới", "plead": "Cụ ấy là người cuối cùng biết đường thủy cũ.", "done": "Ơn cậu! Cụ nói thật: mảnh Châu cuối cùng không ở bãi bồi mà ở Hang Sọ."}}, {"a": "Nữ binh Hắc Y", "b": "Bé Ma", "bt": "lien", "prob": "Hang Sọ lạnh lẽo, quái vật ở đây sinh ra từ mảnh Châu bị nguyền, lính gác không ai trụ quá một đêm.", "twist": "Quái Hang Sọ không biết đau. Hãy thủ đủ đồ rồi hẵng vào.", "secret": "Bé Ma tuy nhỏ nhưng nhìn thấy cả tiếng thì thầm của Châu: nó chỉ muốn về với Hoa Lư.", "end": "Tiếng thì thầm lặng đi. Bé Ma chỉ về núi Tuyết: nơi mảnh cuối đang đóng băng.", "side": {"c": "Người gác mộ Khô", "cs": "doctor", "ct": "elder", "d": "Bé Khóc", "ds": "lien", "dt": "child", "thing": "bị bóng đen bắt vào hang sâu", "plead": "Trong Hang Sọ ai vào cũng ít khi ra.", "done": "Em thấy bóng đen sợ nhất tiếng gọi của Châu. Anh ơi mình về đi!"}}, {"a": "Nữ binh Tuyết Hàn", "b": "Ông Lão Tuyết", "bt": "granny", "prob": "Tuyết Sơn băng giá bất tận, quái tuyết nuốt cả lính tuần, đường tiếp tế đứt từ lâu.", "twist": "Quái tuyết rất cứng. Có đồ xịn thì cậu mới trụ được lâu trong giá rét.", "secret": "Ông Lão Tuyết đã giữ mảnh Châu cuối cùng suốt mấy chục năm, chờ người đủ sức ghép lại.", "end": "Mảnh Châu cuối đã về với Hoa Lư. Giang sơn thu về một mối, quái vật đã bớt hoành hành.", "side": {"c": "Thợ săn Lang", "cs": "doctor", "ct": "elder", "d": "Cô Tuyết Nhi", "ds": "b0", "dt": "", "thing": "bị quái tuyết nuốt mất dấu trên sườn núi", "plead": "Con bé theo ta đi săn.", "done": "Em đã nghĩ mình chết rồi! May có anh, mảnh Châu cuối đang ở ngay đây thôi."}}];
function __npcApply(){const O=window.__npcs2||{};if(npcApply.r===O&&npcApply.ok)return;npcApply.r=O;npcApply.ok=1;QNS.forEach((s,mi)=>{if(!s.o0)s.o0={a:s.a,b:s.b,c:s.side&&s.side.c,d:s.side&&s.side.d};const g=(k,id)=>{const e=O[id];return e&&e.name?e.name:s.o0[k]};s.a=g('a','qA'+mi);s.b=g('b','qB'+mi);if(s.side){s.side.c=g('c','qC'+mi);s.side.d=g('d','qD'+mi)}})}
function __qnTgt(q){const M=mmList(DB.areas[q.n].id),ml=q.mlv||1;let L=M.filter(m=>m.lv>=ml);if(!L.length)L=M.slice(-1);return L.map(m=>m.id)}
function __qnTgtN(q){return qnTgt(q).map(id=>(MONS[id]||{}).n||'quái').join(', ')}
function __qnList(noov){npcApply();const key=window.__quests2||0;if(!noov&&qnList.c&&qnList.k===key&&qnList.k2===window.__npcs2&&qnList.k3===window.__mapMons)return qnList.c;const A=DB.areas,ov=noov?{}:(window.__quests2||{}),out=[];
 A.forEach((a,n)=>{const s=QNS[n];if(!s)return;const T=ml=>qnTgtN({n,mlv:ml}),L=10*n,P=a.n,pm=n+1<A.length?n+1:n,nx=A[pm],nxs=QNS[pm]||s;
  const mk=(k,o)=>{o.id='m'+n+'q'+k;o.n=n;o.k=k;o.area=a.id;o.xp=Math.round(30+o.lv*14);o.gold=Math.round(80+o.lv*25);const e=ov[o.id];if(e)Object.assign(o,e);out.push(o)};
  mk(1,{lv:L+1,giver:'A',turn:{mi:n,side:'A'},kn:7,mlv:L+1,name:'Cầu cứu ở '+P,offer:'Có người đến cứu rồi! '+s.prob+' Cậu diệt giúp ta 7 con '+T(L+1)+' ở đây nhé?',prog:'Mới diệt được {n}/{kn} con. Cố lên, dân '+P+' trông cả vào cậu!',done:'Giỏi lắm! Nhờ cậu mà đường quanh đây yên ổn hơn. Đây là chút lễ mọn.'});
  mk(2,{lv:L+3,giver:'A',turn:{mi:n,side:'A'},kn:10,mlv:L+5,il:L+3,name:'Chuẩn bị chiến đấu',offer:s.twist+' Hãy diệt 10 con '+T(L+5)+' và kiếm một món đồ cấp '+(L+3)+' trở lên.',prog:'{mon}: {n}/{kn}. Đồ cấp '+(L+3)+'+: {item}.',done:'Tốt lắm! Có đồ tốt rồi mới sống sót được. Nhận phần thưởng đi.'});
  mk(3,{lv:L+5,giver:'A',turn:{mi:n,side:'B'},kn:20,mlv:L+5,il:L+5,name:'Gặp '+s.b,offer:'Sắp xong rồi! Diệt 20 con '+T(L+5)+', kiếm thêm món đồ cấp '+(L+5)+'+. Xong hãy đến gặp '+s.b+' — người ấy biết chuyện xưa.',prog:'{mon}: {n}/{kn}. Đồ cấp '+(L+5)+'+: {item}. Xong thì sang gặp '+s.b+'.',done:s.secret});
  mk(4,{lv:L+7,giver:'B',turn:{mi:n,side:'B'},kn:15,mlv:L+5,wear:1,name:'Thử sức',offer:'Ta tin cậu rồi. Hãy mặc đủ bộ đồ của '+P+' (vũ khí, áo, nhẫn, mũ) và diệt 15 con '+T(L+5)+' để thử sức.',prog:'{mon}: {n}/{kn}. Bộ đồ '+P+': {wear}.',done:'Quả là chiến binh thực thụ! Bộ đồ này hợp với cậu lắm.'});
  mk(5,{lv:L+9,giver:'B',turn:{mi:pm,side:'A'},kn:15,mlv:L+10,pay:10000,name:'Thuê đất ở '+nx.n,offer:'Khu '+nx.n+' cần người thuê đất dựng trạm canh. Hãy diệt 15 con '+T(L+10)+', rồi mang 10.000 ken đến gặp '+nxs.a+' ở '+nx.n+'.',prog:'{mon}: {n}/{kn}. Rồi mang 10.000 ken đến gặp '+nxs.a+' ở '+nx.n+'.',done:'Người '+s.b+' hay nhắc đến cậu! Mười nghìn ken này sẽ thuê đất dựng trạm canh cho cả vùng. Cảm ơn cậu!'});
  const sd0=s.side;if(sd0)mk(7,{lv:L+4,giver:'C',turn:{mi:n,side:'D'},pre:'m'+n+'q1',kn:8,mlv:L+3,name:'Giải cứu '+sd0.d,offer:sd0.d+' '+sd0.thing+'. '+sd0.plead+' Cậu diệt giúp ta 8 con '+T(L+3)+' canh giữ, rồi đến gặp '+sd0.d+'.',prog:'{mon}: {n}/{kn}. Rồi đến gặp '+sd0.d+'.',done:sd0.done});
  mk(6,{lv:L+17,giver:'A',turn:{mi:n,side:'B'},give:1,ken:500*(n+1),name:'Tiếp tế trạm canh',offer:'Trạm canh đã dựng xong, nhưng còn thiếu đồ tiếp tế. Hãy mang cho ta 1 món đồ của '+P+' (không đang mặc), rồi 1 món cho '+s.b+'.',prog:'Giao 1 món cho '+s.a+' ({ga}) và 1 món cho '+s.b+' ({gb}).',done:s.end})});
 if(!noov){qnList.c=out;qnList.k=key;qnList.k2=window.__npcs2;qnList.k3=window.__mapMons}return out}
function __qnSt(d,q){d.qn=d.qn||{};return d.qn[q.id]||(d.qn[q.id]={s:0,n:0})}
function __qnPrev(d,q){if(q.pre){const p=qnList().find(x=>x.id===q.pre);return !p||qnSt(d,p).s===2}if(q.k<=1)return true;const p=qnList().find(x=>x.n===q.n&&x.k===q.k-1);return !p||qnSt(d,p).s===2}
function __qnKit(q){return window.__mapItemFor?window.__mapItemFor(q.area):{}}
function __qnHas(d,lv){return d.inv.some(id=>ITEM[id]&&ITEM[id].lv>=lv)}
function __qnWear(d,q){const k=qnKit(q),eq=ch(d).eq,sl=Object.keys(k);return sl.length>0&&sl.every(s=>eq[s]&&String(eq[s]).split('~')[0]===k[s].id)}
function __qnReady(d,q,st){if(q.kn&&st.n<q.kn)return false;if(q.il&&!qnHas(d,q.il))return false;if(q.wear&&!qnWear(d,q))return false;return true}
function __qnFill(d,q,st,t){return t.replace('{n}',st.n).replace('{mon}',q.kn?qnTgtN(q):'').replace('{kn}',q.kn||0).replace('{item}',q.il&&qnHas(d,q.il)?'đã có':'chưa có').replace('{wear}',q.wear&&qnWear(d,q)?'đã đủ':'chưa đủ').replace('{ga}',st.gA?'xong':'chưa').replace('{gb}',st.gB?'xong':'chưa')}
function __qnReward(d,q){d.xp+=q.xp||0;while(d.xp>=need(d.level)&&d.level<99){d.xp-=need(d.level);d.level++;d.hp=maxHp(d)}if(q.gold)gainGold(d,q.gold);if(q.ken)d.ken=(d.ken||0)+q.ken;qnSt(d,q).s=2;save();updHud();toastMsg('Hoàn thành! +'+q.xp+' EXP, +'+q.gold+' vàng'+(q.ken?', +'+q.ken+' ken':''))}
function __qnKill(F){try{const d=sd();for(const q of qnList()){const st=qnSt(d,q);if(st.s===1&&q.kn&&st.n<q.kn&&F.art&&qnTgt(q).includes(F.art.g))st.n++}}catch(e){}}
function __qnGive(d,q){const k=qnKit(q),ids=Object.values(k).map(e=>e.id),eq=Object.values(ch(d).eq).filter(Boolean);const i=d.inv.findIndex(id=>ids.includes(String(id).split('~')[0])&&!eq.includes(id));if(i<0)return null;const id=d.inv.splice(i,1)[0];return ITEM[id]?ITEM[id].n:id}
function __qnNm(mi,sd){npcApply();const s=QNS[mi]||{},o=s.side||{};return ({A:s.a,B:s.b,C:o.c,D:o.d})[sd]||'?'}
function __qnSteps(d,q,st){const mp=i=>(DB.areas[i]||{}).n||'',out=[];
 if(q.kn)out.push({t:'Diệt '+q.kn+' '+qnTgtN(q)+' ở '+mp(q.n)+' ('+Math.min(st.n,q.kn)+'/'+q.kn+')',ok:st.n>=q.kn});
 if(q.il)out.push({t:'Kiếm 1 món đồ cấp '+q.il+'+ (có trong túi)',ok:qnHas(d,q.il)});
 if(q.wear)out.push({t:'Mặc đủ bộ đồ '+mp(q.n)+' (vũ khí, áo, nhẫn, mũ)',ok:qnWear(d,q)});
 if(q.give){out.push({t:'Giao 1 món đồ cho '+qnNm(q.n,'A')+' ('+mp(q.n)+')',ok:!!st.gA});out.push({t:'Giao 1 món đồ cho '+qnNm(q.n,'B')+' ('+mp(q.n)+')',ok:!!st.gB,turn:1})}
 else{if(q.pay)out.push({t:'Mang '+q.pay.toLocaleString('vi-VN')+' ken (đang có '+(d.ken||0).toLocaleString('vi-VN')+')',ok:(d.ken||0)>=q.pay});out.push({t:'Gặp '+qnNm(q.turn.mi,q.turn.side)+' ở '+mp(q.turn.mi)+' để trả nhiệm vụ',ok:false,turn:1})}
 return out}
function __qnHud(){try{const d=sd(),a=qnList().filter(q=>qnSt(d,q).s===1).slice(0,2);return a.map(q=>{const S=qnSteps(d,q,qnSt(d,q)),c=S.find(x=>!x.ok)||S[S.length-1];return '<div class="qh'+(c.turn?' qf':'')+'">📜 '+q.name+'<br><span>'+c.t+'</span></div>'}).join('')}catch(e){}return ''}
function __qnLog(tab){tab=tab||'m';const d=sd(),old=document.getElementById('q-ov');if(old)old.remove();
 const o=document.createElement('div');o.id='q-ov';o.style.cssText='position:absolute;inset:0;z-index:60;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center';
 const p=document.createElement('div');p.style.cssText='width:min(360px,92%);max-height:84%;overflow:auto;background:#1b2238;border:3px solid #e4912f;border-radius:10px;padding:10px;color:#fff;font:13px/1.4 system-ui,sans-serif';
 const mk=(t,css)=>{const e=document.createElement('div');e.style.cssText=css||'';e.textContent=t;return e},cl=()=>o.remove();
 const all=qnList(),isM=q=>q.k!==7,mp=i=>(DB.areas[i]||{}).n||'',cur=all.filter(q=>qnSt(d,q).s===1),n2=cur.length;
 p.append(mk('📜 Nhiệm vụ ('+n2+'/2)','font-weight:700;font-size:16px;color:#ffc857;text-align:center;margin-bottom:6px'));
 const tb=document.createElement('div');tb.style.cssText='display:flex;gap:6px;margin-bottom:8px';
 for(const [k,t] of [['m','Chính'],['s','Phụ']]){const b=document.createElement('button');b.textContent=t;b.style.cssText='flex:1;padding:8px;border-radius:8px;border:2px solid #e4912f;font-weight:700;background:'+(tab===k?'#e4912f':'#3a2a10')+';color:'+(tab===k?'#1b2238':'#ffc857');b.onclick=()=>qnLog(k);tb.append(b)}p.append(tb);
 const ok0=all.filter(q=>isM(q)===(tab==='m'));let any=false;
 for(const q of ok0.filter(q=>qnSt(d,q).s===1)){any=true;const st=qnSt(d,q),S=qnSteps(d,q,st),r=document.createElement('div');r.style.cssText='background:#10162a;border-radius:8px;padding:8px;margin-bottom:8px';
  r.append(mk(q.name,'font-weight:700'),mk('Nhận từ: '+qnNm(q.n,q.giver)+' ('+mp(q.n)+')','color:#9fb0d8;font-size:12px;margin:2px 0 4px'));
  const f=S.findIndex(x=>!x.ok);S.forEach((x,i)=>r.append(mk((x.ok?'✔ ':i===f?'▶ ':'◻ ')+x.t,'font-size:12px;'+(x.ok?'color:#7fd49a;':i===f?'color:#ffe14a;font-weight:700;':'color:#8c97b5;'))));
  r.append(mk('Thưởng: '+q.xp+' EXP, '+q.gold+' vàng'+(q.ken?', '+q.ken+' ken':''),'color:#c9d1e6;font-size:12px;margin-top:4px'));p.append(r)}
 if(!any)p.append(mk('Chưa nhận nhiệm vụ '+(tab==='m'?'chính':'phụ')+' nào.','color:#9aa3b8;margin:6px 0 10px;text-align:center'));
 const av=ok0.filter(q=>qnSt(d,q).s===0&&qnPrev(d,q)&&d.level>=q.lv);
 if(av.length){p.append(mk('Có thể nhận','color:#ffc857;font-weight:700;margin:6px 0 4px'));for(const q of av.slice(0,4)){const r=document.createElement('div');r.style.cssText='background:#10162a;border-radius:8px;padding:6px 8px;margin-bottom:6px;font-size:12px';r.append(mk(q.name+' (cấp '+q.lv+')','font-weight:700'),mk('Gặp '+qnNm(q.n,q.giver)+' ở '+mp(q.n)+' để nhận.','color:#c9d1e6'));p.append(r)}}
 const x=document.createElement('button');x.textContent='Đóng';x.style.cssText='padding:8px 14px;border-radius:8px;border:2px solid #e4912f;background:#3a2a10;color:#ffc857;font-weight:700;margin-top:4px';x.onclick=cl;p.append(x);o.append(p);o.onclick=e=>{if(e.target===o)cl()};ui.append(o)}
function __qnMark(n){try{const d=sd();const full=qnList().filter(q=>qnSt(d,q).s===1).length>=2;for(const q of qnList()){const st=qnSt(d,q);if(!full&&st.s===0&&q.n===n.mi&&q.giver===n.side&&d.level>=q.lv&&qnPrev(d,q))return true;if(st.s===1&&q.turn.mi===n.mi&&q.turn.side===n.side&&qnReady(d,q,st)&&(!q.give||st.gA))return true}}catch(e){}return false}
function __qnTalk(n){const d=sd(),Q=qnList(),say=(t,o)=>{W.dlgNpc=n;dialog(n.name,t,o)},cl=()=>closeDlg();
 for(const q of Q){const st=qnSt(d,q);if(st.s!==1)continue;const here=q.turn.mi===n.mi&&q.turn.side===n.side;
  if(q.give&&q.n===n.mi){if(n.side==='A'&&!st.gA){say('Cậu mang đồ tiếp tế đến chưa?',[['Giao 1 món đồ',()=>{const r=qnGive(d,q);if(!r){say('Cậu chưa có món đồ nào của khu này (không đang mặc).',[['Đóng',cl]]);return}st.gA=1;save();say('Cảm ơn cậu, '+r+' này rất hữu ích. Giờ hãy mang một món cho '+QNS[n.mi].b+'.',[['Đóng',cl]])}],['Để sau',cl]]);return}
   if(n.side==='B'&&st.gA){say('Cậu mang đồ cho ta đấy à?',[['Giao 1 món đồ',()=>{const r=qnGive(d,q);if(!r){say('Cậu chưa có món đồ nào của khu này (không đang mặc).',[['Đóng',cl]]);return}st.gB=1;say(q.done,[['Nhận thưởng',()=>{cl();qnReward(d,q)}]])}],['Để sau',cl]]);return}}
  else if(here&&qnReady(d,q,st)){if(q.pay){const ok=(d.ken||0)>=q.pay;say(q.done,[['Đưa '+q.pay.toLocaleString('vi-VN')+' ken',()=>{if((d.ken||0)<q.pay){toastMsg('Chưa đủ ken');return}d.ken-=q.pay;cl();qnReward(d,q)},!ok],['Để sau',cl]]);return}
   say(q.done,[['Nhận thưởng',()=>{cl();qnReward(d,q)}]]);return}}
 for(const q of Q){const st=qnSt(d,q);if(st.s===0&&q.n===n.mi&&q.giver===n.side&&d.level>=q.lv&&qnPrev(d,q)){if(Q.filter(x=>qnSt(d,x).s===1).length>=2){say('Cậu đang làm 2 nhiệm vụ rồi. Hoàn thành bớt rồi quay lại gặp ta nhé.',[['Đóng',cl]]);return}
  const tn=qnNm(q.turn.mi,q.turn.side),tm=(DB.areas[q.turn.mi]||{}).n||'';say(q.offer+' → Trả nhiệm vụ: '+tn+' ('+tm+').',[['Nhận nhiệm vụ',()=>{st.s=1;st.n=0;save();cl();toastMsg('Đã nhận: '+q.name);try{updHud()}catch(e){}}],['Để sau',cl]]);return}}
 for(const q of Q){const st=qnSt(d,q);if(st.s===1&&(q.n===n.mi&&q.giver===n.side||q.turn.mi===n.mi&&q.turn.side===n.side)){say(qnFill(d,q,st,q.prog),[['Đóng',cl]]);return}}
 const s=QNS[n.mi]||{},nx=Q.find(q=>q.n===n.mi&&qnSt(d,q).s===0&&qnPrev(d,q));
 say(nx&&d.level<nx.lv&&(n.side==='A'||n.side==='B')?'Cậu hãy luyện thêm, đạt cấp '+nx.lv+' rồi quay lại gặp ta nhé.':((n.say&&n.say[0])||'Chào cậu.'),[['Đóng',cl]])}
function __npcBase(mi,noov){npcApply();const s=QNS[mi];if(!s)return [];const O=noov?{}:(window.__npcs2||{}),sd0=s.side||{},o0=s.o0||{},sp=(sp0,r)=>r==='child'?'granny':(sp0==='lien'||sp0==='granny')?(r==='elder'?'merchant':'doctor'):sp0,
 rl=r=>r==='elder'?'Người già':r==='child'?'Trẻ em':'Dân làng',L=[];
 if(mi===0)L.push({id:'heal',x:300,name:'Thầy lang Hòa',spr:'doctor',r:'elder',act:'heal',role:'Thầy thuốc, hồi máu',ns:1},{id:'pot',x:430,name:'Chú Tư bán thuốc',spr:'merchant',r:'elder',act:'shop',role:'Bán thuốc HP',ns:1},{id:'sw',x:1010,name:'Thợ rèn Đại Hổ',spr:'b8',r:'',act:'shopw',role:'Bán vũ khí',say:'Hàng của ta đây, toàn thép tốt.'},{id:'sc',x:1160,name:'Cô Lan may áo',spr:'b0',r:'',act:'shopc',role:'Bán quần áo',say:'Áo mới may đây, mời cậu xem.'},{id:'sg',x:1310,name:'Bà Hoa bán cánh',spr:'b0',r:'elder',act:'shopg',role:'Bán cánh',say:'Cánh nhẹ như gió, cậu thử không?'});
 const hub=mi===0,xa=hub?580:400,xc=hub?740:580,xb=hub?1500:1050,xd=hub?1660:1450;
 L.push({id:'qA'+mi,x:xa,name:noov?o0.a:s.a,spr:'guard',r:'',act:'qn',side:'A',role:'Lính canh (giao nhiệm vụ chính)',say:s.prob},{id:'qB'+mi,x:xb,name:noov?o0.b:s.b,spr:sp(s.bt,s.bt==='lien'?'child':'elder'),r:s.bt==='lien'?'child':'elder',act:'qn',side:'B',role:(s.bt==='lien'?'Trẻ em':'Người già')+' (nhiệm vụ chính)',say:s.secret});
 if(sd0.c)L.push({id:'qC'+mi,x:xc,name:noov?o0.c:sd0.c,spr:sp(sd0.cs,sd0.ct),r:sd0.ct,act:'qn',side:'C',role:rl(sd0.ct)+' (giao nhiệm vụ phụ)',say:'Cảm ơn cậu đã giúp. Mong '+(noov?o0.d:sd0.d)+' bình an.'},{id:'qD'+mi,x:xd,name:noov?o0.d:sd0.d,spr:sp(sd0.ds,sd0.dt),r:sd0.dt,act:'qn',side:'D',role:rl(sd0.dt)+' (người cần cứu, nhiệm vụ phụ)',say:'Tôi sợ quá... cảm ơn cậu đã đến.'});
 return L.map(b=>{const e=O[b.id]||{};return Object.assign({},b,{mi,name:e.name||b.name,say:e.say!=null&&e.say!==''?e.say:b.say})})}
function __qnNpcs(o){try{const mi=DB.areas.findIndex(a=>a.id===o.id);if(mi<0||!QNS[mi])return o;o.npcs=npcBase(mi).map(b=>{const n={id:b.id,x:b.x,name:b.name,spr:b.spr,act:b.act,say:[b.say||'Chào cậu.'],mi};if(b.side)n.side=b.side;if(b.r==='elder')n.flt='saturate(.7) brightness(1.2) contrast(.9)';if(b.r==='child')n.sc=.72;return n})}catch(e){}return o}
function __npcLib(){const Q=qnList(1),out=[];DB.areas.forEach((a,mi)=>{const d0=npcBase(mi,1),c0=npcBase(mi);d0.forEach((b,i)=>{b.cur=c0[i].name;b.curSay=c0[i].say;b.map=a.n;b.mi=mi;b.qs=[];if(b.side){for(const q of Q){if(q.n===mi&&q.giver===b.side)b.qs.push('Giao: '+q.name);if(q.turn.mi===mi&&q.turn.side===b.side&&!(q.n===mi&&q.giver===b.side&&!q.give))b.qs.push('Trả: '+q.name)}}out.push(b)})});return out}
function __npcShop(n){const d=sd(),sl=n.act==="shopw"?"weapon":n.act==="shopc"?"cloth":"wing",old=document.getElementById("q-shop");if(old)old.remove();
 const pr=i=>i.lv*35+40,cc=ch(d),K=[["atk","ATK",""],["def","DEF",""],["hp","HP",""],["crit","Chí mạng","%"],["pierce","Xuyên giáp","%"],["dodge","Né","%"],["reflect","Phản st","%"],["ls","Hút máu","%"],["jump","Nhảy","%"]],W_={atk:1,def:1,hp:.1,crit:2,pierce:2,dodge:2,reflect:1,ls:2,jump:.2};
 const o=document.createElement("div");o.id="q-shop";o.style.cssText="position:absolute;inset:0;z-index:60;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center";
 const p=document.createElement("div");p.style.cssText="width:min(360px,94%);max-height:86%;background:#000;border:3px solid #e4912f;border-radius:10px;padding:10px;color:#fff;font:13px/1.4 system-ui,sans-serif;display:flex;flex-direction:column;overflow:hidden";
 const mk=(t,css)=>{const e=document.createElement("div");e.style.cssText=css||"";e.textContent=t;return e};
 const cl=()=>{o.remove();if(W){W.dlgOpen=false;W.dlgNpc=null}try{updHud()}catch(e){}};
 const list=()=>ITEMS.filter(i=>i.slot===sl&&i.lv<=d.level+2&&!d.inv.includes(i.id)&&!(sl==="cloth"&&i.gender&&i.gender!==d.gender)).sort((a,b)=>b.lv-a.lv);
 const head=()=>{const h=document.createElement("div");h.style.cssText="display:flex;align-items:center;gap:8px;margin-bottom:6px";const t=mk(n.name,"flex:1;font-weight:700;font-size:16px;color:#ffc857");const g=mk("💰 "+d.gold,"color:#ffd66b;font-weight:700");const x=document.createElement("button");x.textContent="✕";x.style.cssText="width:36px;height:36px;border-radius:8px;border:2px solid #e4912f;background:#3a2a10;color:#ffc857;font-size:18px;font-weight:700";x.onclick=cl;h.append(t,g,x);return h};
 const stats=i=>K.filter(k=>i[k[0]]).map(k=>k[1]+" +"+i[k[0]]+k[2]);
 const detail=i=>{p.textContent="";p.append(head());const E=cc.eq[sl]&&(ITEM[cc.eq[sl]]||ITEMS.find(x=>x.id===cc.eq[sl]));
  const r=document.createElement("div");r.style.cssText="display:flex;gap:10px;align-items:center;margin-bottom:6px";const ic=document.createElement("div");ic.style.cssText="background:#12182b;border:2px solid #2c3556;border-radius:8px;padding:6px";ic.append(itIcon(i,56));const tx=document.createElement("div");tx.append(mk(i.n,"font-weight:700"),mk("Cấp "+i.lv+" · Giá "+pr(i)+" vàng","color:#9fb0d8;font-size:12px"));r.append(ic,tx);p.append(r);
  const fl=(itDesc(i).split("\n")[1])||"";if(fl)p.append(mk(fl,"font-size:12px;color:#c9d1e6;margin-bottom:6px"));
  const tb=document.createElement("div");tb.style.cssText="background:#0b0f1a;border-radius:8px;padding:6px 8px;font-size:12px;margin-bottom:6px";
  let sc=0;for(const k of K){const a=i[k[0]]||0,b=E?(E[k[0]]||0):0;if(!a&&!b)continue;const df=a-b;sc+=df*W_[k[0]];const row=document.createElement("div");row.style.cssText="display:flex;justify-content:space-between";row.append(mk(k[1]+": "+a+k[2]),mk(E?(df>0?"▲ +"+df:df<0?"▼ "+df:"="):"",E?"color:"+(df>0?"#7fd49a":df<0?"#ff8a8a":"#9aa3b8"):""));tb.append(row)}
  tb.append(mk(E?"Đang mặc: "+E.n:"Ô này đang trống.","color:#9aa3b8;margin-top:4px"));p.append(tb);
  let rc,col,can=true;if(d.level<i.lv){rc="⛔ Chưa nên mua: cần cấp "+i.lv+" mới mặc được.";col="#ff8a8a"}else if(!E){rc="✅ Nên mua: ô này đang trống.";col="#7fd49a"}else if(sc>0){rc="✅ Nên mua: mạnh hơn đồ đang mặc.";col="#7fd49a"}else{rc="❌ Không nên mua: không mạnh hơn đồ đang mặc.";col="#ff8a8a"}
  p.append(mk(rc,"font-weight:700;margin-bottom:8px;color:"+col));
  const row=document.createElement("div");row.style.cssText="display:flex;gap:8px";const buy=document.createElement("button"),back=document.createElement("button"),bs="flex:1;padding:10px;border-radius:8px;border:2px solid #e4912f;font-weight:700;";buy.textContent="Mua "+pr(i)+" vàng";buy.style.cssText=bs+"background:#e4912f;color:#1b2238";back.textContent="Quay lại";back.style.cssText=bs+"background:#3a2a10;color:#ffc857";
  buy.onclick=()=>{if(d.gold<pr(i)){toastMsg("Chưa đủ vàng");return}if(d.inv.length>=bagCap(d)){toastMsg("Túi đầy");return}d.gold-=pr(i);d.inv.push(i.id);save();try{updHud()}catch(e){}toastMsg("Đã mua "+i.n);grid()};back.onclick=grid;row.append(buy,back);p.append(row)};
 const grid=()=>{p.textContent="";p.append(head());if(n.say&&n.say[0])p.append(mk(n.say[0],"font-size:12px;color:#c9d1e6;margin-bottom:6px"));const L=list();
  if(!L.length){p.append(mk("Hết món hợp cấp của bạn rồi.","color:#9aa3b8;text-align:center;padding:16px 0"));return}
  const g=document.createElement("div");g.style.cssText="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;overflow-y:auto;max-height:min(52vh,380px)";
  for(const i of L){const c=document.createElement("div");c.style.cssText="background:#12182b;border:2px solid #2c3556;border-radius:8px;padding:4px 2px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:2px";c.append(itIcon(i,40),mk("Cấp "+i.lv,"font-size:10px;color:"+(d.level>=i.lv?"#9fb0d8":"#ff8a8a")),mk("💰"+pr(i),"font-size:11px;color:#ffd66b"));c.onclick=()=>detail(i);g.append(c)}p.append(g)};
 o.onclick=e=>{if(e.target===o)cl()};o.append(p);ui.append(o);if(W){W.dlgOpen=true;W.dlgNpc=n}grid()}
function __edgeReq(a){const R=window.__mapReq;if(R&&typeof R[a.id]==='number')return Math.max(1,R[a.id]|0);const ix=DB.areas.indexOf(a);if(ix>=0)return ix?10*ix:1;return a.boss!=null?1+a.boss*3:(a.id==='hangso'?36:a.id==='tuyet'?40:1)}
function __edgeGo(dir){if(!W||W.gateBusy||W.dlgOpen)return;const d=sd(),i=DB.areas.findIndex(a=>a.id===AR.id);const right=dir>0&&W.px>=AR.w-22,left=dir<0&&W.px<=22;if(!right&&!left)return;const t=DB.areas[i+(right?1:-1)];if(!t){if(left&&i===0){W.px=70;W.vx=0;worldMap()}return}
 const need=edgeReq(t);if(!d.unlockAll&&!(d.opened&&d.opened[t.id])&&d.level<need){W.px+=right?-40:40;W.vx=0;toastMsg('Cần đạt cấp '+need+' để sang '+t.n);return}
 W.gateBusy=true;d.opened=d.opened||{};d.opened[t.id]=1;save();
 const f=document.createElement('div');f.style.cssText='position:fixed;inset:0;background:#000;opacity:0;transition:opacity .35s;z-index:2147483000;pointer-events:none';document.body.append(f);requestAnimationFrame(()=>{f.style.opacity=1});
 const my=token;setTimeout(()=>{if(token!==my){f.remove();return}window.__gateX=right?140:null;window.__gateR=right?0:1;enterWorld(false,t.id);setTimeout(()=>{f.style.opacity=0;setTimeout(()=>f.remove(),420)},300)},380)}
function __edgeArrows(){const d=sd(),i=DB.areas.findIndex(a=>a.id===AR.id),T=W.T;if(!window.__ap){window.__ap=1;try{preload(["gate","magicgate"])}catch(e){}}
 for(const s of [1,-1]){const t=i===0&&s<0?{n:"Bản đồ",id:"_map"}:DB.areas[i+s];if(!t)continue;const x=s>0?AR.w-120:120,need=t.id==="_map"?1:edgeReq(t),ok=t.id==="_map"||d.unlockAll||(d.opened&&d.opened[t.id])||d.level>=need,gi=img("gate"),mg=img("magicgate");
  cx.save();try{
   if(mg){cx.globalAlpha=ok?1:.45;const fr=Math.floor(T*8)%4;cx.drawImage(mg,fr*27,0,27,27,x-17,GY-72,34,34)}
   cx.globalAlpha=1;if(gi){cx.save();cx.translate(x,GY-30);cx.scale(s>0?1:-1,1);cx.drawImage(gi,-32,0);cx.restore()}
   cx.font="bold 8px system-ui,sans-serif";cx.textAlign="center";cx.textBaseline="middle";cx.lineJoin="round";
   let nm=t.n,w=cx.measureText(nm).width,f=w>40?40/w:1;cx.save();cx.translate(x-(s>0?2:-2),GY-ok*0-(ok?15:19));cx.scale(f,f);cx.lineWidth=2.4;cx.strokeStyle="#fff";cx.strokeText(nm,0,0);cx.fillStyle="#000";cx.fillText(nm,0,0);cx.restore();
   if(!ok){cx.font="bold 7px system-ui,sans-serif";cx.save();cx.translate(x-(s>0?2:-2),GY-9);cx.lineWidth=2;cx.strokeStyle="#fff";cx.strokeText("Cấp "+need,0,0);cx.fillStyle="#b00020";cx.fillText("Cấp "+need,0,0);cx.restore()}
  }catch(e){}cx.restore()}}
function __bSkillPanel(){
 if(!B)return;const d=sd(),c=ch(d);
 const old=document.getElementById('sq12-skp');if(old)old.remove();
 if(!document.getElementById('sq-skp-css')){const s=document.createElement('style');s.id='sq-skp-css';s.textContent='#sq12-skp{position:absolute;inset:0;z-index:21;background:rgba(0,0,0,.55)}#sq12-skp .kp{position:absolute;left:6%;right:6%;top:12%;background:#f3fbff;border:3px solid #3b82f0;box-shadow:0 0 0 2px #9a63f0;border-radius:4px;color:#111;padding:12px 10px 10px;font:400 calc(var(--f4,4px)*10) SQPX,system-ui}#sq12-skp .ic{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin-bottom:4px}#sq12-skp .hr{height:3px;background:#8fa6c8;border-radius:2px;margin:6px 0}#sq12-skp .tk{flex:0 0 calc(20% - 5px);min-width:0;aspect-ratio:1;border:2px solid #e49a3a;background:linear-gradient(#aab,#445);box-sizing:border-box;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}#sq12-skp .tk.sel{border-color:#28e0f0;box-shadow:0 0 0 1px #fff,0 0 0 3px #28c8e0}#sq12-skp .tk.off>*{filter:grayscale(1) brightness(.75)}#sq12-skp .tk small{position:absolute;right:0;bottom:-1px;font-size:.6em;color:#fff;text-shadow:0 0 2px #000}#sq12-skp .nm{font:800 calc(var(--f4,4px)*12) SQPX,system-ui;margin:4px 2px 0}#sq12-skp .cs{color:#1a64e0;margin:2px}#sq12-skp .ds{line-height:1.4;min-height:7em;margin:4px 2px}#sq12-skp .bt{display:flex;gap:6px;margin-top:8px}#sq12-skp .bt button{flex:1;height:38px;line-height:1;padding:0;border-radius:0;background:linear-gradient(#69a8ff,#2a62ea);border:2px solid #e8c04a;color:#fff;font:700 calc(var(--f3,3px)*13) SQPX,system-ui}#sq12-skp .bt button.x{flex:0 0 30%;background:linear-gradient(#999,#555)}';document.head.append(s)}
 const ov=el('div');ov.id='sq12-skp';const kp=el('div',null,'kp');const ic=el('div',null,'ic');
 const nm=el('div',null,'nm'),ds=el('div',null,'ds'),cs=el('div',null,'cs');
 const bt=el('div',null,'bt');const use=el('button','Dùng'),cl=el('button','Đóng');cl.className='x';
 const all=skillsOf(B.elem);let list=all.filter(s=>skLv(c,s)>=1);if(!list.length)list=all.slice(0,1);let idx=0;const tiles=[];
 const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;');
 const live=()=>{const s=list[idx],lv=skLv(c,s);const ok=!!B&&B.turn==='me'&&!B.busy&&!B.over&&lv>=1&&B.me.mp>=s.cost;use.style.opacity=ok?1:.4;use.style.pointerEvents=ok?'auto':'none'};
 const sel=i=>{idx=i;tiles.forEach((t,k)=>t.classList.toggle('sel',k===i));const s=list[i],lv=skLv(c,s);nm.textContent=s.n+(lv>=1?'  (Lv.'+lv+')':'');cs.textContent='Tiêu hao: '+s.cost+' nội lực'+(lv<1?' · Chưa học':'');ds.innerHTML=esc(skDesc(s,Math.max(1,lv))).replace(/\n/g,'<br>').replace(/(\d+(?:[.,]\d+)?%?)/g,'<b style="color:#d02020">$1</b>');live()};
 list.forEach((s,i)=>{const lv=skLv(c,s);const t=el('div',null,'tk'+(lv<1?' off':''));t.append(window.__skIco&&window.__skIco(B.elem,s.idx!=null?s.idx:(s.t||i+1)-1,1.9)||elIcon(B.elem,1.9));t.append(el('small',lv>=1?String(lv):'🔒'));t.onclick=()=>sel(i);tiles.push(t);ic.append(t)});
 use.onclick=()=>{if(use.style.pointerEvents==='none')return;const s=list[idx];ov.remove();skill(s.id)};
 cl.onclick=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)ov.remove()};
 bt.append(use,cl);kp.append(ic,Object.assign(el('div'),{className:'hr'}),nm,cs,ds,bt);frame4(kp);ov.append(kp);ui.append(ov);sel(0);
 const iv=setInterval(()=>{if(!ov.isConnected){clearInterval(iv);return}live()},150)}
function __hintDraw(t){const zf=img('zoomfocus'),k=1+.08*Math.sin(t/160);for(const i of B.hint){const x=OX+i%SIZE*CELL+CELL/2,y=OY+(i/SIZE|0)*CELL+CELL/2,s=(CELL+2)*k;if(zf)cx.drawImage(zf,0,0,42,42,Math.round(x-s/2),Math.round(y-s/2),s,s);else{cx.strokeStyle='#00e8d0';cx.lineWidth=2;cx.strokeRect(x-14,y-14,28,28)}}}
function __sumPanel(m){const d=sd();if(!ui||!W)return;css2();W.dlgOpen=true;softMenu(ui,null);
 if(!document.getElementById('sq-sum2')){const s=document.createElement('style');s.id='sq-sum2';s.textContent='#sq12-sum .sp{left:17%;right:17%;top:15%;padding:4px 6px 8px}#sq12-sum{background:rgba(0,0,0,.55)}#sq12-sum .sp{overflow:visible}#sq12-sum .sp>*:not(.stamp):not(.cn){zoom:.72;position:relative;z-index:1}#sq12-sum .stamp{z-index:0}';document.head.append(s)}
 const o=el('div');o.id='sq12-sum';const box=el('div',null,'sp');
 const G=m.gg+(m.win?m.rew.gold:0),X=m.gx+(m.win?m.rew.xp:0);
 const st=el('div',null,'stamp');const fw=m.win?172:146,fh=m.win?65:56;
 st.style.cssText='position:absolute;right:2px;bottom:2px;transform:rotate(-8deg) scale(.75);transform-origin:right bottom;opacity:.38;pointer-events:none;width:'+fw+'px;height:'+fh+'px;background:url('+dirUrl(m.win?'strwin':'strlose')+') -'+fw+'px 0 no-repeat;image-rendering:pixelated';box.append(st);
 box.append(el('h3','Cấp: '+d.level));
 const hpB=pBar('hp','info/heart',curHp(d)/maxHp(d),curHp(d)+'/'+maxHp(d));
 const xp0=d.xp>=X?d.xp-X:0,g0=d.gold-G;
 const xpB=pBar('xp','info/expicon',0,''),gdB=pBar('gd','info/gold',0,'');
 box.append(hpB,xpB,gdB);
 const setBar=(w,f,txt)=>{w.querySelector('.pbar i').style.width=Math.max(0,Math.min(100,f*100))+'%';w.querySelector('.pbar b').textContent=txt};
 const upd=k=>{const xv=xp0+(d.xp-xp0)*k,gv=g0+(d.gold-g0)*k,nd=need(d.level);setBar(xpB,xv/nd,(xv/nd*100).toFixed(1).replace('.',',')+'% ['+Math.round(xv)+'/'+nd+']');{const gm=((gv%10000)+10000)%10000;setBar(gdB,gm/10000,Math.round(gm)+'/10.000')}};upd(0);
 box.append(Object.assign(el('div'),{className:'hr'}));
 const row=ic=>{const r=el('div',null,'sr');const i=el('i');i.style.backgroundImage='url('+dirUrl(ic)+')';const sp=el('span','0');r.append(i,sp);return [r,sp]};
 const [rg,sg]=row('info/gold'),[rx,sx]=row('info/expicon'),[rp]=row('info/expicon');
 box.append(el('h3','Điểm Thu Thập'),rg,rx);
 const lvl=(m.win&&m.gain.includes('Lên cấp'))?el('div','Lên cấp '+d.level+'!'):null;if(lvl){lvl.style.visibility='hidden';box.append(lvl)}
 if(window.__conv){const cv_=el('div','Đổi '+window.__conv.toLocaleString('vi-VN')+' vàng → '+window.__conv.toLocaleString('vi-VN')+' ken');cv_.style.color='#e08a00';box.append(cv_);window.__conv=0}box.append(el('h3','Điểm Phạt'),rp);
 frame4(box);o.append(box);let fin=0;const close=()=>{if(!fin)return;o.remove();W.dlgOpen=false;if(lvl){infoScreen();const hb=ui.querySelector('.pbar.hp i');if(hb){const w0=hb.style.width;hb.style.transition='none';hb.style.width='0%';hb.offsetWidth;hb.style.transition='width 1.2s linear';hb.style.width=w0}}};o.onclick=close;ui.append(o);
 const steps=Math.max(1,Math.min(30,Math.max(G,X)));let k=0;
 setTimeout(()=>{const iv=setInterval(()=>{if(!o.isConnected){clearInterval(iv);return}k++;const p=Math.min(1,k/steps);sg.textContent=String(Math.round(G*p));sx.textContent=String(Math.round(X*p));upd(p);
  if(k>=steps){clearInterval(iv);if(lvl)lvl.style.visibility='visible';setTimeout(()=>{fin=1},400)}},60)},500)}
window.__battleFix=function(code){
 const rn=(f,n)=>f.toString().replace(n,n.slice(2));
 const sw=(a,b)=>{if(code.includes(a))code=code.split(a).join(b)};
 const s0=code.indexOf('function sumPanel(m){'),s1=code.indexOf('/* ---------- Nhẫn + Thú cưng');
 if(s0>0&&s1>s0)code=code.slice(0,s0)+rn(__frame4,'__frame4')+'\n'+rn(__sumPanel,'__sumPanel')+'\n'+code.slice(s1);
  sw("const box=el('div',null,'sqp-in');ui.append(box);","const box=el('div',null,'sqp-in');ui.append(box);{const fr=el('div');fr.style.cssText='position:absolute;left:4px;right:4px;top:calc(4px + env(safe-area-inset-top,0px));bottom:calc(var(--nbb) + 44px);pointer-events:none;z-index:5';frame4(fr);ui.append(fr)}");
 sw("['Chí Mạng','6%'],['X.Giáp','0%']","['Chí Mạng',Math.round(Math.min(60,8+cc.st.agi*.3))+'%'],['X.Giáp',Math.round(Math.min(60,10+cc.st.int*.3))+'%']");
 sw("['Hút Máu','0%'],['Phản Kích','0%'],['Phản ST','0%']","['Hút Máu',Math.round(Math.min(30,3+cc.st.str*.04))+'%'],['Phản Kích','0%'],['Phản ST',Math.round(Math.min(30,4+cc.st.vit*.05))+'%']");
 sw("const y=btn('Có',()=>{d.remove();surrender()},'yn'),n=btn('Không',()=>d.remove(),'yn');r.append(y,n);d.append(r);ui.append(d)}","const bk=el('div');bk.id='sq12-dlgbk';bk.style.cssText='position:absolute;inset:0;background:rgba(0,0,0,.55);z-index:29';const rm=()=>{d.remove();bk.remove()};bk.onclick=rm;const y=btn('Có',()=>{rm();surrender()},'yn'),n=btn('Không',rm,'yn');r.append(y,n);d.append(r);ui.append(bk,d)}");
 sw("const skLv=(c,s)=>c.sk[s.id]!=null?c.sk[s.id]:(s.root?1:0);","const skLv=(c,s)=>{const r=c.sk[s.id]!=null?c.sk[s.id]:(s.root?1:0);return r<1&&((window.__isAdmin===true&&sd().toolSk)||(window.__isAdmin===true&&B&&B.tmpSk&&!B.over))?1:r};");
 sw("pr=s.par?skLv(cc,SKBY[s.par]):1","pr=s.par?(d.toolSk?(cc.sk[s.par]!=null?cc.sk[s.par]:(SKBY[s.par].root?1:0)):skLv(cc,SKBY[s.par])):1");
 sw("b.disabled=fr<1||lv>=CFG.skillMax;det.append(b)","b.disabled=fr<1||lv>=CFG.skillMax||(d.toolSk&&(cc.sk[s.id]!=null?cc.sk[s.id]:(s.root?1:0))<1);det.append(b)");
 sw("{t:'Hồi đầy máu',fn:()=>{d.hp=maxHp(d);","{t:'Hồi đầy máu',dis:1,fn:()=>{d.hp=maxHp(d);");
 sw("{t:'Nhận tất cả thú cưng',fn:()=>{","{t:'Nhận tất cả thú cưng',dis:1,fn:()=>{");
 sw("{t:'Nhận tất cả đồ',fn:()=>{","{t:d.toolWear?'Khóa đồ theo cấp':'Mở khóa đồ',fn:()=>{d.toolWear=!d.toolWear;if(!d.toolWear)wearFix();save();close_();toastMsg(d.toolWear?'Đã mở khóa: mặc đồ không cần đủ cấp':'Đã khóa lại, đồ thiếu cấp bị tháo')}},{t:'Nhận tất cả đồ',dis:1,fn:()=>{");
 sw("{t:'Mở full kỹ năng',fn:()=>{unlockSkills();close_();toastMsg('Đã mở full kỹ năng 4 hệ')}}","{t:sd().toolSk?'Tắt full kỹ năng':'Mở full kỹ năng',fn:()=>{d.toolSk=!d.toolSk;save();close_();toastMsg(d.toolSk?'Đã mở full kỹ năng (lv1, không cộng điểm được)':'Đã tắt, kỹ năng về như cũ')}}");
 sw(",{t:'Mở full kỹ năng',fn:()=>{unlockSkills();say('Đã mở full kỹ năng 4 hệ');bMenu()}},{t:'Nhận thú cưng',fn:()=>{unlockPets();say('Đã nhận thú cưng');bMenu()}}","");
 sw(",{t:d.unlockAll?'Khóa lại map':'Mở tất cả map',fn:()=>{d.unlockAll=!d.unlockAll;save();say(d.unlockAll?'Đã mở tất cả map':'Đã khóa map');bMenu()}}","");
 sw("{t:'Hồi đầy mana',fn:()=>{B.me.mp=100;B.me.rage=100;refresh();bMenu()}}","{t:'Hồi đầy mana',fn:()=>{B.me.mp=100;B.me.rage=100;B.tmpSk=true;say('Đã mở tạm mọi chiêu (lv1) trong trận này');refresh();bMenu()}}");
 sw("const skFree=(d,c)=>d.level-skUsed(c);","const skFree=(d,c)=>{if(window.__isAdmin===true&&!d.skR3){d.skR3=1;for(const k in d.chars)d.chars[k].sk={};save()}if(skUsed(c)>d.level){c.sk={};save()}return d.level-skUsed(c)};");
 sw("t+Math.max(0,skLv(c,s)-(s.root?1:0))","t+Math.max(0,(c.sk[s.id]!=null?c.sk[s.id]:(s.root?1:0))-(s.root?1:0))");
 sw("W.px=Math.max(20,Math.min(AR.w-20,W.px+W.vx*dt));","W.px=Math.max(20,Math.min(AR.w-20,W.px+W.vx*dt));if(dir)edgeGo(dir);");
 sw("const L=[],q=d.quest;","const L=[],q=d.quest;L.push({y:GY-1,f:()=>edgeArrows()});");
 sw("d.wx=areaId==='hoalu'?300:140;","d.wx=window.__gateX!=null?window.__gateX:(areaId==='hoalu'?300:140);window.__gateX=null;");
 sw("px:Math.min(AR.w-30,d.wx)","px:(window.__gateR?(window.__gateR=0,AR.w-70):Math.min(AR.w-30,d.wx))");
 sw("function unlocked(d,a){return d.unlockAll||a.hub||(a.boss!=null?d.stage>=a.boss:d.stage>=(a.unlock||0))}","function unlocked(d,a){return d.unlockAll||a.hub||(d.opened&&d.opened[a.id])||d.level>=edgeReq(a)}");
 sw("cur?'📍':!open_?'🔒':done?'✅':a.hub?'🏯':'⚔'","!open_?'':a.hub?'🏯':'⚔'");
 sw("cur?'#e0952b':!open_?'#555':done?'#2e8b57':'#c0392b'","!open_?'#4a4f5c':cur?'#e0952b':'#c0392b'");
 sw("b.style.left=p[0]/480*100+'%';b.style.top=p[1]/480*100+'%';","if(!open_){b.append(pic('m/lock',22,26,'',i=>{i.replaceWith(document.createTextNode('🔒'))}))}if(cur){b.classList.add('wcur');const ar=el('div','⬇');ar.className='warr';ar.style.left=p[0]/480*100+'%';ar.style.top='calc('+p[1]/480*100+'% - 46px)';box.append(ar)}b.style.left=p[0]/480*100+'%';b.style.top=p[1]/480*100+'%';");
 sw("el('div',a.boss!=null?'🔒 Cần đánh bại sứ quân khu trước.':'🔒 Cần dẹp '+(a.unlock||0)+' sứ quân.')","el('div','🔒 Cần đạt cấp '+edgeReq(a)+' để mở khóa.')");
 sw("dollL(cx,d,ch(d).eq,row,f,W.px,W.py+cyoff,cface,T,air,S);","{const bl=window.__blinkT&&Date.now()<window.__blinkT;if(bl)cx.globalAlpha=Math.floor(Date.now()/90)%2?.25:1;dollL(cx,d,ch(d).eq,row,f,W.px,W.py+cyoff,cface,T,air,S);cx.globalAlpha=1}");
 sw("function finish(win){const d=sd(),F=B.F;B.over=true;","function finish(win){const d=sd(),F=B.F;B.over=true;window.__blinkT=Date.now()+2600;");
 sw('function worldMap(){',rn(__edgeReq,'__edgeReq')+'\n'+rn(__edgeGo,'__edgeGo')+'\n'+rn(__edgeArrows,'__edgeArrows')+'\nfunction worldMap(){');
 sw("ui.className='world';skin(true);ui.oncontextmenu","window.__curArea=sd().area;if(!sd().toolWear)wearFix();mmKit(window.__curArea);window.__curSig=JSON.stringify([(window.__MAPS||{})[window.__curArea]||0,(window.__mapMons||{})[window.__curArea]||0]);ui.className='world';skin(true);ui.oncontextmenu");
 sw('function worldMap(){',rn(__areaRefresh,'__areaRefresh')+'\nwindow.__areaRefresh=areaRefresh;\nfunction worldMap(){');
 sw("function newMon(i,s){const m=MONS[s[0]];if(!m)return null;return {i,m,lv:lvOf(m,AR.ai),","function newMon(i,s){const q=mmPick(i),m=MONS[q?q.id:s[0]];if(!m)return null;return {i,m,lv:q?q.lv:lvOf(m,AR.ai),");
 sw("for(const s of a.spawns||[]){const m=MONS[s[0]];if(m)L.push('hoalu/m_'+m.id)}","for(const s of a.spawns||[]){const m=MONS[s[0]];if(m)L.push('hoalu/m_'+m.id)}for(const q of mmList(a.id))if(MONS[q.id])L.push('hoalu/m_'+q.id);");
 sw("atk:CFG.hit*.6+lv*.25","atk:CFG.hit*.6+lv*.32");
 sw("ls:Math.min(20,2+lv*.25+b*3)","ls:Math.min(20,2+lv*.28+b*3)");
 sw('function worldMap(){','const QNS='+JSON.stringify(__QNS)+';\n'+rn(__qnList,'__qnList')+'\n'+rn(__qnSt,'__qnSt')+'\n'+rn(__qnPrev,'__qnPrev')+'\n'+rn(__qnKit,'__qnKit')+'\n'+rn(__qnHas,'__qnHas')+'\n'+rn(__qnWear,'__qnWear')+'\n'+rn(__qnReady,'__qnReady')+'\n'+rn(__qnFill,'__qnFill')+'\n'+rn(__qnReward,'__qnReward')+'\n'+rn(__qnKill,'__qnKill')+'\n'+rn(__qnGive,'__qnGive')+'\n'+rn(__qnTgt,'__qnTgt')+'\n'+rn(__qnTgtN,'__qnTgtN')+'\n'+rn(__qnHud,'__qnHud')+'\n'+rn(__npcApply,'__npcApply')+'\n'+rn(__qnNm,'__qnNm')+'\n'+rn(__qnSteps,'__qnSteps')+'\n'+rn(__qnLog,'__qnLog')+'\n'+rn(__npcBase,'__npcBase')+'\n'+rn(__npcLib,'__npcLib')+'\n'+rn(__qnMark,'__qnMark')+'\n'+rn(__qnTalk,'__qnTalk')+'\n'+rn(__qnNpcs,'__qnNpcs')+'\n'+rn(__npcShop,'__npcShop')+'\n'+rn(__ensureVar,'__ensureVar')+'\n'+rn(__mapDrop,'__mapDrop')+'\n'+rn(__baseC,'__baseC')+'\n'+rn(__wearErr,'__wearErr')+'\n'+rn(__wearFix,'__wearFix')+'\n'+rn(__exs,'__exs')+'\n'+rn(__mmKit,'__mmKit')+'\n'+rn(__mmDefaults,'__mmDefaults')+'\n'+rn(__mmList,'__mmList')+'\n'+rn(__mmPick,'__mmPick')+'\nwindow.__mmDefaults=mmDefaults;window.__itIcon=(it,s)=>itIcon(it,s);addEventListener("visibilitychange",()=>{try{if(document.hidden&&W&&!B&&AR){const d=sd();d.wx=W.px;d.wy=W.py;d.area=AR.id}}catch(e){}},true);window.__qnDef=()=>qnList(1);window.__npcLib=npcLib;window.__qnLog=qnLog;window.__qnNm=qnNm;window.__qnSteps=qnSteps;if(!document.getElementById("sq-qcss")){const st=document.createElement("style");st.id="sq-qcss";st.textContent="#sq12-gauge .t{width:64vw}#sq12-gauge .t .qh{margin-top:3px;line-height:1.2;font-size:.85em;text-shadow:1px 1px 0 #000,-1px 0 #000,0 -1px #000}#sq12-gauge .t .qh span{color:#cfe8ff}#sq12-gauge .t .qf span{animation:qfl .7s ease-in-out infinite alternate;font-weight:700}@keyframes qfl{from{color:#ffe14a;text-shadow:0 0 8px #ff9a00,1px 1px 0 #000}to{color:#fff;text-shadow:0 0 2px #000}}.wcur{animation:wpl 1s ease-in-out infinite alternate;box-shadow:0 0 0 3px #ffd54a,0 0 14px 6px #ffb300}@keyframes wpl{from{transform:translate(-50%,-50%) scale(1)}to{transform:translate(-50%,-50%) scale(1.18)}}.warr{position:absolute;font-size:26px;line-height:1;color:#ffd400;text-shadow:0 2px 0 #000,0 0 6px #000;transform:translateX(-50%);pointer-events:none;animation:wbo .6s ease-in-out infinite alternate}@keyframes wbo{from{margin-top:0}to{margin-top:-12px}}";document.head.append(st)}setInterval(()=>{try{if(W&&W.hud){updHud();const h=document.getElementById("sq12-gauge"),t=document.getElementById("g-tools");if(h&&t)t.style.top=Math.max(96,Math.round(h.getBoundingClientRect().bottom+6))+"px"}}catch(e){}},1000);window.__qnNames=()=>QNS;window.__areaLib=()=>DB.areas.map(a=>({id:a.id,n:a.n,req:edgeReq(a)}));window.__monLib=()=>Object.values(MONS).map(m=>({id:m.id,n:m.n,el:m.el,tier:m.tier}));\nfunction worldMap(){');
 sw("if(i.jump)s.push('Nhảy +'+i.jump+'% (nhảy cao hơn ngoài bản đồ)');","if(i.jump)s.push('Nhảy +'+i.jump+'% (nhảy cao hơn ngoài bản đồ)');if(i.crit)s.push('Chí mạng +'+i.crit+'%');if(i.pierce)s.push('Xuyên giáp +'+i.pierce+'%');if(i.dodge)s.push('Né +'+i.dodge+'%');if(i.reflect)s.push('Phản sát thương +'+i.reflect+'%');if(i.ls)s.push('Hút máu +'+i.ls+'%');");
 sw("function fight(mon,boss){const d=sd(),ps=pstat(d);let foe;","function fight(mon,boss){const d=sd(),ps=pstat(d);let foe;{const c0=ch(d),w0=c0.eq.weapon&&ITEM[c0.eq.weapon];if(!w0){toastMsg('Cần trang bị vũ khí mới đánh được quái!');return}}");
 sw("det.append(btn(on?'Tháo':own?'Mặc':'Nhận và mặc',()=>{if(!own)d.inv.push(it.id);","det.append(btn(on?'Tháo':own?'Mặc':'Nhận và mặc',()=>{{const w=wearErr(d,it);if(!on&&w){toastMsg(w);return}}if(!own)d.inv.push(it.id);");
 sw("bt.append(btn(on?'Tháo':'Mặc',()=>{cc.eq[it.slot]=on?null:it.id;","bt.append(btn(on?'Tháo':'Mặc',()=>{{const w=wearErr(d,it);if(!on&&w){toastMsg(w);return}}cc.eq[it.slot]=on?null:it.id;");
 sw("'body_'+d.gender,eq.cloth,","'body_'+d.gender,(eq.cloth||baseC(d.gender)),");
 sw("d.inv=d.inv.filter(id=>ITEM[id]);","try{for(const c of Object.values(d.chars||{}))for(const v of Object.values(c.eq||{}))ensureVar(v)}catch(e){}d.inv.forEach(ensureVar);d.inv=d.inv.filter(id=>ITEM[id]);");
 sw("if(d.gotAll!==ITEMS.length&&ITEMS.length){","if(d.gotAll!==ITEMS.length&&ITEMS.length&&!d.noAll){");
 sw("const fresh=()=>({name:'',","const fresh=()=>({noAll:1,name:'',");
 sw("if(!F.boss&&Math.random()<.3&&d.inv.length<bagCap(d)){const pool=ITEMS.filter(i=>i.lv<=d.level+2&&!d.inv.includes(i.id));if(pool.length){const it=pool[Math.random()*pool.length|0];d.inv.push(it.id);gain+=' · Nhận '+it.n}}","if(!F.boss)gain+=mapDrop(d)");
 sw("const o=buildArea0(id);return window.__mapFix?window.__mapFix(o):o","const o=buildArea0(id);return qnNpcs(window.__mapFix?window.__mapFix(o):o)");
 sw("else if(n.act==='map'){closeDlg();worldMap()}","else if(n.act==='qn'){qnTalk(n)}else if(n.act==='shopw'||n.act==='shopc'||n.act==='shopg'){npcShop(n,0)}else if(n.act==='map'){closeDlg();worldMap()}");
 sw("sheetDraw(n.spr,0,Math.floor(T*2.5+n.x)%2,n.x,GY,fl,S);","if(n.flt)cx.filter=n.flt;sheetDraw(n.spr,0,Math.floor(T*2.5+n.x)%2,n.x,GY,fl,S*(n.sc||1));if(n.flt)cx.filter='none';");
 sw("image-rendering:pixelated';const g=c.getContext('2d');g.imageSmoothingEnabled=false;const im=img('hoalu/c_'+n.spr)","image-rendering:pixelated'+(n.flt?';filter:'+n.flt:'');const g=c.getContext('2d');g.imageSmoothingEnabled=false;const im=img('hoalu/c_'+n.spr)");
 sw("if(W.saveT>6){W.saveT=0;d.wx=W.px;d.wy=W.py}","if(W.saveT>2){W.saveT=0;d.wx=W.px;d.wy=W.py}");
 sw("if((n.act==='quest'&&q.state!==1)||","if((n.act==='qn'&&qnMark(n))||(n.act==='quest'&&q.state!==1)||");
 sw("lien:{name:'Đinh Liễn',spr:'lien',act:'quest'}","lien:{name:'Đinh Liễn',spr:'lien',act:'talk',say:['Cha ta đang lo dẹp loạn mười hai sứ quân.','Ta muốn lớn nhanh để giúp cha cầm quân.']}");
 sw("if(!F.boss)gain+=mapDrop(d)","if(!F.boss){gain+=mapDrop(d);qnKill(F)}");
 sw("+(q.state===1?' · 📜'+q.kills+'/'+CFG.questKills:q.state===2?' · 📜 Xong':'')","+qnHud()");
 sw("function dollL(c,d,eq,row,f,x,y,face,T,air,s){s=s||CFG.scale;",'window.__tryGo=function(){try{const m=Object.values(MONS).find(x=>x&&x.n);if(!m||!W)return;engage({m:m,lv:1,x:W.px,y:W.py,alive:true,trial:1,hurtT:0,mode:"walk"})}catch(e){toastMsg("Lỗi vào trận thử")}};function dollL(c,d,eq,row,f,x,y,face,T,air,s){s=s||CFG.scale;');
 sw("for(const k of order){if(!k)continue;const im=img('hoalu/l_'+k);if(im)c.drawImage(im,f*cw,row*ch,cw,ch,-MAN.ax,-MAN.ay,cw,ch)}",'if(window.__trialIm)c.drawImage(window.__trialIm,f*cw,row*ch,cw,ch,-MAN.ax,-MAN.ay,cw,ch);else for(const k of order){if(!k)continue;const im=img("hoalu/l_"+k);if(im)c.drawImage(im,f*cw,row*ch,cw,ch,-MAN.ax,-MAN.ay,cw,ch)}');
 sw("function finish(win){const d=sd(),F=B.F;B.over=true;window.__blinkT=Date.now()+2600;B.busy=true;let gain;",'function finish(win){const d=sd(),F=B.F;B.over=true;window.__blinkT=Date.now()+2600;B.busy=true;let gain;if(F.mon&&F.mon.trial){say(win?"Thắng thử! (không tính thưởng)":"Thua thử (không mất gì)");B.dead={who:win?"foe":"me",t0:now_()};const b0=B;setTimeout(()=>{if(B===b0)B.result=win?"THẮNG":"THUA"},1100);setTimeout(()=>{if(B===b0)backToWorld()},2600);return}');
 sw("function surrender(){const d2=sd();if(B){d2.hp=Math.max(1,B.me.hp);",'function surrender(){const d2=sd();if(B&&!(B.mon&&B.mon.trial)){d2.hp=Math.max(1,B.me.hp);');
 sw('function hurt(u,n,col){','function hurt0(u,n,col){');
 sw("healUp(who,n*CFG.heal*(mine?1:.5))","healUp(who,n*CFG.heal*(mine?1+(d.level-1)*.03:.5))");
 sw('function endTurn(extra){',"function csx(isMe){if(isMe){const d=sd(),st=ch(d).st,ex=exs(d);return {crit:Math.min(75,8+st.agi*.3+ex.crit),pierce:Math.min(70,10+st.int*.3+ex.pierce),dodge:Math.min(50,pstat(d).dodge+ex.dodge),reflect:Math.min(45,4+st.vit*.05+ex.reflect),ls:Math.min(40,3+st.str*.04+ex.ls)}}const lv=B.F.lvl||1,b=B.F.boss!=null?1:0;return {crit:Math.min(40,5+lv*.4+b*5),pierce:Math.min(50,6+lv*.8+b*6),dodge:Math.min(20,3+lv*.5),reflect:Math.min(20,3+lv*.3+b*4),ls:Math.min(20,2+lv*.25+b*3)}}\nfunction hurt(u,n,col){const toMe=u===B.me,A=csx(!toMe),D=csx(toMe),at=toMe?B.foe:B.me,x=toMe?56:188;{const dl=toMe?(B.F.lvl||1)-sd().level:sd().level-(B.F.lvl||1);n*=1+Math.max(-.3,Math.min(.3,dl*.03))}\n if(Math.random()*100<D.dodge){say(toMe?'N\u00e9 \u0111\u01b0\u1ee3c \u0111\u00f2n!':B.foe.name+' n\u00e9 \u0111\u01b0\u1ee3c!');ft(x,268,'N\u00e9!','#9fe8ff',12);return}\n const crit=Math.random()*100<A.crit;if(crit)n*=1.5;\n const df=toMe?pstat(sd()).def:(B.F.lvl||1)*.6,dfe=df*(1-A.pierce/100);n*=30/(30+dfe*2);\n if(toMe){n*=ADV(B.F.elem,B.elem)?1.25:ADV(B.elem,B.F.elem)?.8:1;if(B.weak)n*=1-B.weak.f;if(B.sh>0){const ab=Math.min(B.sh,n);B.sh-=ab;n-=ab;ft(56,258,'-'+Math.round(ab),'#6ec8ff');if(n<1){B.hit={who:'me',t:now_()};return}}}\n const dm=Math.round(n);u.hp=Math.max(0,u.hp-dm);\n ft(x,268,'-'+dm,crit?'#ffd23a':(col||'#fff'),crit?22:(dm>=40?20:10));\n if(crit)ft(x,242,'Ch\u00ed m\u1ea1ng!','#ff5a3a',11);\n if(df>3&&A.pierce>0)ft(x+(toMe?20:-20),284,'Xuy\u00ean gi\u00e1p','#c0a0ff',8);\n B.hit={who:toMe?'me':'foe',t:now_()};\n if(dm>0&&A.ls>0){const h=Math.round(dm*A.ls/100);if(h>0){at.hp=Math.min(at.max,at.hp+h);ft(toMe?188:56,250,'+'+h+' H\u00fat m\u00e1u','#ff6a8a',9)}}\n if(dm>0&&D.reflect>0&&u.hp>0){const r=Math.round(dm*D.reflect/100);if(r>0){at.hp=Math.max(0,at.hp-r);ft(toMe?188:56,232,'Ph\u1ea3n -'+r,'#ffa040',9)}}}\nfunction selfFx(s,x){const e=s.el,y=278;if(/^(buff|speed|shield|light)$/.test(s.fx))return;\n if(e===0){fxS('fire_aura_effect',32,32,3,6,x,y-4,2.2,800,{loops:2});fxSpark(x,y,0,4,22)}\n else if(e===1){for(let i=0;i<3;i++)fxS('lightning_body_effect',96,96,4,12,x+rr(-16,16),y-20,.8,180,{delay:i*110,fr0:[0,2,4,6,8,10][rr(0,5)|0],pulse:1,add:1});fxS('characterlightningblue',50,54,6,6,x,y,1.4,600,{});fxSpark(x,y,1,4,22)}\n else if(e===2){fxS('ice_aura_effect',32,32,3,6,x,y-4,2.2,800,{add:1,loops:2});fxSpark(x,y,2,4,22)}\n else{fxS('aura1',45,48,1,1,x,y-4,1.6,800,{pulse:1,add:1});fxSpark(x,y,2,4,22)}}\nfunction endTurn(extra){");
 sw('const dragon=()=>{','selfFx(s,sx);const dragon=()=>{');
 sw('const wait=ms=>new Promise(r=>setTimeout(r,ms));','const wait=ms=>new Promise(r=>setTimeout(r,Math.round(ms*1.5)));');
 sw('foeStart(t)},650)}}','foeStart(t)},1150)}}');
 sw('setTimeout(()=>{if(t===token)endTurn(false)},1000);return}','setTimeout(()=>{if(t===token)endTurn(false)},1500);return}');
 sw('t-f.t0<1000);for(const f of B.ft){const p=(t-f.t0)/1000;cx.globalAlpha=1-p*.6;PT(cx,f.t,f.x,f.y-p*26,','t-f.t0<1700);for(const f of B.ft){const p=(t-f.t0)/1700;cx.globalAlpha=Math.min(1,2.2-p*1.8);PT(cx,f.t,f.x,f.y-p*40,');
 sw('else{d.losses++;','else{d.gold=Math.max(0,d.gold-Math.round(B.gg||0));d.xp=Math.max(0,d.xp-Math.round(B.gx||0));d.losses++;');
 sw("{t:'Đầu hàng',fn:()=>{cl();confirmExit()}}","{t:'Thu hoạch: '+Math.round(B.gg||0)+' vàng · '+Math.round(B.gx||0)+' EXP',fn:bMenu},{t:'Đầu hàng',fn:()=>{cl();confirmExit()}}");
 sw('{"k":"str","n":"Sức mạnh","d":"+0.4 ATK"}','{"k":"str","n":"Vàng","d":"+2% vàng nhặt mỗi điểm"}');
 sw("['Cường Lực','str',0]","['Vàng','str',0]");
 sw("atk:atk+c.st.str*.4,","atk:atk+(d.level-1)*.5,");
 sw("cc.st.str*.4*1+ps.atk","ps.atk");
 sw('function bMenu(){',rn(__bSkillPanel,'__bSkillPanel')+'\n'+rn(__hintDraw,'__hintDraw')+'\nfunction bMenu(){');
 sw("{t:'Tuyệt Chiêu',sub:1,fn:skl}","{t:'Tuyệt Chiêu',sub:1,fn:()=>{cl();bSkillPanel()}}");
 sw("let sc=1;if(type===8)sc=1+.05*Math.sin(t/90);","let sc=1;");
 sw("if(B.sel>=0&&!B.busy)selOverlay(t);","if(B.sel>=0&&!B.busy)selOverlay(t);if(B.hint&&!B.busy&&B.turn==='me'&&!B.over)hintDraw(t);");
 sw("B.tl-=.06;if(B.tl<=0){B.tl=45;","B.tl-=.06;if(B.tl<=11&&!B.hint){const mv=moves(B.g);if(mv.length){const k=mv[Math.random()*mv.length|0];B.hint=[k.a,k.b];say('Gợi ý: thử đổi 2 ô đang sáng')}}if(B.tl<=0){B.hint=null;B.tl=20;");
  sw("const im=img(f.name);if(!im)continue;","if(f.k==='z'){if(p0>=1)continue;const fl=Math.floor(t/55),rs=n=>{const v=Math.sin((fl*97+n*131)*12.9898)*43758.5453;return v-Math.floor(v)},al=p0<.7?1:(1-p0)/.3;cx.save();cx.globalCompositeOperation='lighter';cx.lineJoin='round';cx.lineCap='round';for(let ps=0;ps<3;ps++){cx.beginPath();let n=0;for(let i=0;i<f.pts.length-1;i++){const x1=f.pts[i][0],y1=f.pts[i][1],dx=f.pts[i+1][0]-x1,dy=f.pts[i+1][1]-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,sg=Math.max(3,Math.round(L/7));if(i===0)cx.moveTo(x1,y1);for(let k=1;k<=sg;k++){const u=k/sg,o=k===sg?0:(rs(n++)-.5)*13;cx.lineTo(x1+dx*u+nx*o,y1+dy*u+ny*o)}}cx.strokeStyle=ps===0?'rgba(70,110,255,.35)':ps===1?'rgba(150,210,255,.9)':'#ffffff';cx.lineWidth=ps===0?6:ps===1?2.5:1;cx.globalAlpha=al*(rs(99+ps)<.15?.3:1);cx.stroke()}cx.fillStyle='#fff7a0';for(const q of f.pts){cx.globalAlpha=al*(rs(q[0]|0)<.5?1:.3);cx.fillRect(Math.round(q[0])-1,Math.round(q[1])-1,3,3)}cx.restore();continue}"+"const im=img(f.name);if(!im)continue;");
 sw("async function smash(","function fxZap(cells){const P=[...cells].map(c=>[OX+c%SIZE*CELL+14,OY+(c/SIZE|0)*CELL+14]);if(!P.length)return;let cur=P.splice(Math.random()*P.length|0,1)[0];const ch=[[cur[0],OY-24],cur];while(P.length&&ch.length<16){let bi=0,bd=1e9;P.forEach((q,i)=>{const d=(q[0]-cur[0])**2+(q[1]-cur[1])**2;if(d<bd){bd=d;bi=i}});cur=P.splice(bi,1)[0];ch.push(cur)}B.fx.push({k:'z',pts:ch,t0:now_(),dur:430});B.fx.push({k:'z',pts:ch.slice().reverse(),t0:now_()+170,dur:330})}\nasync function smash(");
 sw("if(kind==='l'){for(const c of cells){","if(kind==='l'){fxZap(cells);for(const c of cells){");
 sw("async function play(a,b){const t=token;B.busy=true;","async function play(a,b){const t=token;B.hint=null;B.busy=true;");
 sw("if(B.turn==='me'){B.tl=45;B.busy=false;","if(B.turn==='me'){B.tl=20;B.hint=null;B.busy=false;");
 sw("left:1,tl:45,","left:1,tl:20,");
 sw("if(!B.msg.textContent.includes('choáng'))say(n>0","if(!B.msg.textContent.includes('choáng')&&!B.reshuf)say(n>0");
 sw("if(!moves(B.g).length){B.g=newGrid();say('Hết nước đi!')}","if(!moves(B.g).length){B.g=newGrid();B.reshuf=1;setTimeout(()=>{if(B)B.reshuf=0},1800);const all=new Set();for(let i=0;i<SIZE*SIZE;i++){all.add(i);if(i%3===0)fxSpark(OX+i%SIZE*CELL+14,OY+(i/SIZE|0)*CELL+14,0,4,14)}B.flash={cells:all,f:3};setTimeout(()=>{if(B)B.flash=null},450);fallAnim(new Array(SIZE*SIZE).fill(SIZE));say('Hết nước đi! Đổi cờ');ct('Hết nước đi! Đổi cờ')}");

 /* bàn cờ 8x12 */
 sw("SIZE=8,CELL=28,OX=8,OY=8;","SIZE=8,ROWS=12,DY=112,CELL=28,OX=8,OY=8;");
 {const r0=code.indexOf('function runs(g){'),r1=code.indexOf('const swap=(g,a,b)');
  if(r0>0&&r1>r0)code=code.slice(0,r0)+"function runs(g){const out=[];for(let dir=0;dir<2;dir++){const A=dir?SIZE:ROWS,L=dir?ROWS:SIZE;for(let a=0;a<A;a++){let s=0;const at=b=>dir?b*SIZE+a:a*SIZE+b;\n for(let b=1;b<=L;b++)if(b===L||KT(g[at(b)])!==KT(g[at(s)])){if(b-s>=3){const cells=[];for(let k=s;k<b;k++)cells.push(at(k));out.push({type:KT(g[at(s)]),cells})}s=b}}}return out}\n"+code.slice(r1)}
 sw("let w=SIZE-1;for(let y=SIZE-1;y>=0;y--)","let w=ROWS-1;for(let y=ROWS-1;y>=0;y--)");
 sw("x<SIZE&&y<SIZE)cells.add(y*SIZE+x)","x<SIZE&&y<ROWS)cells.add(y*SIZE+x)");
 sw("y=ri(1,SIZE-2)","y=ri(1,ROWS-2)");
 sw("x=ri(0,SIZE-1),y=ri(0,SIZE-1)","x=ri(0,SIZE-1),y=ri(0,ROWS-1)");
 sw("const hz=Math.random()<.5,r=ri(0,SIZE-1);for(let q=0;q<SIZE;q++){","const hz=Math.random()<.5,r=ri(0,(hz?ROWS:SIZE)-1);for(let q=0;q<(hz?SIZE:ROWS);q++){");
 sw("if(x<0||y<0||x>=SIZE||y>=SIZE)continue;","if(x<0||y<0||x>=SIZE||y>=ROWS)continue;");
 sw("if(nx<0||ny<0||nx>=SIZE||ny>=SIZE)continue;","if(nx<0||ny<0||nx>=SIZE||ny>=ROWS)continue;");
 sw("x>=0&&x<SIZE&&y>=0&&y<SIZE?y*SIZE+x:-1","x>=0&&x<SIZE&&y>=0&&y<ROWS?y*SIZE+x:-1");
 sw("if(nx>=0&&nx<SIZE&&ny>=0&&ny<SIZE)play(","if(nx>=0&&nx<SIZE&&ny>=0&&ny<ROWS)play(");
 sw("*320/r.height-OY)/CELL)","*432/r.height-OY)/CELL)");
 sw("cx.fillRect(OX,OY,SIZE*CELL,SIZE*CELL);","cx.fillRect(OX,OY,SIZE*CELL,ROWS*CELL);");
 sw("cx.rect(OX,OY,SIZE*CELL,SIZE*CELL);","cx.rect(OX,OY,SIZE*CELL,ROWS*CELL);");
 sw("cv.width=240;cv.height=320;","cv.width=240;cv.height=432;");
 sw("(innerHeight-100)*dpr/320)*2)/2","(document.getElementById('sq12-bar')?document.getElementById('sq12-bar').getBoundingClientRect().top:innerHeight-70)*dpr/432)*8)/8");
 sw("Math.min(innerWidth/240,(innerHeight-100)/320))","Math.min(innerWidth/240,(document.getElementById('sq12-bar')?document.getElementById('sq12-bar').getBoundingClientRect().top:innerHeight-70)/432))");
 sw("cv.style.height=320*k+'px'","cv.style.height=Math.max(432*k,Math.min(432*k*1.06,(document.getElementById('sq12-bar')?document.getElementById('sq12-bar').getBoundingClientRect().top:innerHeight-70)))+'px'");
 sw("if(bg)cx.drawImage(bg,0,0,240,320);else{cx.fillStyle='#1c2b40';cx.fillRect(0,0,240,320)}","if(bg){const kx=bg.width/240,ky=bg.height/320;cx.drawImage(bg,0,0,bg.width,16*ky,0,0,240,16);cx.drawImage(bg,0,16*ky,bg.width,208*ky,0,16,240,208+DY);cx.drawImage(bg,0,224*ky,bg.width,96*ky,0,224+DY,240,96)}else{cx.fillStyle='#1c2b40';cx.fillRect(0,0,240,432)}");
 sw("artDraw('me',46,true);artDraw('foe',198,false);","cx.save();cx.translate(0,DY);artDraw('me',46,true);artDraw('foe',198,false);");
 sw("if(B.ct&&t-B.ct.t0<1400)PT(cx,B.ct.t,120,150,{al:'center',sz:20})}","cx.restore();if(B.ct&&t-B.ct.t0<1400)PT(cx,B.ct.t,120,176,{al:'center',sz:20})}");
 sw("cx.fillRect(0,96,240,64);","cx.fillRect(0,144,240,64);");
 sw("Math.round(128-fh*s/2)","Math.round(176-fh*s/2)");
 sw("PT(cx,B.result,120,138,","PT(cx,B.result,120,186,");
 sw("const ex=OX+c%SIZE*CELL+14,ey=OY+(c/SIZE|0)*CELL+14;","const ex=OX+c%SIZE*CELL+14,ey=OY-DY+(c/SIZE|0)*CELL+14;");
 sw("const ex=OX+x*CELL+14,ey=OY+y*CELL+14,","const ex=OX+x*CELL+14,ey=OY-DY+y*CELL+14,");
 sw("const ex=OX+c%SIZE*CELL+CELL/2,ey=OY+(c/SIZE|0)*CELL+CELL/2;","const ex=OX+c%SIZE*CELL+CELL/2,ey=OY-DY+(c/SIZE|0)*CELL+CELL/2;");
 sw("fxSpark(OX+j%SIZE*CELL+14,OY+(j/SIZE|0)*CELL+14,","fxSpark(OX+j%SIZE*CELL+14,OY-DY+(j/SIZE|0)*CELL+14,");
 sw("fxSpark(OX+i%SIZE*CELL+14,OY+(i/SIZE|0)*CELL+14,","fxSpark(OX+i%SIZE*CELL+14,OY-DY+(i/SIZE|0)*CELL+14,");
 /* kiếm đỏ: xếp 5+ hoặc 2 hàng 3 giao nhau (T, L, +), giữ 1 viên */
 sw("if(sz>=4){const cross=","if(G_.type===0&&(G_.runs.some(m=>m.cells.length>=5)||all.some(c=>G_.runs.filter(m=>m.cells.includes(c)).length>1))){const cross=");
 sw("if(sz>=5){const k2=all.find(c=>c!==k&&!flames.includes(c));if(k2!=null)keep.add(k2)}","");

 /* khung game sát thanh xanh */
 sw("availH=Math.max(200,innerHeight-232)*dpr","availH=Math.max(200,(document.getElementById('sq12-bar')?document.getElementById('sq12-bar').getBoundingClientRect().top:innerHeight-218))*dpr");
 sw("h=Math.floor(availH/k),w=Math.max(200","h=Math.ceil(availH/k),w=Math.max(200");
 /* cộng điểm: chỉ hiện +/− khi có điểm; nút Lưu khi có thay đổi */
 sw("function infoScreen(sel){const d=sd(),cc=ch(d),ps=pstat(d);sel=sel||0;const rd=()=>infoScreen(sel);","function infoScreen(sel,again){const d=sd(),cc=ch(d),ps=pstat(d);sel=sel||0;if(!again||!window.__st0)window.__st0=JSON.stringify(cc.st);const st0=JSON.parse(window.__st0);const chg=()=>S4.some(x=>cc.st[x[1]]!==st0[x[1]]);const rd=()=>infoScreen(sel,1);");
 sw("const rl=el('span',REALM","const rl=el('span',REALM");
 sw("if(sel===i){const mk=(t,fn,ok)=>{const b=btn(t,fn,'pm');b.disabled=!ok;return b};r.append(mk('−',()=>{cc.st[k]--;save();rd()},cc.st[k]>0),mk('+',()=>{cc.st[k]++;save();rd()},fr>0))}","if(fr>0||chg()){const mk=(t,fn,ok)=>{const b=btn(t,fn,'pm');b.disabled=!ok;return b};r.append(mk('−',()=>{cc.st[k]--;sel=i;rd()},cc.st[k]>st0[k]),mk('+',()=>{cc.st[k]++;sel=i;rd()},fr>0))}");
 sw("box.append(pr,Object.assign(el('div'),{className:'hr'}));\n const g=el('div',null,'sgrid')","box.append(pr);if(chg()){const sv=btn('Lưu',()=>{save();window.__st0=JSON.stringify(cc.st);rd()},'on');sv.style.cssText+=';display:block;margin:6px auto;min-width:40%';box.append(sv)}box.append(Object.assign(el('div'),{className:'hr'}));\n const g=el('div',null,'sgrid')");
 {const i0=code.indexOf('function infoScreen(sel,again){');if(i0>0){const j=code.indexOf("panel({onLeft:()=>charMenu()})",i0);if(j>0&&j-i0<300)code=code.slice(0,j)+"panel({onLeft:()=>{try{ch(sd()).st=JSON.parse(window.__st0)}catch(e){}window.__st0=null;charMenu()}})"+code.slice(j+"panel({onLeft:()=>charMenu()})".length)}}

 /* ken / vàng */
 sw("d.gold+=n;B.gg=(B.gg||0)+n","{const gn=Math.round(n*(1+ch(d).st.str*.02));gainGold(d,gn);B.gg=(B.gg||0)+gn}");
 sw("d.gold+=gold;d.xp+=xp;d.wins++","gold=Math.round(gold*(1+ch(d).st.str*.02));gainGold(d,gold);d.xp+=xp;d.wins++");
 sw("d.gold+=CFG.questGold;","gainGold(d,CFG.questGold);");
 sw("{t:'+1000 vàng',fn:()=>{d.gold+=1000;","{t:'+1000 ken',fn:()=>{d.ken=(d.ken||0)+1000;");
 sw("if(d.gold<CFG.potionPrice){toastMsg('Chưa đủ vàng');return}d.gold-=CFG.potionPrice;","if((d.ken||0)<CFG.potionPrice){toastMsg('Chưa đủ ken');return}d.ken-=CFG.potionPrice;");
 sw("' vàng)',()=>{if(d.gold<CFG.potionPrice*n)return;d.gold-=CFG.potionPrice*n;","' ken)',()=>{if((d.ken||0)<CFG.potionPrice*n)return;d.ken-=CFG.potionPrice*n;");
 sw("' · Vàng '+d.gold","' · Ken '+(d.ken||0)");
 sw("d.gold+=Math.max(1,it.lv*5)","d.ken=(d.ken||0)+Math.max(1,it.lv*5)");
 sw("d.checkin=day;d.gold+=100;save();b.append(el('div','Điểm danh thành công! +100 vàng'))","d.checkin=day;d.ken=(d.ken||0)+100;save();b.append(el('div','Điểm danh thành công! +100 ken'))");
 sw("if(d.gold<10)return;d.gold-=10;","if((d.ken||0)<10)return;d.ken-=10;");
 sw("Object.assign(el('div','0 KEN'),{style:'color:#f08a00;margin-top:6px'})","Object.assign(el('div',(d.ken||0).toLocaleString('vi-VN')+' KEN'),{style:'color:#f08a00;margin-top:6px'})");
 sw("label(d.name,W.px,W.py-MAN.ay*S+14,'#9fe8ff');","label('[Lv.'+d.level+'] '+d.name,W.px,W.py-MAN.ay*S+14,'#9fe8ff');");
 sw("function bMenu(){","function gainGold(d,n){d.gold=(d.gold||0)+n;if(d.gold>=10000){const k=Math.floor(d.gold/10000)*10000;d.gold-=k;d.ken=(d.ken||0)+k;window.__conv=(window.__conv||0)+k;try{if(!B&&W)toastMsg('Đổi '+k.toLocaleString('vi-VN')+' vàng thành '+k.toLocaleString('vi-VN')+' ken')}catch(e){}}}\nfunction bMenu(){");
 sw("function sd(){let d=G.data.sq12;if(!d)d=G.data.sq12=fresh();","function sd(){let d=G.data.sq12;if(!d)d=G.data.sq12=fresh();if(d.ken===undefined){d.ken=d.gold||0;d.gold=0}");

 /* hud / thanh game / chân dung */
 sw("const d=sd(),q=d.quest,h=W.hud;","const d=sd(),q=d.quest,h=W.hud;if(!document.getElementById('sq-hud2')){const st=document.createElement('style');st.id='sq-hud2';st.textContent='#sq12-gauge .tk b{position:absolute;left:0;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center;font:400 calc(var(--f3,3px)*8) SQPX,system-ui;color:#fff;text-shadow:0 0 2px #000,0 0 2px #000;white-space:nowrap}';document.head.append(st)}const ta=h.querySelector('.ta'),tb=h.querySelector('.tb');if(ta)ta.textContent=curHp(d)+'/'+maxHp(d);if(tb)tb.textContent=(100*d.xp/need(d.level)).toFixed(1).replace('.',',')+'% ['+d.xp+'/'+need(d.level)+']';");
 sw("d.name+' · Cấp '+d.level+' · HP '+curHp(d)+'/'+maxHp(d)+' · 💰'+d.gold+' · 🧪'+d.potions+(","'<span style=\"color:#ffa21a\">'+(d.ken||0).toLocaleString('vi-VN')+' Ken</span>'+(");
 sw("h.querySelector('.t').textContent=","h.querySelector('.t').innerHTML=");
 sw("d.name+' · Cấp '+d.level+' · HP '+curHp(d)+'/'+maxHp(d)+' · 💰'+d.gold+' · 🧪'+d.potions+qnHud()","qnHud()");
 sw("W.clock.textContent=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0')+' · 💰 '+d.gold","W.clock.textContent=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0')");
 sw("<div class=\"tk t1\"><i class=\"a\"></i></div><div class=\"tk t2\"><i class=\"b\"></i></div>","<div class=\"tk t1\"><i class=\"a\"></i><b class=\"ta\"></b></div><div class=\"tk t2\"><i class=\"b\"></i><b class=\"tb\"></b></div>");
 sw("(d.xp/need(d.level)*100).toFixed(1).replace('.',',')+'%')","(d.xp/need(d.level)*100).toFixed(1).replace('.',',')+'% ['+d.xp+'/'+need(d.level)+']')");
 sw("cface=mv&&ph%2?-1:1","cface=W.face");
 sw("'Cấp',d.level+'  ['+need(d.level)+']')","'Cấp',''+d.level)");
 sw("function pBar(cls,icon,frac,txt){","function pBar(cls,icon,frac,txt){pbarCss();");
 sw("function bMenu(){","function pbarCss(){if(window.__pbc&&window.__pbc.ok)return;const mk=(n,f)=>{const im=img(n);if(!im||!im.width)return null;const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');const fx=()=>{const W=c.width,H=c.height;g.drawImage(c,1,0,1,H,0,0,1,H);g.drawImage(c,W-2,0,1,H,W-1,0,1,H)};if(f==='red'){g.drawImage(im,0,0);const id=g.getImageData(0,0,c.width,c.height),p=id.data;for(let i=0;i<p.length;i+=4){const v=Math.max(p[i],p[i+1],p[i+2]);p[i]=v;p[i+1]=p[i+2]=Math.round(v*.14)}g.putImageData(id,0,0);fx();return c.toDataURL()}if(f)g.filter=f;g.drawImage(im,0,0);g.filter='none';fx();return c.toDataURL()};\n const hp=mk('play/hpbar','red'),xp=mk('play/hpbar','hue-rotate(170deg) saturate(1.2)'),gd=mk('play/powerbar');\n if(!window.__pbc){window.__pbc={};try{preload(['play/hpbar','play/powerbar'])}catch(e){}}\n let st=document.getElementById('sq-pbar');if(!st){st=document.createElement('style');st.id='sq-pbar';document.head.append(st)}\n const R=(c,u)=>u?'.pbar.'+c+' i{background:url('+u+') 0 0/100% 100% no-repeat;image-rendering:pixelated}':'';\n st.textContent='.pbar{background:#1c1c1c!important;border:2px solid #e4912f!important;border-radius:2px}.pbar b{color:#fff;text-shadow:0 0 2px #000,0 0 2px #000;font-size:.85em}'+R('hp',hp)+R('xp',xp)+'.pbar.gd i{background:linear-gradient(#fff0a0,#ffc83a 45%,#d08a10)!important}';\n if(hp&&xp&&gd)window.__pbc.ok=1;else setTimeout(()=>{window.__pbc.ok=0;if(document.getElementById('sq-pbar'))pbarCss()},500)}\nfunction bMenu(){");
 code=code.split("SIZE*SIZE").join("SIZE*ROWS");
 return code};
const QJS="\nconst DEFQ=[{id:'q1',name:'\u0110\u1ebfn Ch\u00f9a ph\u00eda \u0110\u00f4ng Hoa L\u01b0',desc:'\u0110i \u0111\u1ebfn cu\u1ed1i b\u00ean ph\u1ea3i khu Hoa L\u01b0 (ch\u1ed7 ch\u00f9a). \u0110i b\u1eb1ng c\u00e1ch n\u00e0o c\u0169ng \u0111\u01b0\u1ee3c.',type:'reach',area:'hoalu',x:2420,r:110,gold:200}];\nconst QL=()=>[];\nfunction qsOf(d){d.qs=d.qs||{};if(d.q1&&!d.qs.q1)d.qs.q1={s:d.q1.s,n:0};return d.qs}\nfunction qst(d,q){const a=qsOf(d);return a[q.id]||(a[q.id]={s:0,n:0})}\nfunction qProg(d,q,st){if(st.s===0)return'Ch\u01b0a nh\u1eadn';if(st.s===2)return'\u2714 \u0110\u00e3 ho\u00e0n th\u00e0nh';return q.type==='kill'?'\u0110ang l\u00e0m: di\u1ec7t '+st.n+'/'+q.n:q.type==='level'?'\u0110ang l\u00e0m: c\u1ea5p '+d.level+'/'+q.n:'\u0110ang l\u00e0m: ch\u01b0a \u0111\u1ebfn n\u01a1i'}\nfunction qReward(q){const a=[];if(q.gold)a.push(q.gold+' v\u00e0ng');if(q.ken)a.push(q.ken+' ken');return a.join(', ')||'\u2014'}\nfunction qDone(d,q){const st=qst(d,q);st.s=2;if(q.gold)gainGold(d,q.gold);if(q.ken)d.ken=(d.ken||0)+q.ken;save();__qBox(2,q)}\nfunction __qBox(mode,q1){if(!W)return;const d=sd(),old=document.getElementById('q-ov');if(old)old.remove();\n const o=document.createElement('div');o.id='q-ov';o.style.cssText='position:absolute;inset:0;z-index:60;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center';\n const p=document.createElement('div');p.style.cssText='width:min(340px,90%);max-height:80%;overflow:auto;background:#1b2238;border:3px solid #e4912f;border-radius:10px;padding:12px;color:#fff;font:14px/1.45 system-ui,sans-serif';\n const h=document.createElement('div');h.textContent=mode===1?'\ud83d\udcdc Nhi\u1ec7m v\u1ee5 m\u1edbi':mode===2?'\ud83c\udf89 Ho\u00e0n th\u00e0nh nhi\u1ec7m v\u1ee5':'\ud83d\udcdc Nhi\u1ec7m v\u1ee5';h.style.cssText='font-weight:700;font-size:16px;color:#ffc857;margin-bottom:8px;text-align:center';p.append(h);\n const close=()=>o.remove();\n const b=(t,f)=>{const x=document.createElement('button');x.textContent=t;x.style.cssText='padding:8px 14px;border-radius:8px;border:2px solid #e4912f;background:#3a2a10;color:#ffc857;font-weight:700;margin-right:6px';x.onclick=f;return x};\n const row=(q,btn)=>{const st=qst(d,q),r=document.createElement('div');r.style.cssText='background:#10162a;border-radius:8px;padding:8px;margin-bottom:8px';const t=document.createElement('b');t.textContent=q.name;const m=document.createElement('div');m.style.cssText='color:#c9d1e6;font-size:13px;margin:4px 0';m.innerHTML='';m.append(document.createTextNode(q.desc||''));m.append(document.createElement('br'));m.append(document.createTextNode('Th\u01b0\u1edfng: '+qReward(q)));m.append(document.createElement('br'));m.append(document.createTextNode('Tr\u1ea1ng th\u00e1i: '+qProg(d,q,st)));r.append(t,m);if(btn)r.append(btn);p.append(r)};\n const acc=q=>b('Nh\u1eadn nhi\u1ec7m v\u1ee5',()=>{qst(d,q).s=1;save();close();toastMsg('\u0110\u00e3 nh\u1eadn nhi\u1ec7m v\u1ee5')});\n if(mode===1||mode===2){row(q1,mode===1?acc(q1):null);if(mode===2){const r=document.createElement('div');r.style.cssText='text-align:center;color:#ffc857;font-weight:700;margin-bottom:8px';r.textContent='Nh\u1eadn \u0111\u01b0\u1ee3c '+qReward(q1);p.append(r)}}\n else{QL().forEach(q=>{const st=qst(d,q);row(q,st.s===0?acc(q):null)});const k=d.quest;const r=document.createElement('div');r.style.cssText='background:#10162a;border-radius:8px;padding:8px;margin-bottom:8px';r.innerHTML='<b>Di\u1ec7t qu\u00e1i cho \u0110inh Li\u1ec5n</b><div style=\"color:#c9d1e6;font-size:13px;margin-top:4px\">'+(k.state===0?'Ch\u01b0a nh\u1eadn (g\u1eb7p \u0110inh Li\u1ec5n)':k.state===1?'Di\u1ec7t qu\u00e1i '+k.kills+'/'+CFG.questKills:'V\u1ec1 g\u1eb7p \u0110inh Li\u1ec5n nh\u1eadn th\u01b0\u1edfng')+'</div>';p.append(r)}\n p.append(b('\u0110\u00f3ng',close));o.append(p);o.onclick=e=>{if(e.target===o)close()};ui.append(o)}\nwindow.__qBox=__qBox;window.__wx=x=>{if(W)W.px=x};\nwindow.__qKill=m=>{try{const d=sd();for(const q of QL()){const st=qst(d,q);if(st.s===1&&q.type==='kill'){st.n++;if(st.n>=q.n)st.s=3}}}catch(e){}};\nsetInterval(()=>{try{if(!W||!AR||W.dlgOpen||document.getElementById('q-ov'))return;const d=sd();window.__qshown=window.__qshown||{};\n for(const q of QL()){const st=qst(d,q);\n  if(st.s===3||(st.s===1&&((q.type==='reach'&&AR.id===q.area&&Math.abs(W.px-q.x)<=(q.r||120))||(q.type==='level'&&d.level>=q.n)))){qDone(d,q);return}}\n for(const q of QL()){const st=qst(d,q);if(st.s===0&&!window.__qshown[q.id]){window.__qshown[q.id]=1;__qBox(1,q);return}}}catch(e){}},400);\n";
const QOLD="{t:'Nhiệm Vụ',fn:()=>{close_();const q=d.quest;toastMsg(q.state===0?'Gặp Đinh Liễn nhận nhiệm vụ':q.state===1?'Diệt quái '+q.kills+'/'+CFG.questKills:'Về gặp Đinh Liễn nhận thưởng')}}",QNEW="{t:'Nhiệm Vụ',fn:()=>{close_();window.__qnLog&&window.__qnLog()}}";
setInterval(()=>{try{if(window.__curArea&&window.__areaRefresh&&JSON.stringify([(window.__MAPS||{})[window.__curArea]||0,(window.__mapMons||{})[window.__curArea]||0])!==window.__curSig)window.__areaRefresh()}catch(e){}},2000);
window.__skIco=function(e,idx,sc){if(!window.__skUrl)return null;const o=document.createElement('span');o.style.cssText='display:inline-block;width:30px;height:30px;image-rendering:pixelated;background:url('+window.__skUrl+') '+(-idx*30)+'px '+(-e*30)+'px;transform:scale('+sc+');transform-origin:center;flex:none';return o};
window.__shopFix=function(code){
 const hook="ITEM={};ITEMS.forEach(i=>ITEM[i.id]=i);",fn="function shopScreen(){";
 code=window.__battleFix(code).split("jumpV:330,jumpFar:150").join("jumpV:285,jumpFar:110").split(QOLD).join(QNEW).split('b.append(elIcon(ei,2.3));if(n.s)').join('b.append((window.__skIco&&window.__skIco(ei,n.s?n.s.idx:0,1.6))||elIcon(ei,2.3));if(n.s)').split('if(d.quest.state===1){d.quest.kills++;').join('window.__qKill&&window.__qKill();if(d.quest.state===1){d.quest.kills++;');
 if(!code.includes(hook)||!code.includes(fn))return code;
 const api="window.__gx={sd:()=>sd(),items:()=>ITEMS,mons:()=>MONS,CFG:()=>CFG,itIcon:(a,b)=>itIcon(a,b),itDesc:i=>itDesc(i),pCanvas:(a,b,c)=>pCanvas(a,b,c),addPet:m=>addPet(m),updHud:()=>{try{if(W)updHud()}catch(e){}},bag:()=>bagScreen(),npcdef:()=>NPCDEF,saveNow:()=>{clearTimeout(saveT);flush()}};";
 return code.split(hook).join("window.__addItems&&window.__addItems(ITEMS);"+hook+"window.__itemEdits&&window.__itemEdits(ITEMS);")
  .split(fn).join(api+QJS+fn+"if(window.__shop){window.__shop();return}")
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
  .split("const fr=stFree(d,cc);\n S4.forEach(").join("box.append(Object.assign(el('div','⚔ Dame '+Math.round(ps.atk)+' · 🛡 Giáp '+Math.round(ps.def)+' · 💨 Né '+Math.round(ps.dodge)+'% · ✨ Chiêu ×'+ps.sdmg.toFixed(2)),{className:'msg'}),Object.assign(el('div','🔥 Nộ: đầy 100 thì đòn đánh ×2'),{className:'msg'}));const fr=stFree(d,cc);\n S4.forEach(")
  .split(`W.raf=requestAnimationFrame(frame);if(document.hidden){`).join(`W.raf=requestAnimationFrame(frame);if(document.hidden||window.__gpause){`)
  .split(`margin-top:8px;font-size:calc(var(--f3,3px)*20);text-shadow:0 0 3px #000`).join(`margin-top:6px;font-size:calc(var(--f3,3px)*13);text-shadow:0 0 3px #000`)
  .split(`margin-bottom:4px';EL.forEach((e,i)=>{const b=btn('',()=>{ei=i;idx=0;rd()}`).join(`margin-bottom:4px';EL.forEach((e,i)=>{if(i!==d.elem)return;const b=btn('',()=>{ei=i;idx=0;rd()}`)
  .split(`if(mon)spiritDraw(gf,foeEl,48,92,Math.min(1.9,1.45+mon.lv*.015),T,false,0,'walk',false);else{`).join(`if(mon){const mm=MAN.mons[mon.m.id],mi=img('hoalu/m_'+mon.m.id);if(mm&&mi&&mi.width){const k=Math.min(80/mm.cw,80/mm.ch,2.2),fr=Math.floor(T*3)%mm.n[0];gf.drawImage(mi,fr*mm.cw,0,mm.cw,mm.ch,Math.round(48-mm.cw*k/2),Math.round(96-mm.ch*k),mm.cw*k,mm.ch*k)}else spiritDraw(gf,foeEl,48,92,.95,T,false,0,'walk',false)}else{`)
  .split(`pm.append(cm,tm);pf.append(tf,cf);`).join(`{const pp=petOn();window.__vsPet=null;if(pp){const pc=el('canvas');pc.width=pc.height=52;pc.style.cssText='width:52px;height:52px;image-rendering:pixelated;flex:none;margin-right:-46px;align-self:flex-end;z-index:1';const pg=pc.getContext('2d');pg.imageSmoothingEnabled=false;pm.append(pc);window.__vsPet=T=>{pg.clearRect(0,0,52,52);const m=MAN.mons[pp.m];if(m)pDraw(pg,pp,26,50,Math.min(1.3,46/Math.max(m.cw,m.ch)),T,false,1)}}}pm.append(cm,tm);pf.append(tf,cf);`)
  .split(`dollL(gm,d,ch(d).eq,0,Math.floor(T*2.5)%2,48,96,1,T,false,1.0)},100)`).join(`dollL(gm,d,ch(d).eq,0,Math.floor(T*2.5)%2,48,96,1,T,false,1.0);if(window.__vsPet)window.__vsPet(T)},100)`)
  .split(`function pDraw(c,p,x,y,s,T,still){`).join(`function pDraw(c,p,x,y,s,T,still,flip){`)
  .split(`c.drawImage(im,f*m.cw,0,m.cw,m.ch,Math.round(x-m.cw*s/2),Math.round(y-m.ch*s),m.cw*s,m.ch*s);return true}`).join(`if(flip){c.save();c.translate(Math.round(x),0);c.scale(-1,1);c.drawImage(im,f*m.cw,0,m.cw,m.ch,Math.round(-m.cw*s/2),Math.round(y-m.ch*s),m.cw*s,m.ch*s);c.restore()}else c.drawImage(im,f*m.cw,0,m.cw,m.ch,Math.round(x-m.cw*s/2),Math.round(y-m.ch*s),m.cw*s,m.ch*s);return true}`)
  .split(`.8,tt,false);cx.globalAlpha=1}}`).join(`.8,tt,false,1);cx.globalAlpha=1}}`)
  .split(`cx.scale(W.pet.x<W.px?-s:s,s);const f=W.pet.mv?Math.floor(T*6)%m.n[0]:0;`).join(`cx.scale(W.face>0?-s:s,s);const f=Math.floor(T*3)%m.n[0];`)
  .split(`W.pet.mv=Math.abs(tx-W.pet.x)>6`).join(`W.pet.mv=Math.abs(tx-W.pet.x)>(W.pet.mv?2:10)`)
  .split(`function pCanvas(p,sz,still){`).join(`function pCanvas(p,sz,still){if(window.__pAv)return window.__pAv(p,sz,still,el,img,MAN);`)
  .split(`const order=['body_'+d.gender,eq.cloth,`).join(`const order=['body_'+d.gender,eq.cloth||'c710',`)
  .split(`por.append(dollCanvas(d,48,56,.9));por.firstChild.style.cssText='width:auto;height:92px;max-width:100%;image-rendering:pixelated;background:none';`).join(`por.append(dollCanvas(d,100,100,1.25));por.style.height='105px';por.style.width='108px';por.style.justifySelf='center';por.style.alignSelf='center';por.firstChild.style.cssText='width:auto;height:100%;max-width:100%;object-fit:contain;image-rendering:pixelated;background:none';por.onclick=window.__pvClick(por);`)
  .split(`pt.append(dollCanvas(d,48,56,.9));pt.firstChild.style.cssText='width:90px;height:105px;image-rendering:pixelated';`).join(`pt.append(dollCanvas(d,96,92,1.2));pt.firstChild.__pv=1;pt.firstChild.style.cssText='width:90px;height:105px;object-fit:contain;image-rendering:pixelated';pt.onclick=window.__pvClick(pt);`)
  .split(`g.clearRect(0,0,w,h);const T=performance.now()/1000,dd=over?over():d;g.save();dollL(g,dd,dd.chars&&dd.chars[ckey(dd)]?dd.chars[ckey(dd)].eq:dd.eq,0,Math.floor(T*2.5)%2,w/2,h-8,1,T,false,sc);g.restore()},120)`).join(`g.clearRect(0,0,w,h);const T=performance.now()/1000,dd=over?over():d,A_=c.__a,lp=c.__loop&&A_,ac=lp||(A_&&T-A_.t<A_.d),ph=lp?(T-A_.t)%1.6:0,rw=lp?(ph<.32?2:1):(ac?A_.r:0),fr_=lp?(ph<.32?Math.min(3,Math.floor(ph/.08)):Math.floor(T*11)%6):(ac?(rw===1?Math.floor((T-A_.t)*11)%6:Math.min(3,Math.floor((T-A_.t)/.08))):Math.floor(T*2.5)%2),pp_=c.__pv?petOn():null;g.save();dollL(g,dd,dd.chars&&dd.chars[ckey(dd)]?dd.chars[ckey(dd)].eq:dd.eq,rw,fr_,w/2+(pp_?16:0),h-8,1,T,false,sc);g.restore();if(pp_){const m_=MAN.mons[pp_.m];if(m_)pDraw(g,pp_,w/2-24,h-6,Math.min(1.5,44/Math.max(m_.cw,m_.ch)),T,false,1)}},60)`)
  .split(`{t:'Trang phục',fn:()=>{softMenu(ui,null);dressScreen()}},`).join(``)
  .split(`for(const it of items){const r=el('div');r.append(el('span',it.t),el('span',it.sub?'>':''));if(it.dis)r.style.opacity=.45;r.onclick=()=>{if(it.dis)return;`).join(`for(const it of items){const r=el('div');const lb=el('span');if(it.i)lb.append(it.i);lb.append(it.t);if(it.d){const sm=el('small',it.d);sm.style.cssText='display:block;font-size:.72em;opacity:.8;white-space:normal;margin-top:2px;line-height:1.25';lb.append(sm)}r.append(lb,el('span',it.sub?'>':''));const dd=()=>it.live?it.live():it.dis;const ap=()=>{r.style.opacity=dd()?.45:1};ap();if(it.live)r._lv=ap;r.onclick=()=>{if(dd())return;`)
  .split(`it.push({t:s.n+' ('+s.cost+')',dis:!mine||B.me.mp<s.cost,fn:()=>{cl();skill(s.id)}})`).join(`it.push({t:s.n+' ('+s.cost+' nội lực)',i:(window.__skIco&&window.__skIco(B.elem,s.idx!=null?s.idx:(s.t||1)-1,1.0)||elIcon(B.elem,1.3)),d:s.d,live:()=>!(B&&B.turn==='me'&&!B.busy&&!B.over)||B.me.mp<s.cost,fn:()=>{cl();skill(s.id)}})`)
  .split(`function itIcon(it,s){`).join(`function itIcon(it,s){if(it.sh!=null)return window.__shIcon(it.sh,s,img,IMG,el);`)
  .split(`{d.xp+=n*2;B.gx=(B.gx||0)+n*2}else if(type===4){d.xp+=n;B.gx=(B.gx||0)+n}`).join(`{const q=n*2*(window.__xpMul||1);d.xp+=q;B.gx=(B.gx||0)+q}else if(type===4){const q=n*(window.__xpMul||1);d.xp+=q;B.gx=(B.gx||0)+q}`)
  .split(`xp=Math.round(xp);gainGold(d,gold);d.xp+=xp;`).join(`xp=Math.round(xp*(window.__xpMul||1));gainGold(d,gold);d.xp+=xp;`)
  .split(`{t:'Thuốc ×'+d.potions,dis:!mine||B.usedPotion||d.potions<1||B.me.hp>=B.me.max,fn:()=>{cl();skill('potion')}},`).join(`...window.__potMenu(d,mine,B,cl,skill),`)
  .split(`if(kind==='potion'){if(B.usedPotion||d.potions<1)return;d.potions--;B.usedPotion=true;healUp(m,CFG.potion);fxHeal('me');say('Đã uống thuốc');save();refresh();return}`).join(`if(typeof kind==='string'&&kind.startsWith('potion')){if(B.usedPotion)return;const P=window.__pots(d)[kind];if(!P||P.n()<1)return;P.dec();B.usedPotion=true;if(P.hp)healUp(m,P.hp);if(P.mp)m.mp=Math.min(100,m.mp+P.mp);fxHeal('me');say('Đã uống '+P.name);save();refresh();return}`)
  /* rương đồ: bỏ tên/cấp, số món, chia trang, tab Khác; tab 1 hàng; bình thuốc đầu tab All; cuộn trong khung */
  .split(`h.append(nm,el('span','Cấp: '+d.level));box.append(h);`).join(`box.classList.add('bagbox');`)
  .split(`box.append(el('div',all.length+'/'+cap+' món'));`).join(``)
  .split(`const TABS=[['all','Tất cả'],['hat','Mũ'],['cloth','Áo'],['weapon','Vũ khí'],['wing','Cánh'],['ring','Nhẫn'],['misc','Khác']];`).join(`const TABS=[['all','All'],['hat','Mũ'],['cloth','Áo'],['weapon','Vũ khí'],['wing','Cánh'],['ring','Nhẫn']];`)
  .split(`pg.append(pv,el('span','Trang '+(page+1)+'/'+pages),nx);box.append(pg);`).join(``)
  .split(`{const L=own.slice(page*PER,page*PER+PER).filter(`).join(`{const L=own.slice(0,30).filter(`)
  .split(`for(const it of own.slice(page*PER,page*PER+PER)){const c=el('div',null,'cell');`).join(`if(tab==='all'){const PO=window.__pots(d);for(const id of Object.keys(PO)){const p=PO[id],pc=el('div',null,'cell');pc.append(itIcon({sh:p.sh},34),el('span','×'+p.n(),'pq'));if(!p.n())pc.style.opacity='.55';pc.onclick=()=>{const ov=el('div');ov.id='sq12-idlg';const bx=el('div',null,'bx'),hd=el('div',null,'hd'),t=el('div');t.append(el('b',p.name),el('div','Còn '+p.n()+' bình'));hd.append(itIcon({sh:p.sh},50),t);const ds=el('div','Hồi '+(p.hp?p.hp+' máu':p.mp+' mana')+'. Dùng trong trận đấu (mỗi trận 1 lần).','ds'),bt=el('div',null,'bt');bt.append(btn('Đóng',()=>ov.remove()));bx.append(hd,ds,bt);ov.append(bx);ov.onclick=e=>{if(e.target===ov)ov.remove()};ui.append(ov)};bag.append(pc)}}for(const it of own){const c=el('div',null,'cell');`);};
/* THU NHAN VAT NAM/NU (tam thoi, anh nam trong bang thu_nv, chi tai khoan duoc duyet doc) */
window.__tryImg={};
async function __tryLoad(k){if(window.__tryImg[k])return window.__tryImg[k];
 const r=await rest('thu_nv?select=id,b64&id=like.'+k+'*&order=id');const rows=await r.json();if(!rows.length)throw Error('none');
 const s=rows.map(x=>x.b64).join('');const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src='data:image/png;base64,'+s});
 const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);window.__tryImg[k]=c;return c}
window.__tryUI=function(){const old=document.getElementById('g-ov');if(old){old.remove();return}
 const ov=document.createElement('div');ov.id='g-ov';ov.style.cssText='position:fixed;inset:0;z-index:2147483200;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;font-family:sans-serif';
 const bx=document.createElement('div');bx.style.cssText='background:#000;border:2px solid #f90;border-radius:12px;padding:14px;width:min(88vw,340px);color:#fff;text-align:center';
 const h=document.createElement('div');h.textContent='🧪 Thử nhân vật nam / nữ';h.style.cssText='font-weight:700;font-size:17px;margin-bottom:10px';bx.append(h);
 const st=document.createElement('div');st.style.cssText='font-size:13px;color:#9fe8ff;min-height:18px;margin:8px 0';bx.append(st);
 const row=document.createElement('div');row.style.cssText='display:flex;gap:6px';bx.append(row);
 const bs={};const mk=(k,t)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='flex:1;padding:12px 4px;border:0;border-radius:10px;background:#2a3350;color:#fff;font-size:15px';b.onclick=async()=>{
   if(k==='o'){window.__trialIm=null;window.__trialSel='o';paint();st.textContent='Đang dùng nhân vật gốc';return}
   st.textContent='Đang tải...';try{window.__trialIm=await __tryLoad(k);window.__trialSel=k;paint();st.textContent=k==='m'?'Đang dùng nhân vật NAM thử':'Đang dùng nhân vật NỮ thử'}catch(e){st.textContent='Không tải được ảnh ('+e.message+')'}};bs[k]=b;row.append(b)};
 mk('o','Gốc');mk('m','♂ Nam');mk('f','♀ Nữ');
 const paint=()=>{for(const k in bs)bs[k].style.background=(window.__trialSel||'o')===k?'#f90':'#2a3350'};paint();
 const go=document.createElement('button');go.textContent='⚔️ Vào trận thử (đánh 1 con)';go.style.cssText='width:100%;margin-top:10px;padding:13px;border:0;border-radius:10px;background:#c0392b;color:#fff;font-size:15px;font-weight:700';go.onclick=()=>{ov.remove();window.__tryGo&&window.__tryGo()};bx.append(go);
 const n=document.createElement('div');n.textContent='Trận thử không tính thưởng, thua cũng không mất gì. Đừng uống thuốc trong trận thử.';n.style.cssText='font-size:11px;color:#aaa;margin:8px 0';bx.append(n);
 const cl=document.createElement('button');cl.textContent='Đóng';cl.style.cssText='width:100%;padding:10px;border:0;border-radius:10px;background:#2a3350;color:#fff;font-size:14px';cl.onclick=()=>ov.remove();bx.append(cl);
 ov.onclick=e=>{if(e.target===ov)ov.remove()};ov.append(bx);document.body.appendChild(ov)};
window.__khoBtn=function(){if(!isOwner()||document.getElementById('g-kho'))return;const b=el('button','📦');b.id='g-kho';b.title='Kho vật phẩm';b.style.cssText='position:fixed;left:76px;top:96px;z-index:2147482000;width:32px;height:32px;border:0;border-radius:16px;background:rgba(20,26,41,.75);font-size:17px;padding:0';b.onclick=()=>{if(G12())open('kho')};document.body.appendChild(b);const q=document.createElement('a');q.id='g-quai';q.href='quai.html';q.textContent='👾';q.title='Thư viện quái, NPC, pet';q.style.cssText='position:fixed;left:112px;top:96px;z-index:2147482000;width:32px;height:32px;border-radius:16px;background:rgba(20,26,41,.75);font-size:17px;line-height:32px;text-align:center;text-decoration:none';document.body.appendChild(q);const tb2=document.createElement('button');tb2.id='g-try';tb2.textContent='🧪';tb2.title='Thử nhân vật nam/nữ';tb2.style.cssText='position:fixed;left:220px;top:96px;z-index:2147482000;width:32px;height:32px;border:0;border-radius:16px;background:rgba(20,26,41,.75);font-size:17px;padding:0';tb2.onclick=()=>window.__tryUI();document.body.appendChild(tb2);const m=document.createElement('a');m.id='g-qm';m.href='quaimap.html';m.textContent='⚔️';m.title='Quái theo map';m.style.cssText=q.style.cssText.replace('left:112px','left:184px');document.body.appendChild(m)};
/* menu game: nền đen, bấm nền để tắt */
(function(){let ov=null;const sync=()=>{const sm=document.getElementById('sq12-sm');if(sm&&!ov){ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:5';ov.onclick=()=>{const m=document.getElementById('sq12-sm');if(m)m.remove();ov.remove();ov=null};sm.parentNode.insertBefore(ov,sm)}else if(!sm&&ov){ov.remove();ov=null}};new MutationObserver(sync).observe(document.documentElement,{childList:true,subtree:true})})();
/* giao diện thêm: thanh nút tool, rương đồ */
(function(){
 const css=`#g-tools{position:fixed;left:4px;top:96px;z-index:2147482000;display:none;flex-direction:row;align-items:center;gap:4px}
#g-tools.show{display:flex}
#g-tools .tg{width:40px;height:40px;touch-action:manipulation;border:0;border-radius:16px;background:rgba(20,26,41,.85);color:#fff;font-size:16px;padding:0;margin:0}
#g-tb{display:none;gap:4px;padding:3px;border-radius:19px;background:rgba(20,26,41,.85)}
#g-tools.open #g-tb{display:flex}
#g-tools #g3d-me,#g-tools #g3d-map,#g-tools #g-kho,#g-tools #g-quai,#g-tools #g-qs,#g-tools #g-qm,#g-tools #g-try{position:static!important;width:40px!important;height:40px!important;touch-action:manipulation;flex:none;box-sizing:border-box;border-radius:20px;background:rgba(60,72,104,.9)!important;border:0;padding:0;margin:0;font-size:20px;line-height:40px;text-align:center;text-decoration:none;color:#fff;display:block}
#sq12-ui #sq12-dlgx{left:16%!important;right:16%!important;top:34%!important;padding:8px 10px!important;font-size:calc(var(--f3,3px)*11)!important}#sq12-ui #sq12-dlgx b{font-size:calc(var(--f3,3px)*12)!important}#sq12-ui #sq12-dlgx p{margin:6px 0!important;font-size:calc(var(--f3,3px)*11)!important}#sq12-ui #sq12-dlgx div{margin-top:6px!important}#sq12-ui .yn{min-width:70px!important;padding:6px 10px!important;font-size:calc(var(--f3,3px)*11)!important}
#sq12-ui .sqp-in:not(.bagbox)>*{zoom:.8}
#sq12-vs .p.r::before{transform:scaleX(-1);background-position:right center!important}
#sq12-ui .sqp-in.bagbox{display:flex!important;flex-direction:column;overflow:hidden!important}
#sq12-ui .bagbox>*{flex:none}
#sq12-ui .bagbox>.bag{flex:1 1 0;min-height:0;overflow-y:auto;align-content:start;padding:9px 12px 9px 9px;touch-action:pan-y}
#sq12-ui .bag::-webkit-scrollbar{width:10px}#sq12-ui .bag::-webkit-scrollbar-track{background:#cfe3ff;border-radius:5px}#sq12-ui .bag::-webkit-scrollbar-thumb{background:#3b82f0;border-radius:5px}
#sq12-ui .bag .cell{content-visibility:auto;contain-intrinsic-size:auto 52px}
#sq12-ui .bag .cell .ck{right:-5px;top:-6px;font-size:calc(var(--f4,4px)*15);text-shadow:0 0 2px #fff,0 0 3px #fff,0 0 3px #fff;line-height:1}
#sq12-ui .bag .cell .pq{position:absolute;right:2px;bottom:0;font-size:calc(var(--f4,4px)*8);color:#123;font-weight:700}
#sq12-ui .bag .cell>span:first-child{font-size:calc(var(--f3,3px)*20)}
#sq12-ui #sq12-tabs{flex-wrap:nowrap;overflow-x:auto;gap:3px;margin:6px 0 2px;padding:3px}
#sq12-ui #sq12-tabs::-webkit-scrollbar{height:0}
#sq12-ui #sq12-tabs button{flex:none;padding:5px 7px;font-size:calc(var(--f4,4px)*9)}`;
 const st=document.createElement('style');st.id='g-ui2';st.textContent=css;document.head.appendChild(st);
 function sync(){const me=document.getElementById('g3d-me'),mp=document.getElementById('g3d-map'),kb=document.getElementById('g-kho'),qb=document.getElementById('g-quai'),nb=document.getElementById('g-qs'),mb2=document.getElementById('g-qm'),tr2=document.getElementById('g-try');
  if(!me&&!kb)return;let t=document.getElementById('g-tools');if(!t){t=document.createElement('div');t.id='g-tools';document.body.appendChild(t)}
  if(kb){let tg=document.getElementById('g-tg'),tb=document.getElementById('g-tb');
   if(!tg){tg=document.createElement('button');tg.id='g-tg';tg.className='tg';tg.textContent='🧰';tg.onclick=()=>{t.classList.toggle('open');tg.textContent=t.classList.contains('open')?'✕':'🧰'};t.prepend(tg);tb=document.createElement('div');tb.id='g-tb';t.append(tb)}
   for(const e of [me,mp,kb,qb,nb,mb2,tr2])if(e&&e.parentNode!==tb)tb.append(e)}
  else if(me&&me.parentNode!==t)t.append(me)}
 function vis(){const t=document.getElementById('g-tools');if(!t)return;const g=document.getElementById('sq12-gauge'),u=document.getElementById('sq12-ui');const on=!!g&&g.offsetParent!==null&&!(u&&u.classList.contains('sqp'))&&!document.getElementById('sq12-sum')&&!document.getElementById('sq12-vs');t.classList.toggle('show',on)}
 setInterval(()=>{sync();vis();window.__gpause=!!(document.getElementById('g-fr')||document.getElementById('g-ov'))},200);
 document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#g3d-map,#g-quai,#g-qs,#g-qm');if(!a)return;e.preventDefault();e.stopPropagation();openFrame(a.getAttribute('href'))},true);
 function closeFrame(){const f=document.getElementById('g-fr');if(f)f.remove()}
 function openFrame(src){closeFrame();const f=document.createElement('div');f.id='g-fr';f.style.cssText='position:fixed;inset:0;z-index:2147483300;background:#0b0f1a';const i=document.createElement('iframe');i.src=src+(src.includes('?')?'&':'?')+'emb=1';i.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;background:#0b0f1a';f.append(i);document.body.append(f)}
 window.addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.sq==='close'){closeFrame();try{window.__loadEdits&&window.__loadEdits()}catch(_){}}});
})();
})();

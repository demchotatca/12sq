/* Anh Hùng Và Quái Vật — game thủ thành ngang, chạy trong cùng trang với 12 Sứ Quân.
   Dùng chung tài khoản (lưu ở G.data.hv), ảnh nhân vật/trang bị/quái lấy từ 12 Sứ Quân qua window.__gx. */
(function(){
'use strict';
const W=960,H=540,BX=118,BY=112,CW=88,CH=82,COLS=9;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const GX=()=>window.__gx;
const now=()=>performance.now();
function rng(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');

/* ===================== DỮ LIỆU ANH HÙNG (10 nhóm × 5 bậc = 50) ===================== */
const ARCH=[
 {k:'gold',ic:'💰',role:'Sản xuất',desc:'Đào vàng đều đặn cho cả đội.',col:'#ffd54a',
  names:['Thợ mỏ tập sự','Thợ mỏ lành nghề','Chủ mỏ vàng','Phú thương','Đại phú hào'],
  cost:[50,50,75,100,125],hp:[200,260,340,450,600],cd:[7,7,7,8,8],amt:[25,35,50,70,100],every:[8,7.5,7,6.5,6]},
 {k:'archer',ic:'🏹',role:'Bắn thẳng',desc:'Bắn tên vào quái cùng hàng.',col:'#ffe08a',
  names:['Cung thủ tập sự','Cung thủ thiện xạ','Xạ thủ tinh nhuệ','Thần xạ thủ','Xạ thủ huyền thoại'],
  cost:[100,125,150,175,225],hp:[300,380,480,620,800],cd:[7.5,7.5,7.5,8,8],dmg:[18,26,38,55,80],rate:[1.5,1.4,1.3,1.2,1.1]},
 {k:'ice',ic:'❄️',role:'Làm chậm',desc:'Bắn đạn băng, làm quái đi chậm lại.',col:'#7fd3ff',
  names:['Học trò băng','Pháp sư băng','Băng sư','Đại pháp sư Băng','Băng Hậu'],
  cost:[150,175,200,250,300],hp:[260,330,420,540,700],cd:[7.5,7.5,7.5,8,8],dmg:[10,15,22,32,46],rate:[1.6,1.5,1.45,1.4,1.3],slow:[.5,.45,.4,.35,.3],slowT:[3,3.5,4,4.5,5]},
 {k:'fire',ic:'🔥',role:'Nổ lan',desc:'Cầu lửa nổ lan sang quái xung quanh.',col:'#ff7a2a',
  names:['Học trò lửa','Pháp sư lửa','Hỏa sư','Đại pháp sư Hỏa','Hỏa Vương'],
  cost:[175,200,250,300,375],hp:[260,330,420,540,700],cd:[8,8,8,8.5,9],dmg:[28,40,58,85,125],rate:[2.2,2.1,2,1.9,1.8],rad:[.8,.9,1,1.2,1.5]},
 {k:'multi',ic:'🎯',role:'Bắn nhiều',desc:'Bắn liên tiếp nhiều phát, bậc cao bắn cả 3 hàng.',col:'#c8ff7a',
  names:['Song thủ','Tam thủ','Liên hoàn thủ','Vạn tiễn thủ','Thiên thủ'],
  cost:[200,225,275,325,400],hp:[280,350,440,570,740],cd:[8,8,8,8.5,9],dmg:[12,14,16,18,22],rate:[2,1.9,1.9,1.8,1.7],shots:[2,3,3,4,5],lanes:[1,1,3,3,3]},
 {k:'wall',ic:'🛡️',role:'Chặn đường',desc:'Máu rất dày, bậc cao phản đòn gây sát thương.',col:'#b8c4d8',
  names:['Lính khiên','Khiên sĩ','Thiết giáp binh','Hộ thành tướng','Thần Hộ Vệ'],
  cost:[50,75,100,150,200],hp:[800,1400,2200,3400,5200],cd:[20,20,20,22,24],thorns:[0,0,12,20,32]},
 {k:'bomb',ic:'💣',role:'Nổ tức thì',desc:'Nổ sau 1 giây, hạ gục quái xung quanh.',col:'#ff5a4a',
  names:['Pháo thủ','Pháo binh','Hỏa pháo sư','Đại pháo thủ','Pháo Vương'],
  cost:[150,200,250,300,400],hp:[200,240,300,380,480],cd:[35,35,35,38,40],dmg:[400,600,900,1400,2200],rad:[1,1,1,1.5,2]},
 {k:'mine',ic:'🗡️',role:'Mai phục',desc:'Ẩn mình, bật dậy nổ khi quái bước tới.',col:'#9a7aff',
  names:['Du kích','Thích khách','Sát thủ','Ám sát vương','Đệ nhất sát thủ'],
  cost:[25,50,75,100,125],hp:[120,160,200,260,340],cd:[20,20,20,22,24],dmg:[300,500,800,1200,2000],arm:[10,8,7,6,5],rad:[.6,.6,1,1,1.5]},
 {k:'healer',ic:'💚',role:'Hồi máu',desc:'Hồi máu cho đồng đội xung quanh, bậc cao tăng tốc đánh.',col:'#7aff9a',
  names:['Tiểu y sư','Y sư','Dược sư','Thánh y','Thánh nữ'],
  cost:[100,125,150,200,250],hp:[240,300,380,490,640],cd:[8,8,8,8.5,9],heal:[40,65,100,150,230],pulse:[4,4,3.5,3,3],rad:[1,1.2,1.5,2,2.5],haste:[1,1,1,1.15,1.3]},
 {k:'bolt',ic:'⚡',role:'Sét đánh',desc:'Gọi sét đánh trúng quái ở bất kỳ hàng nào.',col:'#d8c8ff',
  names:['Đạo sĩ sét','Lôi sư','Lôi đạo trưởng','Thiên lôi sư','Lôi Đế'],
  cost:[200,250,300,375,450],hp:[240,300,380,490,640],cd:[9,9,9,9.5,10],dmg:[35,50,75,110,160],every:[5,4.5,4,3.5,3],targets:[1,1,2,2,3]}];
const TIERN=['Tập sự','Tinh nhuệ','Cao thủ','Đại sư','Huyền thoại'];
const HEROES=[];
for(let t=0;t<5;t++)for(let a=0;a<ARCH.length;a++){const A=ARCH[a],i=t*10+a;
 const o={id:A.k+t,a,t,i,arch:A,name:A.names[t],cost:A.cost[t],cd:A.cd[t],hp:A.hp[t],req:Math.floor(i*.9),price:Math.round(([100,250,500,900,1500][t])*(1+a*.12)/10)*10,start:t===0&&(a===0||a===1||a===5)};
 for(const k of ['amt','every','dmg','rate','slow','slowT','rad','shots','lanes','thorns','arm','heal','pulse','haste','targets'])if(A[k])o[k]=A[k][t];
 HEROES.push(o)}
const HERO={};HEROES.forEach(h=>HERO[h.id]=h);

/* ===================== CỐT TRUYỆN & MÀN CHƠI ===================== */
const CHAP=[
 {n:'Đồng Cỏ Hoa Lư',sky:['#7cc8f0','#e8f6d8'],ln:['#6fb04a','#7cc058'],bg:1,
  intro:[['Thầy Đồ','{n}, quái vật đang tràn về kinh thành Hoa Lư. Một mình con không cản nổi.'],['Thầy Đồ','Hãy dùng lệnh bài này triệu tập các anh hùng. Họ sẽ đứng thành hàng giữ đồng cỏ.'],['{n}','Con sẽ bảo vệ nơi này đến cùng!'],['Thầy Đồ','Nhớ nhặt vàng rơi từ trời để triệu tập thêm anh hùng. Chạm vào thẻ rồi chạm ô đất để đặt.']],
  outro:[['Thầy Đồ','Đồng cỏ đã yên, con làm tốt lắm.'],['Thầy Đồ','Nhưng tiếng gầm vẫn vọng ra từ khu rừng sâu phía Đông. Quái vật còn nhiều lắm.']]},
 {n:'Rừng Sâu',sky:['#4a7a5a','#b8d8a0'],ln:['#3f7a3a','#4a8a44'],bg:2,
  intro:[['{n}','Rừng này tối quá, cây cối cũng biết đi sao?'],['Thầy Đồ','Quái vật rừng sâu mạnh hơn, lại đông hơn. Hãy mời thêm pháp sư băng và lửa.'],['Thầy Đồ','Dùng nhiều loại anh hùng phối hợp, đừng chỉ dựa vào một kiểu.']],
  outro:[['{n}','Rừng đã sáng lại rồi.'],['Thầy Đồ','Phía trước là sông Hồng, nơi bọn thủy quái đang đục thuyền dân làng.']]},
 {n:'Sông Hồng',sky:['#e8c890','#fff0c8'],ln:['#d8b878','#e4c78a'],bg:3,
  intro:[['Dân làng','Anh hùng ơi, quái vật từ dưới sông kéo lên từng đợt không dứt!'],['{n}','Mọi người cứ yên tâm, đã có chúng tôi.'],['Thầy Đồ','Đợt cuối bao giờ cũng đông nhất. Hãy giữ sẵn bom và thuốc hồi.']],
  outro:[['Dân làng','Cảm ơn anh hùng đã cứu làng!'],['Thầy Đồ','Hắn đã bị đẩy lùi nhưng kẻ cầm đầu đang ẩn trên đỉnh núi tuyết phía Bắc.']]},
 {n:'Núi Tuyết',sky:['#9ab8e0','#f0f8ff'],ln:['#dcecf8','#c8dcf0'],bg:4,
  intro:[['{n}','Lạnh quá, mà quái vật ở đây còn dày đặc hơn.'],['Thầy Đồ','Chúng đang tiến thẳng về kinh thành. Còn hai chặng nữa là tới hang ổ của Quỷ Vương.'],['Thầy Đồ','Nâng cấp anh hùng ở cửa hàng, bậc huyền thoại sẽ làm nên chuyện.']],
  outro:[['Thầy Đồ','Con đã vượt núi tuyết. Đền Quỷ Vương ở ngay phía trước.'],['{n}','Con sẵn sàng rồi.']]},
 {n:'Đền Quỷ Vương',sky:['#4a2050','#c05068'],ln:['#5a3a5a','#6a4668'],bg:4,
  intro:[['Quỷ Vương','Lũ người phàm kia, dám bước vào đền của ta ư?'],['{n}','Quái vật của ngươi sẽ không qua nổi hàng ngũ anh hùng của chúng ta!'],['Thầy Đồ','Đây là trận cuối cùng. Chúc con thắng lợi.']],
  outro:[['Quỷ Vương','Không thể... ta lại bại dưới tay lũ phàm nhân...'],['Thầy Đồ','Hoa Lư bình yên rồi, {n}. Con đã làm nên một huyền thoại.'],['{n}','Cảm ơn các anh hùng. Chúng ta cùng giữ gìn bình yên này.']]}];
const BOSSIMG=[2,4,6,8,11],BOSSN=['Chúa Đồng Cỏ','Chúa Rừng Sâu','Thủy Yêu Vương','Chúa Núi Tuyết','Quỷ Vương'];

/* ===================== LƯU DỮ LIỆU ===================== */
function S(){const d=window.G.data;let s=d.hv;if(!s)s=d.hv={};
 const def={v:1,name:'',coins:0,best:0,owned:{},lv:{},deck:[],slots:5,items:{bomb:0,freeze:0,potion:0},up:{gold:0},stars:{},test:false,seen:{},story:{}};
 for(const k in def)if(s[k]==null)s[k]=def[k];
 for(const h of HEROES)if(h.start&&!s.owned[h.id])s.owned[h.id]=1;
 if(!s.deck.length)s.deck=HEROES.filter(h=>h.start).map(h=>h.id);
 if(!s.name){try{const x=GX().sd();s.name=String(x&&(x.name||x.nick)||'').slice(0,16)}catch(e){}if(!s.name)s.name='Anh Hùng'}
 return s}
function save(){try{window.G.api.changed&&window.G.api.changed()}catch(e){}try{window.__authSave&&window.__authSave()}catch(e){}}
const test=()=>S().test===true;
const owned=id=>test()||!!S().owned[id];
const hlv=id=>S().lv[id]||1;
const slots=()=>test()?10:S().slots;
const lvOpen=n=>test()||n<=S().best+1;
const pname=()=>S().name;

/* ===================== QUÁI ===================== */
let MON=[];
function monList(){if(MON.length)return MON;const gx=GX(),M=gx.MAN().mons,db=gx.DB();
 MON=(db.monsters||[]).filter(m=>M[m[0]]).map((m,i)=>({id:m[0],name:m[1],el:m[2],tier:m[3],role:['normal','fast','tank','normal','jumper','normal','tank','fast'][i%8]}));
 MON.sort((a,b)=>a.tier-b.tier||(a.id<b.id?-1:1));return MON}
const ROLEN={normal:'Thường',fast:'Nhanh',tank:'Trâu bò',jumper:'Nhảy qua đầu'};
const monHp=(m,n)=>Math.round((70+m.tier*28)*(1+n*.105)*(m.role==='tank'?2.2:m.role==='fast'?.7:1));
const monSpd=(m,n)=>.14*(m.role==='fast'?1.7:m.role==='tank'?.75:1)*(1+n*.004);
const monDmg=(m,n)=>(14+m.tier*2.2)*(1+n*.02);

function levelPlan(n){
 const r=rng(n*7919+13),list=monList();
 const maxT=Math.max(2,1+Math.floor(n/4.6)),pool=list.filter(m=>m.tier<=maxT);
 const rows=n<=3?[1,2,3]:[0,1,2,3,4];
 const waves=Math.min(12,3+Math.floor(n/5)),total=Math.round(6+n*1.5);
 const ev=[];let t=n<4?24:16;const gap=Math.max(13,24-n*.2);
 for(let w=0;w<waves;w++){const big=w===waves-1;const cnt=Math.max(2,Math.round(total/waves*(big?1.8:.7+w/waves*.6)));
  for(let i=0;i<cnt;i++){const m=pool[Math.floor(Math.pow(r(),.65)*pool.length)];ev.push({t:t+i*(big?.7:1.6)+r(),m,row:rows[Math.floor(r()*rows.length)],wave:w})}
  t+=gap}
 let boss=null;if(n%10===0){const bi=n/10-1;boss={t:t-gap+5,img:BOSSIMG[bi],name:BOSSN[bi],row:2}}
 const flags=[];for(let w=1;w<waves;w++)flags.push(w);
 return{n,rows,waves,ev,boss,ch:Math.floor((n-1)/10),pool,end:t,
  gold0:50+25*(S().up.gold||0),name:CHAP[Math.floor((n-1)/10)].n+' '+((n-1)%10+1)}}

/* ===================== TẢI ẢNH & VẼ ===================== */
let looks=null;
function buildLooks(){if(looks)return;const it=GX().items(),by=s=>it.filter(i=>i.slot===s&&i.ic).sort((a,b)=>a.lv-b.lv||a.g-b.g);
 looks={cloth:by('cloth'),hat:by('hat'),weapon:by('weapon'),wing:by('wing')}}
function pick(l,p){if(!l.length)return null;return l[clamp(Math.round(p*(l.length-1)),0,l.length-1)].id}
function look(def){if(def.look)return def.look;buildLooks();const t=def.t/4,a=def.a;
 const eq={cloth:pick(looks.cloth,t*.82+(a/9)*.18),weapon:pick(looks.weapon,t*.82+(((a*3)%10)/9)*.18),hat:pick(looks.hat,t*.82+(((a*7)%10)/9)*.18),wing:def.t>=3?pick(looks.wing,(def.t-3)*.5+(a/9)*.5):null};
 if(def.t===0&&a===0)eq.hat=null;
 return def.look={gender:a%2?'f':'m',eq}}
function layerKeys(lk){const k=['body_'+lk.gender,lk.eq.cloth,'h'+(lk.gender==='m'?501:503),lk.eq.hat,lk.eq.weapon].filter(Boolean).map(x=>'hoalu/l_'+x);const w=lk.eq.wing&&GX().ITEM()[lk.eq.wing];if(w)k.push('offline/'+w.g+'00');return k}
const SH={},FW=160,FH=130;
/* Ghép các lớp (thân, áo, tóc, mũ, vũ khí, cánh) thành 1 ảnh duy nhất cho mỗi anh hùng */
function sheet(def){const gx=GX();let s=SH[def.id];if(s&&s.done)return s.c;
 if(!s)s=SH[def.id]={c:document.createElement('canvas'),n:0,done:false};
 const lk=look(def),keys=layerKeys(lk),ready=keys.every(k=>gx.img(k));
 if(!ready&&++s.n<240)return null;
 const c=s.c;c.width=FW*4;c.height=FH*2;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 for(let r=0;r<2;r++)for(let f=0;f<(r?4:2);f++){gx.dollL(g,{gender:lk.gender},lk.eq,r?2:0,f,f*FW+FW/2,r*FH+FH-26,1,f*.4,false,.8)}
 s.done=ready||s.n>=240;if(!ready)s.done=true;return c}
function heroFrames(def,x,y,sc,atk,t,g){const c=sheet(def);if(!c)return false;
 const r=atk?1:0,f=atk?Math.min(3,Math.floor(atk*14)%4):Math.floor(t*2.5)%2;
 g.drawImage(c,f*FW,r*FH,FW,FH,Math.round(x-FW*sc/2),Math.round(y-(FH-26)*sc),FW*sc,FH*sc);return true}
function drawMon(g,id,x,y,sc,t,atk,tint){const gx=GX(),m=gx.MAN().mons[id],im=gx.img('hoalu/m_'+id);if(!m||!im)return false;
 const row=atk&&m.n[1]?1:0,n=m.n[row]||1,f=Math.floor(t*(atk?9:6))%n;
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(sc,sc);g.drawImage(im,f*m.cw,row*m.ch,m.cw,m.ch,-m.cw/2,-m.ch,m.cw,m.ch);
 if(tint){g.globalCompositeOperation='source-atop';g.globalAlpha=tint.a;g.fillStyle=tint.c;g.fillRect(-m.cw/2,-m.ch,m.cw,m.ch)}g.restore();return true}
function drawBoss(g,i,x,y,sc,t,atk){const gx=GX(),im=gx.img('hoalu/c_b'+i),M=gx.MAN();if(!im)return false;
 const row=atk?2:0,f=atk?Math.floor(t*8)%4:Math.floor(t*2.5)%2;
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(sc,sc);g.drawImage(im,f*M.cw,row*M.ch,M.cw,M.ch,-M.ax,-M.ay,M.cw,M.ch);g.restore();return true}
const monSc=(id)=>{const m=GX().MAN().mons[id];return m?Math.min(1.25,66/Math.max(m.ch,m.cw*.8)):1};
function live(w,h,draw,anim){const c=el('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;let n=0;
 const go=()=>{if(!c.isConnected&&n>5)return;n++;g.clearRect(0,0,w,h);let ok=false;try{ok=draw(g,now()/1000)}catch(e){}if(anim||!ok)setTimeout(go,anim?110:220)};go();return c}
const heroCv=(def,w,h,anim,sc)=>live(w,h,(g,t)=>heroFrames(def,w/2,h-2,sc||h*.9/75,0,t,g),anim);
const monCv=(id,w,h,anim)=>live(w,h,(g,t)=>drawMon(g,id,w/2,h-3,Math.min(w,h)/Math.max(GX().MAN().mons[id].cw,GX().MAN().mons[id].ch)*.92,t,0),anim);
const bossCv=(i,w,h,anim)=>live(w,h,(g,t)=>drawBoss(g,i,w/2,h-4,h/84*.95,t,0),anim);

/* ===================== GIAO DIỆN CHUNG ===================== */
const CSS=`#hv{position:fixed;inset:0;z-index:2147481000;background:#05070d;overflow:hidden;font-family:system-ui,Roboto,sans-serif;color:#fff;user-select:none;-webkit-user-select:none;touch-action:none}
#hv-st{position:absolute;left:0;top:0;width:960px;height:540px;transform-origin:0 0;overflow:hidden;background:#0d1426}
#hv canvas#hv-cv{position:absolute;left:0;top:0;width:960px;height:540px;image-rendering:pixelated}
#hv-ui{position:absolute;inset:0}
#hv .bg{position:absolute;inset:0;background:linear-gradient(160deg,#12204a,#1d2f6b 55%,#27204f)}
#hv .t{position:absolute;left:0;right:0;top:8px;text-align:center;font-size:30px;font-weight:800;text-shadow:0 2px 0 #0008}
#hv .b{border:0;border-radius:12px;padding:10px 18px;font-size:19px;font-weight:700;color:#fff;background:linear-gradient(#4f86e0,#3560b0);box-shadow:0 3px 0 #1d3a73;cursor:pointer}
#hv .b.g{background:linear-gradient(#e6a93a,#c27f16);box-shadow:0 3px 0 #7a4c08}#hv .b.r{background:linear-gradient(#e0584f,#b03028);box-shadow:0 3px 0 #6e1a14}#hv .b.k{background:linear-gradient(#5b6a8c,#3f4b69);box-shadow:0 3px 0 #252d44}#hv .b.d{opacity:.45;filter:grayscale(.6)}
#hv .b.s{padding:6px 12px;font-size:15px;border-radius:9px}
#hv .pn{position:absolute;background:rgba(10,16,40,.86);border:2px solid #4a63b0;border-radius:14px;padding:10px;box-sizing:border-box}
#hv .row{display:flex;gap:10px;align-items:center}
#hv .cd{position:relative;width:96px;height:118px;border-radius:12px;background:linear-gradient(#2c3c78,#1a2550);border:2px solid #5b78d0;text-align:center;box-sizing:border-box;overflow:hidden;cursor:pointer}
#hv .cd.on{border-color:#ffd54a;box-shadow:0 0 0 2px #ffd54a88}#hv .cd.lk{filter:grayscale(1) brightness(.55)}#hv .cd.o{border-color:#6aff9a}
#hv .cd .nm{position:absolute;left:0;right:0;bottom:16px;font-size:11px;line-height:12px;padding:0 3px}
#hv .cd .pr{position:absolute;left:0;right:0;bottom:0;font-size:13px;font-weight:800;color:#ffd54a;background:#0006;height:16px;line-height:16px}
#hv .cd canvas{position:absolute;left:0;top:2px;width:100%;height:80px}
#hv .lv{position:absolute;left:3px;top:3px;font-size:11px;background:#0008;border-radius:6px;padding:0 4px}
#hv .sc{overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch}
#hv .sc::-webkit-scrollbar{width:6px}#hv .sc::-webkit-scrollbar-thumb{background:#4a63b0;border-radius:3px}
#hv .hint{position:absolute;color:#cfd8ff;font-size:14px}
#hv .ov{position:absolute;inset:0;background:rgba(0,0,0,.62);display:flex;align-items:center;justify-content:center}
#hv .dlg{width:760px;background:#101a3c;border:3px solid #5b78d0;border-radius:16px;padding:16px;box-sizing:border-box;font-size:20px;line-height:1.4}
#hv input.tx{width:100%;box-sizing:border-box;font-size:22px;padding:10px 12px;border-radius:10px;border:2px solid #5b78d0;background:#0b1230;color:#fff;outline:none;user-select:text;-webkit-user-select:text;touch-action:auto}
#hv .top{position:absolute;left:0;right:0;top:0;height:100px;background:linear-gradient(#0b1230ee,#0b123000)}
#hv .gl{position:absolute;left:8px;top:8px;width:100px;height:84px;background:linear-gradient(#3a2a10,#251a08);border:2px solid #e6b43a;border-radius:12px;text-align:center;font-size:26px;font-weight:800;color:#ffd54a;box-sizing:border-box;padding-top:6px}
#hv .gl small{display:block;font-size:12px;color:#fff8;font-weight:400}
#hv .sb{position:absolute;top:10px;width:58px;height:58px;border-radius:14px;background:linear-gradient(#3f4b69,#252d44);border:2px solid #7e8fc0;font-size:26px;text-align:center;line-height:50px;cursor:pointer;box-sizing:border-box}
#hv .sb.on{border-color:#ffd54a;background:#6a5a20}#hv .sb i{position:absolute;right:2px;bottom:0;font-size:12px;font-style:normal;background:#000a;border-radius:6px;padding:0 4px;line-height:15px}
#hv .bcard{position:absolute;top:6px;width:68px;height:88px;border-radius:10px;background:linear-gradient(#2c3c78,#1a2550);border:2px solid #5b78d0;box-sizing:border-box;overflow:hidden;cursor:pointer}
#hv .bcard.on{border-color:#ffd54a;transform:translateY(-3px)}#hv .bcard canvas{position:absolute;left:0;top:0;width:100%;height:64px}
#hv .bcard b{position:absolute;left:0;right:0;bottom:0;height:18px;line-height:18px;text-align:center;font-size:14px;color:#ffd54a;background:#0007}
#hv .bcard .cdm{position:absolute;left:0;right:0;bottom:0;background:#000a;transition:none}
#hv .bcard.nm b{color:#ff8a8a}
#hv .tab{padding:8px 16px;border-radius:10px 10px 0 0;background:#1a2550;color:#9fb0e8;font-size:17px;font-weight:700;cursor:pointer}#hv .tab.on{background:#3a5ab0;color:#fff}
#hv .tag{display:inline-block;background:#0008;border-radius:8px;padding:1px 8px;font-size:13px;margin:2px 2px 0 0}`;

let root,st,cv,ui,fld,cx,rot=false,K=1,TX=0,TY=0,onExit=null,loopOn=false,G_=null;
function layout(){if(!root)return;const vw=innerWidth,vh=innerHeight;rot=vh>vw*1.02;
 if(!rot){K=Math.min(vw/W,vh/H);TX=(vw-W*K)/2;TY=(vh-H*K)/2;st.style.transform='translate('+TX+'px,'+TY+'px) scale('+K+')'}
 else{K=Math.min(vh/W,vw/H);TX=(vw-H*K)/2;TY=(vh+W*K)/2;st.style.transform='translate('+TX+'px,'+TY+'px) rotate(-90deg) scale('+K+')'}}
function toSt(e){const px=e.clientX,py=e.clientY;return rot?{x:(TY-py)/K,y:(px-TX)/K}:{x:(px-TX)/K,y:(py-TY)/K}}
function mount(){if(root)return;
 const sty=el('style');sty.textContent=CSS;document.head.appendChild(sty);
 root=el('div');root.id='hv';st=el('div');st.id='hv-st';cv=el('canvas');cv.id='hv-cv';cv.width=W;cv.height=H;cx=cv.getContext('2d');cx.imageSmoothingEnabled=false;
 ui=el('div');ui.id='hv-ui';st.append(cv,ui);root.append(st);document.body.append(root);root.hidden=true;
 addEventListener('resize',layout);addEventListener('orientationchange',()=>setTimeout(layout,200));
 const stop=e=>{if(e.target.tagName!=='INPUT')e.preventDefault()};root.addEventListener('touchmove',stop,{passive:false})}
function clearUi(){ui.innerHTML='';cv.style.display='none'}
function bgScreen(){clearUi();ui.append(el('div','bg'))}
function msgBox(html,btns){const o=el('div','ov'),d=el('div','dlg',html);const r=el('div','row');r.style.cssText='margin-top:14px;justify-content:flex-end';
 for(const b of btns||[['Đóng',null]]){const x=el('button','b '+(b[2]||''),b[0]);x.onclick=()=>{o.remove();b[1]&&b[1]()};r.append(x)}d.append(r);o.append(d);ui.append(o);return o}
function askName(cb){const o=el('div','ov'),d=el('div','dlg','<div style="margin-bottom:10px">Đặt tên anh hùng của bạn</div>');const i=el('input','tx');i.maxLength=16;i.value=pname();d.append(i);
 const r=el('div','row');r.style.cssText='margin-top:14px;justify-content:flex-end';const a=el('button','b k','Hủy'),b=el('button','b g','Lưu');
 a.onclick=()=>o.remove();b.onclick=()=>{const v=i.value.replace(/[<>]/g,'').trim().slice(0,16);if(v){S().name=v;save()}o.remove();cb&&cb()};r.append(a,b);d.append(r);o.append(d);ui.append(o);setTimeout(()=>{try{i.focus();i.select()}catch(e){}},50)}
const coinsTag=()=>'🪙 '+fmt(test()?999999:S().coins);
function avatar(w,h,anim){return live(w,h,(g,t)=>{let eq=null,gen='m';try{const x=GX(),d=x.sd(),c=d.chars&&d.chars[d.gender+':'+d.elem];if(c){eq=c.eq;gen=d.gender||'m'}}catch(e){}
 if(!eq)return false;GX().dollL(g,{gender:gen},eq,0,Math.floor(t*2.5)%2,w/2,h-6,1,t,false,Math.min(w/96,h/84)*.95);return true},anim)}

/* ===================== MÀN HÌNH: MENU CHÍNH ===================== */
function mainMenu(){bgScreen();stopLoop();
 const t=el('div','t','⚔️ Anh Hùng Và Quái Vật');ui.append(t);
 const p=el('div','pn');p.style.cssText='left:30px;top:70px;width:330px;height:140px';
 const av=avatar(110,120,true);av.style.cssText='position:absolute;left:8px;top:6px;width:110px;height:120px';p.append(av);
 const nm=el('div',null,'<div style="font-size:24px;font-weight:800;word-break:break-all">'+esc(pname())+'</div><div style="color:#ffd54a;font-size:20px;margin-top:4px">'+coinsTag()+'</div><div style="color:#9fb0e8;font-size:15px;margin-top:4px">Đã qua màn '+(test()?50:S().best)+'/50</div>');nm.style.cssText='position:absolute;left:128px;top:14px;right:8px';p.append(nm);
 const rn=el('button','b s k','✏️ Đổi tên');rn.style.cssText='position:absolute;left:128px;bottom:8px';rn.onclick=()=>askName(mainMenu);p.append(rn);ui.append(p);
 if(test()){const tb=el('div','pn','🧪 CHẾ ĐỘ TEST: mở khoá hết, không lưu tiến trình');tb.style.cssText='left:30px;top:222px;width:330px;color:#ffd54a;font-size:15px;padding:6px 10px;border-color:#e6b43a';ui.append(tb)}
 const mk=(txt,y,cls,fn)=>{const b=el('button','b '+cls,txt);b.style.cssText='position:absolute;left:430px;top:'+y+'px;width:480px;font-size:26px;padding:14px';b.onclick=fn;ui.append(b)};
 mk('▶  Chơi (bản đồ màn)',90,'g',levelMap);mk('🛒  Cửa hàng',170,'',shop);mk('📖  Thư viện anh hùng & quái',250,'',library);mk('⚙️  Cài đặt & Test',330,'k',settings);
 const bk=el('button','b k','⬅ Về chọn game');bk.style.cssText='position:absolute;left:30px;bottom:24px';bk.onclick=exitHv;ui.append(bk);
 const hint=el('div','hint','Đăng nhập chung tài khoản 12 Sứ Quân. Tiến trình tự lưu.');hint.style.cssText+=';left:30px;bottom:80px;width:330px';ui.append(hint)}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ===================== CÀI ĐẶT / TEST ===================== */
function settings(){bgScreen();ui.append(el('div','t','⚙️ Cài đặt & Test'));
 const p=el('div','pn');p.style.cssText='left:80px;top:80px;width:800px;height:330px;font-size:20px;line-height:1.5';
 p.innerHTML='<div><b>Tên anh hùng:</b> '+esc(pname())+'</div>';
 const rn=el('button','b s','✏️ Đổi tên');rn.style.margin='6px 0 16px';rn.onclick=()=>askName(settings);p.append(rn);
 const tt=el('div',null,'<div><b>🧪 Chế độ test</b> — '+(test()?'<span style="color:#7aff9a">ĐANG BẬT</span>':'đang tắt')+'</div><div style="font-size:16px;color:#bcd">Bật: mở hết màn, hết anh hùng, hết ô thẻ để chơi thử mọi thứ. Trong lúc bật KHÔNG lưu tiến trình, không nhận xu. Tắt: quay lại đúng những gì bạn đang có.</div>');p.append(tt);
 const tb=el('button','b '+(test()?'r':'g'),test()?'Tắt test':'Bật test');tb.style.marginTop='10px';tb.onclick=()=>{S().test=!S().test;save();settings()};p.append(tb);ui.append(p);
 const bk=el('button','b k','⬅ Quay lại');bk.style.cssText='position:absolute;left:30px;bottom:24px';bk.onclick=mainMenu;ui.append(bk)}

/* ===================== BẢN ĐỒ MÀN ===================== */
let curChap=0;
function levelMap(){bgScreen();stopLoop();ui.append(el('div','t','Chọn màn chơi'));
 const s=S();if(!curChap&&!test())curChap=Math.min(4,Math.floor(s.best/10));
 const tabs=el('div','row');tabs.style.cssText='position:absolute;left:30px;top:56px';
 CHAP.forEach((c,i)=>{const open=test()||i*10<=s.best;const x=el('div','tab'+(i===curChap?' on':''),(open?'':'🔒 ')+'Chương '+(i+1));x.onclick=()=>{curChap=i;levelMap()};tabs.append(x)});ui.append(tabs);
 const C=CHAP[curChap];const p=el('div','pn');p.style.cssText='left:30px;top:96px;width:900px;height:340px';
 p.append(el('div',null,'<div style="font-size:24px;font-weight:800">'+C.n+'</div>'));
 const gr=el('div');gr.style.cssText='display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin-top:12px';
 for(let k=1;k<=10;k++){const n=curChap*10+k,ok=lvOpen(n),stars=s.stars[n]||0;
  const b=el('button','b '+(n%10===0?'r':ok?'':'k d'),(n%10===0?'👹 ':'')+'Màn '+n+'<div style="font-size:15px;margin-top:2px">'+(ok?'★'.repeat(stars)+'☆'.repeat(3-stars):'🔒')+'</div>');
  b.style.cssText+=';height:74px;font-size:22px';b.onclick=()=>{if(ok)pre(n);else toast('Cần qua màn '+(n-1)+' trước')};gr.append(b)}
 p.append(gr);ui.append(p);
 const sb=el('button','b','📜 Xem cốt truyện chương này');sb.style.cssText='position:absolute;right:30px;bottom:24px';sb.onclick=()=>story(curChap,'intro',levelMap);ui.append(sb);
 const bk=el('button','b k','⬅ Menu');bk.style.cssText='position:absolute;left:30px;bottom:24px';bk.onclick=mainMenu;ui.append(bk)}
function toast(t){const d=el('div','pn',t);d.style.cssText='left:50%;top:450px;transform:translateX(-50%);font-size:18px;white-space:nowrap;z-index:9';ui.append(d);setTimeout(()=>d.remove(),1800)}

/* ===================== CỐT TRUYỆN ===================== */
function story(ci,which,done){const lines=CHAP[ci][which];let i=0;const o=el('div','ov');o.style.background='rgba(0,0,0,.78)';ui.append(o);
 const show=()=>{o.innerHTML='';if(i>=lines.length){o.remove();done&&done();return}
  const [who,tx]=lines[i],d=el('div','dlg');d.style.cssText+=';position:absolute;left:100px;bottom:50px;width:760px;min-height:150px';
  const me=who==='{n}';const nm=me?pname():who;d.innerHTML='<div style="color:#ffd54a;font-weight:800;margin-bottom:6px">'+esc(nm)+'</div>'+esc(tx.split('{n}').join(pname()))+'<div style="text-align:right;color:#9fb0e8;font-size:14px;margin-top:8px">Chạm để tiếp tục ▶</div>';
  const pic=el('div');pic.style.cssText='position:absolute;left:120px;top:60px;width:200px;height:230px';
  if(me)pic.append(avatar(200,230,true));else if(who==='Quỷ Vương')pic.append(bossCv(11,200,230,true));else{const h=HERO.gold0;pic.append(heroCv(HERO[who==='Dân làng'?'gold0':'healer3'],200,230,true,1.9))}
  o.append(pic,d);o.onclick=()=>{i++;show()}};show()}

/* ===================== CHUẨN BỊ TRẬN ===================== */
let curLv=1,deckSel=[];
function pre(n){curLv=n;bgScreen();const P=levelPlan(n),C=CHAP[P.ch];
 const first=!S().story['i'+P.ch]&&n%10===1;
 if(first&&!test()){S().story['i'+P.ch]=1;save();story(P.ch,'intro',()=>pre(n));return}
 ui.append(el('div','t','Màn '+n+' — '+P.name));
 const pn=el('div','pn');pn.style.cssText='left:20px;top:60px;width:920px;height:110px';
 pn.innerHTML='<div style="font-size:16px;color:#bcd">'+P.waves+' đợt quái · '+P.rows.length+' hàng'+(P.boss?' · <span style="color:#ff8a8a">Có trùm: '+P.boss.name+'</span>':'')+' · Vàng khởi đầu '+P.gold0+'</div><div style="font-size:15px;margin-top:4px">Quái sẽ gặp:</div>';
 const mr=el('div','row');mr.style.cssText='margin-top:2px;gap:6px';const seen={};P.ev.forEach(e=>seen[e.m.id]=e.m);
 Object.values(seen).slice(0,12).forEach(m=>{const c=monCv(m.id,50,44,false);S().seen[m.id]=1;mr.append(c)});if(P.boss){const c=bossCv(P.boss.img,60,50,false);mr.append(c)}pn.append(mr);ui.append(pn);
 const s=S();deckSel=s.deck.filter(id=>owned(id)).slice(0,slots());
 const lbl=el('div','hint');lbl.style.cssText+=';left:24px;top:178px;font-size:17px;color:#fff';ui.append(lbl);
 const box=el('div','sc');box.style.cssText='position:absolute;left:20px;top:204px;width:920px;height:250px;display:grid;grid-template-columns:repeat(8,1fr);gap:8px;align-content:start';ui.append(box);
 const upd=()=>{lbl.innerHTML='Chọn anh hùng ra trận: <b style="color:#ffd54a">'+deckSel.length+'/'+slots()+'</b> (chạm để chọn/bỏ)';box.querySelectorAll('.cd').forEach(c=>c.classList.toggle('on',deckSel.includes(c.dataset.id)))};
 HEROES.filter(h=>owned(h.id)).forEach(h=>{const c=el('div','cd');c.dataset.id=h.id;c.style.cssText+=';width:100%;height:110px';c.append(heroCv(h,96,76,false),el('div','nm',h.name),el('div','pr','🪙'+h.cost));c.querySelector('.nm').style.bottom='16px';
  c.onclick=()=>{const i=deckSel.indexOf(h.id);if(i>=0)deckSel.splice(i,1);else if(deckSel.length<slots())deckSel.push(h.id);else toast('Hết ô. Mua thêm ô ở Cửa hàng');upd()};box.append(c)});upd();
 const go=el('button','b g','⚔ Bắt đầu');go.style.cssText='position:absolute;right:30px;bottom:20px;font-size:26px;padding:12px 30px';
 go.onclick=()=>{if(!deckSel.length)return toast('Chọn ít nhất 1 anh hùng');S().deck=deckSel.slice();save();startBattle(n,deckSel.slice())};ui.append(go);
 const bk=el('button','b k','⬅ Chọn màn');bk.style.cssText='position:absolute;left:30px;bottom:20px';bk.onclick=levelMap;ui.append(bk)}

/* ===================== CỬA HÀNG ===================== */
let shopTab=0;
function shop(){bgScreen();stopLoop();ui.append(el('div','t','🛒 Cửa hàng'));
 const co=el('div','pn',coinsTag());co.style.cssText='right:20px;top:10px;font-size:22px;color:#ffd54a;padding:6px 14px';ui.append(co);
 const tabs=el('div','row');tabs.style.cssText='position:absolute;left:30px;top:56px';
 ['Anh hùng','Nâng cấp','Vật phẩm'].forEach((n,i)=>{const x=el('div','tab'+(i===shopTab?' on':''),n);x.onclick=()=>{shopTab=i;shop()};tabs.append(x)});ui.append(tabs);
 const box=el('div','pn sc');box.style.cssText='left:30px;top:96px;width:900px;height:360px;display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-content:start';ui.append(box);
 const s=S(),pay=(c)=>{if(test()){toast('Đang bật test: không mua được');return false}if(s.coins<c){toast('Không đủ xu');return false}s.coins-=c;return true};
 if(shopTab===0){HEROES.forEach(h=>{const has=owned(h.id),can=test()||s.best>=h.req;const c=el('div','cd'+(has?' o':can?'':' lk'));c.style.cssText+=';width:100%;height:132px';
   c.append(heroCv(h,96,80,false),el('div','nm',h.name),el('div','pr',has?'✔ Đã có':can?'🪙 '+fmt(h.price):'🔒 Màn '+h.req));
   c.onclick=()=>{if(has)return heroInfo(h);if(!can)return toast('Qua màn '+h.req+' để mở');msgBox('<b>'+h.name+'</b> ('+h.arch.role+')<br>Giá: 🪙 '+fmt(h.price),[['Hủy',null,'k'],['Mua',()=>{if(pay(h.price)){s.owned[h.id]=1;save();shop()}},'g']])};box.append(c)})}
 else if(shopTab===1){const mine=HEROES.filter(h=>owned(h.id));if(!mine.length)box.append(el('div',null,'Chưa có anh hùng nào.'));
  mine.forEach(h=>{const L=hlv(h.id),c=el('div','cd'+(L>=5?' o':''));c.style.cssText+=';width:100%;height:132px';const cost=Math.round(h.price*.5*L)+50;
   c.append(heroCv(h,96,80,false),el('div','lv','Cấp '+L),el('div','nm',h.name),el('div','pr',L>=5?'Tối đa':'⬆ 🪙'+fmt(cost)));
   c.onclick=()=>{if(L>=5)return toast('Đã đạt cấp tối đa');msgBox('<b>'+h.name+'</b> lên cấp '+(L+1)+'<br>Máu và sát thương +25%.<br>Giá: 🪙 '+fmt(cost),[['Hủy',null,'k'],['Nâng',()=>{if(pay(cost)){s.lv[h.id]=L+1;save();shop()}},'g']])};box.append(c)})}
 else{box.style.gridTemplateColumns='repeat(2,1fr)';
  const SLP=[300,600,1000,1600,2500],GLP=[200,400,700,1100,1600];
  const it=(ic,n,d,price,fn,cnt)=>{const c=el('div','pn');c.style.cssText='position:relative;height:100px;font-size:17px;cursor:pointer';c.innerHTML='<div style="font-size:30px;position:absolute;left:10px;top:12px">'+ic+'</div><div style="margin-left:56px"><b>'+n+'</b>'+(cnt!=null?' <span class="tag">Có: '+cnt+'</span>':'')+'<div style="font-size:14px;color:#bcd">'+d+'</div><div style="color:#ffd54a;margin-top:4px">'+(price>0?'🪙 '+fmt(price):'Tối đa')+'</div></div>';c.onclick=()=>{if(price>0)fn()};box.append(c)};
  it('🃏','Mở thêm ô anh hùng','Ô hiện có: '+s.slots+' / 10',s.slots>=10?0:SLP[s.slots-5],()=>{const p=SLP[s.slots-5];if(pay(p)){s.slots++;save();shop()}});
  it('💰','Vàng khởi đầu +25','Cấp '+(s.up.gold||0)+' / 5',(s.up.gold||0)>=5?0:GLP[s.up.gold||0],()=>{const p=GLP[s.up.gold||0];if(pay(p)){s.up.gold=(s.up.gold||0)+1;save();shop()}});
  it('💣','Bom khẩn cấp','Nổ toàn sân, gây sát thương lớn lên mọi quái',150,()=>{if(pay(150)){s.items.bomb++;save();shop()}},s.items.bomb);
  it('🧊','Đóng băng','Đóng băng mọi quái 6 giây',120,()=>{if(pay(120)){s.items.freeze++;save();shop()}},s.items.freeze);
  it('🧪','Thuốc hồi','Hồi đầy máu mọi anh hùng',100,()=>{if(pay(100)){s.items.potion++;save();shop()}},s.items.potion)}
 const bk=el('button','b k','⬅ Menu');bk.style.cssText='position:absolute;left:30px;bottom:20px';bk.onclick=mainMenu;ui.append(bk)}
function heroInfo(h){const o=msgBox('',[['Đóng',null,'k']]);const d=o.querySelector('.dlg');d.insertAdjacentHTML('afterbegin',heroText(h));}
function heroText(h){const L=hlv(h.id),m=1+.25*(L-1);let s='<div style="font-size:24px;font-weight:800">'+h.arch.ic+' '+h.name+' <span class="tag">'+TIERN[h.t]+'</span></div><div style="color:#bcd;font-size:17px">'+h.arch.role+' — '+h.arch.desc+'</div><div style="margin-top:6px;font-size:17px">Giá thẻ: 🪙'+h.cost+' · Hồi thẻ: '+h.cd+'s · Máu: '+Math.round(h.hp*m)+'<br>';
 if(h.dmg)s+='Sát thương: '+Math.round(h.dmg*m)+(h.rate?' / '+h.rate+'s':'')+' ';if(h.amt)s+='Vàng: +'+Math.round(h.amt*m)+' / '+h.every+'s ';if(h.heal)s+='Hồi: '+Math.round(h.heal*m)+' / '+h.pulse+'s ';if(h.shots)s+='Số phát: '+h.shots+(h.lanes>1?' (3 hàng)':'')+' ';if(h.slow)s+='Làm chậm '+Math.round((1-h.slow)*100)+'% '+h.slowT+'s ';if(h.thorns)s+='Phản đòn '+h.thorns+'/s ';if(h.targets)s+='Số mục tiêu: '+h.targets+' ';return s+'</div>'}

/* ===================== THƯ VIỆN ===================== */
let libTab=0;
function library(){bgScreen();stopLoop();ui.append(el('div','t','📖 Thư viện'));
 const tabs=el('div','row');tabs.style.cssText='position:absolute;left:30px;top:56px';
 ['Anh hùng ('+HEROES.length+')','Quái vật ('+(monList().length+BOSSN.length)+')'].forEach((n,i)=>{const x=el('div','tab'+(i===libTab?' on':''),n);x.onclick=()=>{libTab=i;library()};tabs.append(x)});ui.append(tabs);
 const box=el('div','pn sc');box.style.cssText='left:30px;top:96px;width:900px;height:360px;display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-content:start';ui.append(box);
 if(libTab===0){HEROES.forEach(h=>{const has=owned(h.id);const c=el('div','cd'+(has?' o':' lk'));c.style.cssText+=';width:100%;height:118px';
   c.append(heroCv(h,96,80,false),el('div','nm',has?h.name:'???'),el('div','pr',has?TIERN[h.t]:'Chưa có'));c.onclick=()=>libDetail(0,h);box.append(c)})}
 else{monList().forEach(m=>{const has=test()||S().seen[m.id];const c=el('div','cd'+(has?' o':' lk'));c.style.cssText+=';width:100%;height:118px';
   c.append(monCv(m.id,96,80,false),el('div','nm',has?m.name:'???'),el('div','pr',has?'Cấp '+m.tier:'Chưa gặp'));c.onclick=()=>libDetail(1,m);box.append(c)});
  BOSSN.forEach((n,i)=>{const has=test()||S().best>=(i+1)*10;const c=el('div','cd'+(has?' o':' lk'));c.style.cssText+=';width:100%;height:118px';
   c.append(bossCv(BOSSIMG[i],96,80,false),el('div','nm',has?n:'???'),el('div','pr',has?'Trùm':'Chưa gặp'));c.onclick=()=>libDetail(2,{i,n});box.append(c)})}
 const bk=el('button','b k','⬅ Menu');bk.style.cssText='position:absolute;left:30px;bottom:20px';bk.onclick=mainMenu;ui.append(bk)}
function libDetail(kind,x){const o=el('div','ov'),d=el('div','dlg');d.style.cssText+=';width:700px;display:flex;gap:16px;align-items:center';
 let cvv,txt;
 if(kind===0){if(!owned(x.id))return toast('Chưa có anh hùng này');cvv=heroCv(x,240,220,true,1.9);txt=heroText(x)}
 else if(kind===1){const m=x;cvv=monCv(m.id,240,220,true);const E=GX().EL()[m.el];txt='<div style="font-size:24px;font-weight:800">'+m.name+' <span class="tag">'+(E?E.n:'')+'</span></div><div style="color:#bcd;font-size:17px">Loại: '+ROLEN[m.role]+'</div><div style="font-size:17px;margin-top:6px">Máu (màn 1): '+monHp(m,1)+'<br>Tốc độ: '+(monSpd(m,1)*100|0)+'<br>Sát thương/giây: '+Math.round(monDmg(m,1))+'</div>'}
 else{cvv=bossCv(BOSSIMG[x.i],240,220,true);txt='<div style="font-size:24px;font-weight:800">👹 '+x.n+'</div><div style="color:#bcd;font-size:17px">Trùm cuối chương '+(x.i+1)+' (màn '+(x.i+1)*10+').<br>Máu cực dày, đánh rất đau, tới gần là quét sạch anh hùng.</div>'}
 const t=el('div',null,txt);t.style.flex='1';d.append(cvv,t);const b=el('button','b k','Đóng');b.onclick=()=>o.remove();const w=el('div');w.style.cssText='position:absolute;right:20px;bottom:20px';w.append(b);o.append(d,w);ui.append(o)}

/* ===================== TRẬN ĐÁNH ===================== */
let B=null,raf=0,lastT=0;
const rowY=r=>BY+r*CH,cellX=c=>BX+c*CW;
async function startBattle(n,deck){
 clearUi();const ld=el('div','ov','<div class="dlg" style="width:400px;text-align:center">Đang chuẩn bị trận...</div>');ui.append(ld);
 const P=levelPlan(n),gx=GX();
 const keys=['hoalu/ground'];for(const id of deck)keys.push(...layerKeys(look(HERO[id])));
 for(const e of P.ev)keys.push('hoalu/m_'+e.m.id);if(P.boss)keys.push('hoalu/c_b'+P.boss.img);
 try{await Promise.race([gx.preload([...new Set(keys)]),new Promise(r=>setTimeout(r,12000))])}catch(e){}
 ui.innerHTML='';cv.style.display='block';
 B={n,P,deck,t:0,gold:P.gold0,H:[],M:[],pr:[],fx:[],dr:[],tx:[],cdT:{},sel:-1,shovel:false,guard:P.rows.reduce((o,r)=>(o[r]=true,o),{}),evi:0,bossDone:!P.boss,skyT:6,speed:1,paused:false,over:false,lost:0,guardUsed:0,kills:0,freezeT:0,banner:null,bannerT:0,bg:null,pos:0};
 for(const id of deck)B.cdT[id]=0;
 buildBattleUi();layout();lastT=now();if(!loopOn){loopOn=true;raf=requestAnimationFrame(loop)}
 if(n===1&&!test())hint('Chạm vàng rơi để nhặt. Chọn thẻ rồi chạm ô đất để đặt anh hùng.');}
function stopLoop(){loopOn=false;cancelAnimationFrame(raf);B=null}
let hintT=0;function hint(t){if(!B)return;B.banner={t,c:'#fff'};B.bannerT=now()+4500}
function buildBattleUi(){
 const top=el('div','top');ui.append(top);
 const gl=el('div','gl','<span id="hv-g">0</span><small>Vàng</small>');ui.append(gl);B.gEl=gl.querySelector('#hv-g');
 B.cards=[];B.deck.forEach((id,i)=>{const h=HERO[id],c=el('div','bcard');c.style.left=(118+i*78)+'px';c.style.width='72px';c.append(heroCv(h,68,64,false,.8),el('b',null,String(h.cost)));const cm=el('div','cdm');cm.style.height='0%';c.append(cm);
  c.onclick=e=>{e.stopPropagation();selCard(i)};ui.append(c);B.cards.push({el:c,cm,h,b:c.querySelector('b')})});
 let y0=112;
 const sb=(ic,fn,cnt)=>{const b=el('div','sb',ic);b.style.left='8px';b.style.top=y0+'px';y0+=66;if(cnt!=null)b.append(el('i',null,String(cnt)));b.onclick=e=>{e.stopPropagation();fn(b)};ui.append(b);return b};
 B.btnPause=sb('⏸',()=>pauseMenu());B.btnSp=sb('⏩',b=>{B.speed=B.speed===1?2:1;b.classList.toggle('on',B.speed===2)});
 B.btnSh=sb('⛏',b=>{B.shovel=!B.shovel;B.sel=-1;refreshSel()});
 const it=S().items;
 B.btnB=sb('💣',()=>useItem('bomb'),test()?'∞':it.bomb);B.btnF=sb('🧊',()=>useItem('freeze'),test()?'∞':it.freeze);B.btnP=sb('🧪',()=>useItem('potion'),test()?'∞':it.potion);
 fld=el('div');fld.style.cssText='position:absolute;left:0;top:100px;width:960px;height:440px';fld.onpointerdown=fieldTap;ui.append(fld);
 if(test()){const t=el('div','pn','🧪 TEST: không lưu tiến trình');t.style.cssText='left:640px;top:512px;padding:2px 10px;font-size:13px;color:#ffd54a;border-color:#e6b43a;pointer-events:none';ui.append(t)}}
function refreshSel(){B.cards.forEach((c,i)=>c.el.classList.toggle('on',i===B.sel));B.btnSh.classList.toggle('on',B.shovel)}
function selCard(i){if(!B||B.over)return;const c=B.cards[i];if(B.cdT[c.h.id]>0||B.gold<c.h.cost){B.sel=-1;refreshSel();flashMsg(B.cdT[c.h.id]>0?'Thẻ đang hồi':'Chưa đủ vàng');return}B.sel=B.sel===i?-1:i;B.shovel=false;refreshSel()}
function flashMsg(t){if(!B)return;B.banner={t,c:'#ffb4b4'};B.bannerT=now()+1200}
function useItem(k){if(!B||B.over)return;const s=S();if(!test()&&!s.items[k]){flashMsg('Hết vật phẩm. Mua ở Cửa hàng');return}
 if(k==='bomb'){const dmg=400+B.n*40;for(const m of B.M)if(!m.dead&&m.x<BX+COLS*CW+30){hurt(m,dmg)}fxBoom(W/2,H/2,420,'#ff7a2a');shake(.6)}
 else if(k==='freeze'){B.freezeT=6;flashMsg('Đóng băng 6 giây!')}
 else{for(const h of B.H){h.hp=h.max;h.showT=now();fxText(h.x,h.y-50,'+hồi','#7aff9a')}}
 if(!test()){s.items[k]--;save();updItemCounts()}}
function updItemCounts(){const it=S().items;[[B.btnB,'bomb'],[B.btnF,'freeze'],[B.btnP,'potion']].forEach(([b,k])=>{const i=b.querySelector('i');if(i)i.textContent=test()?'∞':it[k]})}

/* ---- tạo / thao tác thực thể ---- */
function hstat(def){const L=test()?hlv(def.id):hlv(def.id),m=1+.25*(L-1);return{hp:Math.round(def.hp*m),dmg:def.dmg?Math.round(def.dmg*m):0,amt:def.amt?Math.round(def.amt*m):0,heal:def.heal?Math.round(def.heal*m):0}}
function place(card,r,c){const h=card.h;if(B.H.some(x=>x.r===r&&x.c===c))return false;
 const s=hstat(h),o={def:h,r,c,x:cellX(c)+CW/2,y:rowY(r)+CH-10,hp:s.hp,max:s.hp,dmg:s.dmg,amt:s.amt,heal:s.heal,t:0,atk:0,showT:now(),pop:now(),haste:1,q:0,fuse:h.arch.k==='bomb'?1:0,armed:false,shots:0,sq:0};
 B.H.push(o);B.gold-=h.cost;B.cdT[h.id]=h.cd;B.sel=-1;refreshSel();fxText(o.x,o.y-60,'-'+h.cost,'#ffd54a');return true}
function removeHero(h){const i=B.H.indexOf(h);if(i>=0)B.H.splice(i,1)}
function spawnMon(m,row,boss){
 const x=BX+COLS*CW+20;
 if(boss){const hp=Math.round((2400+B.n*220)*(1+B.n*.02));B.M.push({boss:boss,id:null,img:boss.img,r:row,x:x+20,y:rowY(row)+CH-8,hp,max:hp,spd:.06,dmg:150+B.n*3,sc:1.5,slow:0,slowT:0,show:now(),atk:0,dead:0,jump:false,flash:0,role:'boss',name:boss.name});return}
 const hp=monHp(m,B.n);B.M.push({id:m.id,def:m,r:row,x,y:rowY(row)+CH-8,hp,max:hp,spd:monSpd(m,B.n),dmg:monDmg(m,B.n),sc:monSc(m.id),slow:0,slowT:0,showT:0,atk:0,dead:0,jump:m.role==='jumper',flash:0,role:m.role,name:m.name,ph:Math.random()*5})}
function hurt(m,d,slow){if(m.dead)return;m.hp-=d;m.flash=.12;m.showT=now();if(slow){m.slow=Math.max(m.slow,slow.t);m.slowK=slow.k}
 if(d>=1)fxText(m.x+(Math.random()*16-8),m.y-70*m.sc,String(Math.round(d)),d>200?'#ff7a2a':'#fff');
 if(m.hp<=0){m.dead=.5;B.kills++;if(Math.random()<(m.boss?1:.18))drop(m.x,m.y-20,m.boss?100:15+Math.floor(B.n/4)*5);if(m.boss)fxBoom(m.x,m.y-40,200,'#ffd54a')}}
function hurtHero(h,d){h.hp-=d;h.showT=now();h.hit=.12;if(h.hp<=0){removeHero(h);B.lost++;fxBoom(h.x,h.y-30,50,'#aaa')}}
function drop(x,y,amt,fall){B.dr.push({x,y:fall?-20:y,ty:y,amt,life:9,vy:fall?60:0,s:0})}
function fxText(x,y,t,c){B.tx.push({x,y,t,c,l:.9})}
function fxBoom(x,y,r,c){B.fx.push({k:'boom',x,y,r,c,l:.4,m:.4})}
function shake(s){B.shk=s}

/* ---- đặt hero / nhặt vàng / hiện thanh ---- */
function fieldTap(e){if(!B||B.over||B.paused)return;const p=toSt(e);const x=p.x,y=p.y;
 for(const d of B.dr){if(Math.abs(d.x-x)<34&&Math.abs(d.y-y)<34){B.gold+=d.amt;fxText(d.x,d.y-16,'+'+d.amt,'#ffd54a');d.dead=1;return}}
 B.dr=B.dr.filter(d=>!d.dead);
 const c=Math.floor((x-BX)/CW),r=Math.floor((y-BY)/CH);
 const hit=B.H.find(h=>Math.abs(h.x-x)<CW/2&&Math.abs(h.y-CH/2-y)<CH/2+6);
 const mons=B.M.filter(m=>!m.dead&&Math.abs(m.x-x)<40&&Math.abs(m.y-m.sc*30-y)<60);
 if(c>=0&&c<COLS&&B.P.rows.includes(r)){
  if(B.shovel){if(hit){removeHero(hit);fxBoom(hit.x,hit.y-30,40,'#ccc');B.shovel=false;refreshSel()}return}
  if(B.sel>=0){const card=B.cards[B.sel];if(hit){hit.showT=now();return}if(B.gold>=card.h.cost&&B.cdT[card.h.id]<=0)place(card,r,c);return}}
 if(hit)hit.showT=now();mons.forEach(m=>m.showT=now())}

/* ---- vòng lặp ---- */
function loop(){if(!loopOn)return;raf=requestAnimationFrame(loop);
 const t=now();let dt=Math.min(.05,(t-lastT)/1000);lastT=t;if(!B)return;
 if(!B.paused&&!B.over){dt*=B.speed;update(dt)}
 draw(t/1000)}
function update(dt){B.t+=dt;const P=B.P;
 /* thẻ hồi */
 for(const id in B.cdT)if(B.cdT[id]>0)B.cdT[id]=Math.max(0,B.cdT[id]-dt);
 B.cards.forEach(c=>{const cd=B.cdT[c.h.id],lack=B.gold<c.h.cost;c.cm.style.height=cd>0?(cd/c.h.cd*100)+'%':'0%';c.el.classList.toggle('nm',lack)});
 B.gEl.textContent=Math.floor(B.gold);
 /* vàng rơi từ trời */
 B.skyT-=dt;if(B.skyT<=0){B.skyT=8+Math.random()*4;drop(BX+60+Math.random()*(COLS*CW-120),BY+40+Math.random()*(CH*P.rows.length),25,true)}
 for(const d of B.dr){d.life-=dt;if(d.y<d.ty)d.y=Math.min(d.ty,d.y+d.vy*dt)}B.dr=B.dr.filter(d=>d.life>0&&!d.dead);
 /* sinh quái */
 while(B.evi<P.ev.length&&P.ev[B.evi].t<=B.t){const e=P.ev[B.evi++];spawnMon(e.m,e.row);if(e.wave===P.waves-1&&!B.bigShown){B.bigShown=1;B.banner={t:'⚠ Đợt quái cuối cùng!',c:'#ff8a8a'};B.bannerT=now()+3000}}
 if(P.boss&&!B.bossDone&&B.t>=P.boss.t){B.bossDone=true;spawnMon(null,P.boss.row,P.boss);B.banner={t:'👹 '+P.boss.name+' xuất hiện!',c:'#ff5a4a'};B.bannerT=now()+3500;shake(.8)}
 B.freezeT=Math.max(0,B.freezeT-dt);
 /* hero */
 for(const h of B.H)heroTick(h,dt);
 /* buff tốc đánh từ y sư */
 for(const h of B.H)h.haste=1;
 for(const a of B.H)if(a.def.arch.k==='healer'&&a.def.haste>1)for(const h of B.H)if(Math.abs(h.c-a.c)<=a.def.rad&&Math.abs(h.r-a.r)<=a.def.rad)h.haste=Math.max(h.haste,a.def.haste);
 /* đạn */
 for(const p of B.pr){p.x+=p.v*dt;p.life-=dt;p.tr.push({x:p.x,y:p.y});if(p.tr.length>6)p.tr.shift();
  const m=B.M.find(m=>!m.dead&&m.r===p.r&&Math.abs(m.x-p.x)<26);
  if(m){p.hit=1;if(p.rad){for(const q of B.M)if(!q.dead&&Math.abs(q.r-p.r)<=1&&Math.hypot(q.x-m.x,(q.r-p.r)*CH)<p.rad*CW)hurt(q,q===m?p.dmg:p.dmg*.6);fxBoom(m.x,m.y-30,p.rad*CW*.8,p.col)}else hurt(m,p.dmg,p.slow?{t:p.slowT,k:p.slow}:null)}
  if(p.x>W+40)p.hit=1}
 B.pr=B.pr.filter(p=>!p.hit&&p.life>0);
 /* quái */
 for(const m of B.M){if(m.dead){m.dead-=dt;continue}
  m.flash=Math.max(0,m.flash-dt);if(m.slow>0)m.slow-=dt;
  const k=B.freezeT>0?0:(m.slow>0?m.slowK:1);
  const front=m.x-26*m.sc;const col=Math.floor((front-BX)/CW);
  let tgt=null;if(col>=0&&col<COLS){const hh=B.H.find(h=>h.r===m.r&&h.c===col&&(h.def.arch.k!=='mine'||!h.armed));if(hh&&front<cellX(col)+CW-18)tgt=hh}
  /* địa lôi nổ */
  const mine=B.H.find(h=>h.def.arch.k==='mine'&&h.armed&&h.r===m.r&&Math.abs(h.x-m.x)<34);
  if(mine)explode(mine,mine.dmg,mine.def.rad,'#9a7aff');
  if(tgt&&m.jump){m.jump=false;m.x-=CW*.95;m.air=.4}
  else if(tgt){m.atk+=dt;const dm=m.dmg*dt*(k===0?0:1);hurtHero(tgt,dm);tgt.showT=now();m.showT=now();if(tgt.def.thorns&&k)hurt(m,tgt.def.thorns*dt)}
  else{m.atk=0;if(m.boss&&m.hp<m.max*.5)m.rage=1;m.x-=m.spd*(m.rage?1.4:1)*k*CW*dt}
  if(m.air){m.air-=dt}
  if(m.x<BX-6){if(B.guard[m.r]){B.guard[m.r]=false;B.guardUsed++;B.fx.push({k:'guard',r:m.r,x:BX-30,l:3,m:3});for(const q of B.M)if(q.r===m.r&&!q.dead&&q.x<BX+COLS*CW)hurt(q,99999);shake(.4)}else{lose()}}}
 B.M=B.M.filter(m=>m.dead!==undefined?(m.dead===0||m.dead>0):true);
 for(const g of B.fx.filter(f=>f.k==='guard')){g.x+=dt*520;for(const q of B.M)if(q.r===g.r&&!q.dead&&Math.abs(q.x-g.x)<40)hurt(q,99999)}
 for(const f of B.fx)f.l-=dt;B.fx=B.fx.filter(f=>f.l>0);
 for(const tx of B.tx){tx.l-=dt;tx.y-=26*dt}B.tx=B.tx.filter(x=>x.l>0);
 if(B.shk)B.shk=Math.max(0,B.shk-dt);
 /* thắng */
 if(B.evi>=P.ev.length&&B.bossDone&&!B.M.some(m=>!m.dead||m.dead>0)&&!B.over)win()}
function explode(h,dmg,rad,col){const cx0=h.x;
 for(const m of B.M)if(!m.dead&&Math.abs(m.r-h.r)<=Math.ceil(rad)&&Math.abs(m.x-cx0)<=(rad+.5)*CW)hurt(m,dmg);
 fxBoom(h.x,h.y-30,(rad+.6)*CW,col);shake(.35);removeHero(h)}
function heroTick(h,dt){const d=h.def,A=d.arch.k;h.t+=dt*h.haste;if(h.atk>0)h.atk-=dt;if(h.hit>0)h.hit-=dt;
 const ahead=B.M.some(m=>!m.dead&&m.x>h.x-10&&m.x<BX+COLS*CW+30&&(m.r===h.r));
 const fireAt=(r,dmg,col,extra)=>{B.pr.push(Object.assign({r,x:h.x+20,y:rowY(r)+CH-44,v:420,dmg,col,life:4,tr:[]},extra||{}))};
 if(A==='gold'){if(h.t>=d.every){h.t=0;drop(h.x+(Math.random()*30-15),h.y-30,h.amt,false);h.atk=.3}}
 else if(A==='archer'){if(ahead&&h.t>=d.rate){h.t=0;h.atk=.35;fireAt(h.r,h.dmg,'#ffe08a',{k:'arrow'})}}
 else if(A==='ice'){if(ahead&&h.t>=d.rate){h.t=0;h.atk=.35;fireAt(h.r,h.dmg,'#7fd3ff',{slow:d.slow,slowT:d.slowT,k:'ice'})}}
 else if(A==='fire'){if(ahead&&h.t>=d.rate){h.t=0;h.atk=.4;fireAt(h.r,h.dmg,'#ff7a2a',{rad:d.rad,k:'fire',v:330})}}
 else if(A==='multi'){const rows=d.lanes>1?[h.r-1,h.r,h.r+1].filter(r=>B.P.rows.includes(r)):[h.r];
  const any=B.M.some(m=>!m.dead&&rows.includes(m.r)&&m.x>h.x-10&&m.x<BX+COLS*CW+30);
  if(h.shots>0){h.sq-=dt;if(h.sq<=0){h.shots--;h.sq=.14;h.atk=.2;rows.forEach(r=>fireAt(r,h.dmg,'#c8ff7a',{k:'arrow'}))}}
  else if(any&&h.t>=d.rate){h.t=0;h.shots=d.shots;h.sq=0}}
 else if(A==='wall'){}
 else if(A==='bomb'){h.fuse-=dt;h.atk=.2;if(h.fuse<=0)explode(h,h.dmg,d.rad,'#ff5a4a')}
 else if(A==='mine'){if(!h.armed&&h.t>=d.arm){h.armed=true;h.t=0;fxText(h.x,h.y-50,'Sẵn sàng!','#c8b8ff')}}
 else if(A==='healer'){if(h.t>=d.pulse){h.t=0;h.atk=.4;for(const o of B.H)if(Math.abs(o.c-h.c)<=d.rad&&Math.abs(o.r-h.r)<=d.rad&&o.hp<o.max){o.hp=Math.min(o.max,o.hp+h.heal);o.showT=now();fxText(o.x,o.y-50,'+'+h.heal,'#7aff9a')}fxBoom(h.x,h.y-30,d.rad*CW*.7,'#7aff9a')}}
 else if(A==='bolt'){if(h.t>=d.every){const al=B.M.filter(m=>!m.dead&&m.x<BX+COLS*CW+10);if(al.length){h.t=0;h.atk=.4;al.sort((a,b)=>a.x-b.x);const pickN=Math.min(d.targets,al.length);
   for(let i=0;i<pickN;i++){const m=al[i===0?0:Math.floor(Math.random()*al.length)];hurt(m,h.dmg);B.fx.push({k:'bolt',x:m.x,y:m.y-20,l:.3,m:.3})}}}}}

/* ---- thua / thắng ---- */
function lose(){if(B.over)return;B.over='lose';overlay(false)}
function win(){if(B.over)return;B.over='win';
 const n=B.n,s=S();let stars=B.guardUsed===0?(B.lost<=3?3:2):1;
 let coins=20+n*6+stars*10,first=n>s.best;
 if(!first)coins=Math.round(coins*.5);
 if(!test()){s.coins+=coins;if(first)s.best=Math.max(s.best,n);s.stars[n]=Math.max(s.stars[n]||0,stars);save()}else coins=0;
 overlay(true,coins,stars,first)}
function overlay(ok,coins,stars,first){setTimeout(()=>{
 const n=B.n,o=el('div','ov'),d=el('div','dlg');d.style.cssText+=';width:560px;text-align:center';
 d.innerHTML=ok?'<div style="font-size:34px;font-weight:800;color:#ffd54a">🏆 Chiến thắng!</div><div style="font-size:30px;margin:8px 0">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div><div>'+(test()?'Chế độ test: không nhận xu':'Thưởng: 🪙 '+coins+(first?'':' (đánh lại)'))+'</div>':'<div style="font-size:34px;font-weight:800;color:#ff8a8a">💀 Quái vật đã tràn vào!</div><div style="margin:8px 0">Thử đổi đội hình hoặc nâng cấp anh hùng nhé.</div>';
 const r=el('div','row');r.style.cssText='justify-content:center;margin-top:14px;flex-wrap:wrap';
 const mk=(t,c,f)=>{const b=el('button','b '+c,t);b.onclick=()=>{o.remove();f()};r.append(b)};
 mk('Chọn màn','k',()=>{const w=B;stopLoop();levelMap()});
 if(ok){if(n<50)mk('Màn tiếp ▶','g',()=>{stopLoop();const nx=n+1;if(lvOpen(nx))pre(nx);else levelMap()});
  else mk('Kết thúc 🎉','g',()=>{stopLoop();story(4,'outro',mainMenu)})}
 else mk('Chơi lại','g',()=>{const dk=B.deck;stopLoop();startBattle(n,dk)});
 d.append(r);o.append(d);ui.append(o);
 if(ok&&n%10===0&&n<50&&!test()&&!S().story['o'+(n/10-1)]){S().story['o'+(n/10-1)]=1;save();const ci=n/10-1;o.remove();story(ci,'outro',()=>{ui.append(o)})}},900)}
function pauseMenu(){if(!B||B.over)return;B.paused=true;const o=el('div','ov'),d=el('div','dlg');d.style.width='420px';d.style.textAlign='center';d.innerHTML='<div style="font-size:28px;font-weight:800;margin-bottom:10px">Tạm dừng</div>';
 const r=el('div');r.style.cssText='display:flex;flex-direction:column;gap:10px';
 const mk=(t,c,f)=>{const b=el('button','b '+c,t);b.onclick=()=>{o.remove();f()};r.append(b)};
 mk('▶ Tiếp tục','g',()=>{B.paused=false});mk('↻ Chơi lại màn này','',()=>{const dk=B.deck,n=B.n;stopLoop();startBattle(n,dk)});mk('Thoát ra chọn màn','k',()=>{stopLoop();levelMap()});
 d.append(r);o.append(d);ui.append(o)}

/* ===================== VẼ TRẬN ===================== */
function bgCache(){if(B.bg)return B.bg;const C=CHAP[B.P.ch],c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,C.sky[0]);gr.addColorStop(1,C.sky[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
 const r=rng(B.P.ch*77+5);g.fillStyle='#ffffff55';for(let i=0;i<7;i++){const x=r()*W,y=20+r()*90;g.beginPath();g.ellipse(x,y,50+r()*40,14+r()*8,0,0,7);g.fill()}
 g.fillStyle='#0003';for(let i=0;i<6;i++){const x=i*190+r()*40,h2=60+r()*70;g.beginPath();g.moveTo(x-110,BY);g.lineTo(x,BY-h2);g.lineTo(x+110,BY);g.fill()}
 g.fillStyle=C.ln[0];g.fillRect(0,BY-4,W,H-BY+4);
 for(let ro=0;ro<5;ro++)for(let co=0;co<COLS;co++){const on=B.P.rows.includes(ro);g.fillStyle=on?C.ln[(ro+co)%2]:'#00000055';g.fillRect(BX+co*CW,BY+ro*CH,CW,CH);if(on){g.fillStyle='#0001';g.fillRect(BX+co*CW,BY+ro*CH+CH-4,CW,4)}}
 g.fillStyle='#00000040';g.fillRect(0,BY,BX,CH*5);g.fillStyle='#8a6a40';g.fillRect(BX-8,BY,8,CH*5);
 g.fillStyle='#0002';g.fillRect(BX+COLS*CW,BY,W-BX-COLS*CW,CH*5);
 return B.bg=c}
function bar(g,x,y,w,v,col,a){g.globalAlpha=a;g.fillStyle='#000c';g.fillRect(x-1,y-1,w+2,7);g.fillStyle=col;g.fillRect(x,y,w*clamp(v,0,1),5);g.globalAlpha=1}
/* thanh máu + thanh sát thương trên đầu: hiện khi chạm / bị đánh / đang đánh rồi mờ dần */
function bars(g,e,x,y,hp,max,dmg,dmax,t){const a0=(t*1000-0)||0;const age=now()-(e.showT||0);if(age>2600||!e.showT)return;const a=age<1800?1:1-(age-1800)/800;
 const w=48;bar(g,x-w/2,y,w,hp/max,hp/max>.5?'#4cd964':hp/max>.25?'#ffcc00':'#ff3b30',a);
 if(dmg>0){bar(g,x-w/2,y+8,w,dmg/dmax,'#ff9a2a',a)}
 g.globalAlpha=a;g.fillStyle='#fff';g.font='bold 10px system-ui';g.textAlign='center';g.fillText(Math.max(0,Math.ceil(hp))+(dmg>0?'  ⚔'+Math.round(dmg):''),x,y-3);g.globalAlpha=1;g.textAlign='left'}
function draw(t){const g=cx;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
 if(B.shk){g.translate((Math.random()-.5)*8*B.shk,(Math.random()-.5)*8*B.shk)}
 g.drawImage(bgCache(),0,0);
 /* ô được chọn */
 if(B.sel>=0||B.shovel){g.fillStyle='#ffffff22';B.P.rows.forEach(r=>{for(let c=0;c<COLS;c++){if(!B.H.some(h=>h.r===r&&h.c===c)||B.shovel)g.fillRect(cellX(c)+2,rowY(r)+2,CW-4,CH-4)}})}
 /* lính canh cuối hàng */
 for(const r of B.P.rows)if(B.guard[r]){g.fillStyle='#d8b060';g.fillRect(BX-40,rowY(r)+CH-34,34,26);g.fillStyle='#8a5a20';g.fillRect(BX-36,rowY(r)+CH-40,26,8);g.fillStyle='#fff';g.font='bold 14px system-ui';g.fillText('🛡',BX-38,rowY(r)+CH-14)}
 for(const f of B.fx)if(f.k==='guard'){g.fillStyle='#ffd54a';g.fillRect(f.x-20,rowY(f.r)+CH-56,40,40);g.fillStyle='#fff8';g.fillRect(f.x-60,rowY(f.r)+CH-50,40,28)}
 /* thực thể theo hàng */
 const ents=[];for(const h of B.H)ents.push({y:h.y+h.c*.01,h});for(const m of B.M)ents.push({y:m.y+.5,m});ents.sort((a,b)=>a.y-b.y);
 for(const e of ents){if(e.h)drawHero(g,e.h,t);else drawMonster(g,e.m,t)}
 /* đạn */
 for(const p of B.pr){g.fillStyle=p.col;
  if(p.k==='arrow'){g.fillRect(p.x-16,p.y-1,22,3);g.fillStyle='#fff';g.fillRect(p.x+4,p.y-3,6,7)}
  else{for(let i=0;i<p.tr.length;i++){g.globalAlpha=i/p.tr.length*.4;g.beginPath();g.arc(p.tr[i].x,p.tr[i].y,6,0,7);g.fill()}g.globalAlpha=1;g.beginPath();g.arc(p.x,p.y,p.k==='fire'?10:8,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(p.x,p.y,3.5,0,7);g.fill()}}
 /* hiệu ứng */
 for(const f of B.fx){if(f.k==='boom'){const k=1-f.l/f.m;g.globalAlpha=1-k;g.fillStyle=f.c;g.beginPath();g.arc(f.x,f.y,f.r*(.3+k*.7),0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=3;g.stroke();g.globalAlpha=1}
  else if(f.k==='bolt'){g.strokeStyle='#e8e0ff';g.lineWidth=4;g.globalAlpha=f.l/f.m;g.beginPath();let y=0,x=f.x+Math.random()*10-5;g.moveTo(x,0);while(y<f.y){y+=26;x=f.x+(Math.random()-.5)*26;g.lineTo(x,y)}g.stroke();g.globalAlpha=1}}
 /* vàng rơi */
 for(const d of B.dr){const b=Math.sin(t*5+d.x)*2,al=d.life<2?d.life/2:1;g.globalAlpha=al;g.fillStyle='#ffd54a';g.beginPath();g.arc(d.x,d.y+b,16,0,7);g.fill();g.strokeStyle='#b8860b';g.lineWidth=3;g.stroke();g.fillStyle='#fff7c0';g.font='bold 14px system-ui';g.textAlign='center';g.fillText(d.amt,d.x,d.y+b+5);g.textAlign='left';g.globalAlpha=1}
 /* thanh máu / dame */
 for(const h of B.H)bars(g,h,h.x,h.y-88,h.hp,h.max,h.dmg||h.amt||h.heal,Math.max(h.dmg||0,h.amt||0,h.heal||0,1)*1.0,t);
 for(const m of B.M)if(!m.dead)bars(g,m,m.x,m.y-84*m.sc-6,m.hp,m.max,m.dmg,m.dmg*1.2,t);
 for(const x of B.tx){g.globalAlpha=Math.min(1,x.l*2);g.fillStyle=x.c;g.font='bold 15px system-ui';g.textAlign='center';g.strokeStyle='#000';g.lineWidth=3;g.strokeText(x.t,x.x,x.y);g.fillText(x.t,x.x,x.y);g.textAlign='left';g.globalAlpha=1}
 /* tiến độ đợt quái */
 const P=B.P,pw=300,px=W/2-pw/2+40,py=H-18,prog=clamp(B.t/(P.end+(P.boss?10:0)),0,1);
 g.fillStyle='#000a';g.fillRect(px-2,py-2,pw+4,12);g.fillStyle='#7ad8ff';g.fillRect(px,py,pw*prog,8);
 for(let w=1;w<P.waves;w++){const fx=px+pw*(P.ev.find(e=>e.wave===w)?.t||0)/(P.end);g.fillStyle=w===P.waves-1?'#ff5a4a':'#fff';g.fillRect(fx,py-5,2,18)}
 g.fillStyle='#fff';g.font='bold 12px system-ui';g.fillText('Màn '+B.n,px-70,py+9);
 if(B.banner&&now()<B.bannerT){const a=Math.min(1,(B.bannerT-now())/400);g.globalAlpha=a;g.fillStyle='#000a';g.fillRect(0,H/2-34,W,56);g.fillStyle=B.banner.c;g.font='bold 28px system-ui';g.textAlign='center';g.fillText(B.banner.t,W/2,H/2+4);g.textAlign='left';g.globalAlpha=1}}
function drawHero(g,h,t){const d=h.def,k=d.arch.k;let sc=1;const pa=(now()-h.pop)/250;if(pa<1)sc=.6+.4*pa+Math.sin(pa*3.14)*.15;
 if(h.hit>0){g.save();g.globalAlpha=.7}
 g.save();g.translate(h.x,h.y);g.scale(sc,sc);
 if(k==='mine'&&h.armed===false){g.globalAlpha=.6;heroFrames(d,0,0,1.1,0,t,g)}
 else if(k==='bomb'){const f=1+Math.sin(t*20)*.06*(1-h.fuse);heroFrames(d,0,0,1.55*f,0,t,g)}
 else heroFrames(d,0,0,1.55,h.atk>0?h.atk:0,t,g);
 g.restore();if(h.hit>0)g.restore();
 if(k==='bomb'){g.fillStyle='#ff5a4a';g.beginPath();g.arc(h.x,h.y-70,6+Math.sin(t*30)*2,0,7);g.fill()}}
function drawMonster(g,m,t){if(m.dead){g.save();g.globalAlpha=Math.max(0,m.dead/.5);g.translate(m.x,m.y);g.scale(1,Math.max(.2,m.dead/.5));g.translate(-m.x,-m.y)}
 const atk=m.atk>0;let ok;const air=m.air?-Math.sin((1-m.air/.4)*3.14)*40:0;
 const frozen=B.freezeT>0||(m.slow>0&&m.slowK<1);
 if(m.boss)ok=drawBoss(g,m.img,m.x,m.y+air,m.sc,t+m.x*.001,atk);else ok=drawMon(g,m.id,m.x,m.y+air,m.sc,t+m.ph,atk,m.flash>0?{c:'#fff',a:.7}:frozen?{c:'#7fd3ff',a:.45}:null);
 if(!ok){g.fillStyle='#a33';g.fillRect(m.x-14,m.y-40,28,40)}
 if(m.dead)g.restore()}

/* ===================== MỞ / THOÁT ===================== */
function ensureReady(){return !!(window.__gx&&window.__gx.img&&window.__gx.dollL&&window.__gx.MAN)}
async function open(back){
 if(!ensureReady()){alert('Game chưa tải xong, thử lại sau vài giây.');return}
 mount();onExit=back||null;root.hidden=false;layout();S();
 try{const r=document.documentElement;if(r.requestFullscreen&&!document.fullscreenElement)await r.requestFullscreen().catch(()=>{});if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape').catch(()=>{})}catch(e){}
 setTimeout(layout,300);
 try{monList()}catch(e){}
 if(!S().story.name){S().story.name=1;save();bgScreen();askName(mainMenu)}else mainMenu()}
function exitHv(){stopLoop();try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}
 if(root)root.hidden=true;const f=onExit;onExit=null;save();f&&f()}
window.HV={open,exit:exitHv,HEROES,levelPlan,state:()=>B,S,test:()=>test()};
})();

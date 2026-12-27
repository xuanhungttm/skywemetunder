/* Trang "Bạn có nhớ ngày mình gặp nhau không?". Mọi dữ liệu nằm sau dấu # của link, không gửi lên máy chủ. */
import{MONTHS,longDate,clock,toUTC,bodies,skyNote,trName}from'./common.js';
import{setLang,localize,TOWNS}from'./i18n.js';
const lang=document.documentElement.lang,vi=lang=='vi',STORE='https://apps.apple.com/app/id6852128835',MIN=1950,SITE='xuanhungttm.github.io/skywemetunder';
setLang(lang);localize();
const VI={
"Do you remember the day we met?":"Bạn có nhớ ngày mình gặp nhau không?",
"Does your person remember the day you two met?":"Người ấy có nhớ ngày hai bạn gặp nhau không?",
"Lock the sky from that night inside a link and send it to them. Only the right day opens it.":"Khóa bầu trời đêm đó vào một đường link rồi gửi cho người ấy. Chọn đúng ngày mới mở được.",
"Make a link":"Tạo link","Free, with nothing to install.":"Miễn phí, không cần cài gì.","Back":"Quay lại",
"The night you two met":"Đêm hai bạn gặp nhau","Your name":"Tên bạn","Their name":"Tên người ấy","The day you met":"Ngày gặp nhau","Day":"Ngày","Month":"Tháng","Year":"Năm",
"About what time":"Khoảng mấy giờ","The nearest town or city":"Thành phố gần đó nhất","Start typing":"Gõ vài chữ rồi chọn","A line for them to find (optional)":"Lời nhắn khi mở được (không bắt buộc)",
"Lock it":"Khóa lại","Your names, the place and the message travel inside the link. This page stores nothing.":"Tên, địa điểm và lời nhắn nằm ngay trong link. Trang này không lưu lại gì.",
"Add your own name.":"Bạn điền tên mình nhé.","Add their name.":"Bạn điền tên người ấy nhé.","Choose the day, month and year.":"Bạn chọn đủ ngày, tháng, năm nhé.","That day is not on the calendar.":"Ngày này không có trên lịch.","That day has not come yet.":"Ngày này chưa tới.","Pick a town from the list. The nearest large one is fine.":"Bạn chọn một nơi trong danh sách nhé. Lấy thành phố lớn gần nhất cũng được.",
"It is locked":"Đã khóa","Send this to {b}. If they pick the wrong day, the sky stays shut. After three misses they get a hint.":"Gửi link này cho {b}. Chọn sai ngày thì chưa xem được. Sai ba lần sẽ có gợi ý.",
"The link":"Đường link","Send the link":"Gửi link","Copy the link":"Chép link","Copied":"Đã chép","Try it yourself":"Mở thử","Change something":"Sửa lại",
"{b}, do you remember the day we met? {a} locked the sky from that night in here:":"{b} ơi, có nhớ ngày mình gặp nhau không? {a} khóa bầu trời đêm đó trong này:",
"{b}, do you remember the day we met?":"{b} có nhớ ngày mình gặp nhau không?","{a} locked the sky from that night in here. Pick the right day to open it.":"{a} đã khóa bầu trời đêm đó trong này. Chọn đúng ngày để mở.",
"Open the sky":"Mở bầu trời","Not that day. {a} is going to hear about this.":"Không phải ngày này. {a} mà biết thì…","Still not it. One more miss and you get a hint.":"Vẫn chưa đúng. Sai lần nữa là có gợi ý.",
"Not that day.":"Không phải ngày này.","A hint: it was in {y}.":"Gợi ý: năm {y}.","A hint: it was in {m} {y}.":"Gợi ý: {m} năm {y}.",
"{b} remembered on the first try":"{b} nhớ ngay lần đầu","{b} got there in {n} tries":"{b} đoán {n} lần mới ra","The sky over {c}, {t}":"Bầu trời {c}, {t}",
"Save or share the picture":"Lưu hoặc chia sẻ ảnh","If the button does nothing, press and hold the picture.":"Nếu bấm nút không được, hãy nhấn giữ vào ảnh để lưu.","Make a link of your own":"Tạo link của bạn",
"Does yours remember?":"Người ấy của bạn có nhớ không?","The Sky We Met Under":"Bầu trời ngày ta gặp nhau","on the App Store":"trên App Store",
"A mystery for two people and one iPhone. Six locks, and the last one opens on your day. The first two are free.":"Trò giải mật thư cho hai người và một chiếc iPhone. Hộp có sáu ổ khóa, ổ cuối mở bằng ngày của hai bạn. Hai ổ đầu miễn phí.","See it on the App Store":"Xem trên App Store",
"This link is incomplete. Ask for it again, or make one of your own.":"Link này bị thiếu. Bạn xin lại link, hoặc tự tạo một link nhé.",
"This browser cannot lock the link. Open the page in Safari or Chrome.":"Trình duyệt này không khóa được link. Bạn mở trang bằng Safari hoặc Chrome nhé."};
const t=(s,v)=>(vi?VI[s]??s:s).replace(/\{(\w+)\}/g,(m,k)=>v?.[k]??m);
const $=i=>document.getElementById(i),main=$('m'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get:k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- khóa: ngày gặp là chìa ---------- */
const enc=new TextEncoder,dec=new TextDecoder,b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const key=async(date,salt)=>crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},await crypto.subtle.importKey('raw',enc.encode(date),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:128},false,['encrypt','decrypt']);
/* gói: [1 byte dài đầu][đầu: tên, tên, năm, tháng (để gợi ý), độ dài phần mã hóa (biết link bị cắt)][12 byte muối][phần mã hóa: ngày, giờ, nơi, lời nhắn] */
async function lockUp(d){const x=enc.encode(JSON.stringify([d.d,d.t,...d.p,d.l])),h=enc.encode(JSON.stringify([d.a,d.b,+d.d.slice(0,4),+d.d.slice(5,7),x.length+16])),salt=crypto.getRandomValues(new Uint8Array(12));
 const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:salt},await key(d.d,salt),x));return b64(new Uint8Array([h.length,...h,...salt,...c]))}
function parse(s){try{const u=un64(s),n=u[0],h=JSON.parse(dec.decode(u.slice(1,n+1)));if(!Array.isArray(h)||h.length!=5||u.length!=n+13+h[4])return null;return{a:String(h[0]).slice(0,24),b:String(h[1]).slice(0,24),y:+h[2],m:+h[3],salt:u.slice(n+1,n+13),c:u.slice(n+13)}}catch{return null}}
async function tryOpen(L,date){try{const[d,tm,c,lat,lon,tz,l]=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:L.salt},await key(date,L.salt),L.c)));return{a:L.a,b:L.b,d,t:tm,c,lat,lon,tz,l}}catch{return null}}

/* ---------- trời sao ---------- */
const R=Math.PI/180,cv=$('sky'),cx=cv.getContext('2d'),SKY=await fetch('sky.json').then(r=>r.json());
const vec=(ra,d)=>[Math.cos(d*R)*Math.cos(ra*R),Math.cos(d*R)*Math.sin(ra*R),Math.sin(d*R)];
const tint=k=>k<.1?'#cfdcff':k<.7?'#fff':k<1.2?'#ffe9cf':'#ffd0a8';
const ST=SKY.stars.map(([a,b,m,k])=>[...vec(a,b),m,tint(k)]),MW=SKY.mw.map(([a,b,l])=>[...vec(a,b),l]),LN=Object.values(SKY.lines).flat().map(l=>l.map(p=>vec(...p)));
const glow=document.createElement('canvas');glow.width=glow.height=64;{const g=glow.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fffc');r.addColorStop(.12,'#dfe6ff66');r.addColorStop(1,'#dfe6ff00');g.fillStyle=r;g.fillRect(0,0,64,64)}
const angle=(u,lon)=>Astronomy.SiderealTime(u)*15+lon;
function rot(th,lat){const c=Math.cos(th*R),s=Math.sin(th*R),C=Math.cos(lat*R),S=Math.sin(lat*R);return[-s,c,0,C*c,C*s,S,S*c,S*s,-C]}
/* nhìn thẳng lên đỉnh đầu; k = cỡ sao */
function paint(g,M,X,Y,RR,{k=1,line=.35,step=1,lo=0}={}){
 const P=v=>{const y=M[3]*v[0]+M[4]*v[1]+M[5]*v[2];if(y<lo)return null;const q=RR/(1+y);return[X-(M[0]*v[0]+M[1]*v[1])*q,Y+(M[6]*v[0]+M[7]*v[1]+M[8]*v[2])*q]};
 g.fillStyle='#8fa3dc';for(let i=0;i<MW.length;i+=step){const v=MW[i],p=P(v);if(p){g.globalAlpha=.10+.05*v[3];const s=(1+.35*v[3])*k;g.fillRect(p[0],p[1],s,s)}}
 g.globalAlpha=line;g.strokeStyle='#7f93c9';g.lineWidth=.8*k;g.beginPath();for(const l of LN){let q=null;for(const v of l){const p=P(v);if(p&&q){g.moveTo(...q);g.lineTo(...p)}q=p}}g.stroke();
 for(const v of ST){const m=v[3];if(m>5.4)continue;const p=P(v);if(!p)continue;g.globalAlpha=Math.min(1,1.15-.13*m);const s=Math.max(.5,2.5-.42*m)*k;g.fillStyle=v[4];g.beginPath();g.arc(p[0],p[1],s,0,7);g.fill();if(m<2.2){const z=(17-4*m)*Math.min(k,1.45);g.drawImage(glow,p[0]-z,p[1]-z,2*z,2*z)}}g.globalAlpha=1;return P}
function planets(g,D,X,Y,RR,k,names){const B=bodies(D.u,D.lat,D.lon),pj=v=>{const q=RR/(1+v[1]);return[X-v[0]*q,Y+v[2]*q]},sun=B.find(b=>b.name=='Sun').v,box=[];
 for(const b of B){if(b.alt<2||b.name=='Sun'||b.name=='Mercury')continue;const[x,y]=pj(b.v);let r=3.2*k;
  if(b.name=='Moon'){r=11*k;const dot=sun[0]*b.v[0]+sun[1]*b.v[1]+sun[2]*b.v[2],e=b.v.map((q,i)=>q+(sun[i]-q*dot)*.02),n=Math.hypot(...e),p=pj(e.map(q=>q/n));
   g.save();g.translate(x,y);g.drawImage(glow,-r*4,-r*4,r*8,r*8);g.rotate(Math.atan2(p[1]-y,p[0]-x));g.fillStyle='#2a3765';g.beginPath();g.arc(0,0,r,0,7);g.fill();
   const w=(1-2*b.frac)*r;g.fillStyle='#ffe3cf';g.beginPath();g.arc(0,0,r,-Math.PI/2,Math.PI/2);g.ellipse(0,0,Math.abs(w),r,0,Math.PI/2,-Math.PI/2,w>0);g.fill();g.restore()}
  else{g.fillStyle='#ff8f6b';g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  if(names){g.fillStyle='#ffb59a';g.font=`600 ${13*k}px ${serif}`;const n=trName(b.name),w=g.measureText(n).width,left=Math.hypot(x+r+w+8*k-X,y-Y)>RR;g.textAlign=left?'right':'left';const x0=left?x-r-5*k-w:x+r+5*k,h=14*k,hit=q=>box.some(b=>b[0]<x0+w&&b[1]>x0&&Math.abs(b[2]-q)<h),yy=[0,1,-1,1.6,-1.6].map(i=>y+4*k+i*h).find(q=>!hit(q))??y;box.push([x0,x0+w,yy]);g.textAlign='left';g.fillText(n,x0,yy)}}}
const serif=vi?'ui-serif,"New York",Ysabeau,serif':'Ysabeau,serif',head=vi?serif:'Federo,Ysabeau,serif';
/* nền: đêm nay, ở nơi gần múi giờ của máy */
let W,H,view={th:angle(new Date,-new Date().getTimezoneOffset()/4),lat:vi?16:40,dim:.55,D:null};
function frame(step=1){cx.fillStyle='#0a1024';cx.fillRect(0,0,W,H);const X=W/2,Y=H/2,RR=Math.hypot(W,H)*.53;paint(cx,rot(view.th,view.lat),X,Y,RR,{step,line:.28});if(view.D)planets(cx,view.D,X,Y,RR,1.25,false);if(view.dim){cx.fillStyle=`rgba(10,16,36,${view.dim})`;cx.fillRect(0,0,W,H)}}
function size(){const d=Math.min(2,devicePixelRatio||1);if(W==innerWidth&&innerHeight<=H)return;W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);cv.style.height=H+'px';frame()}
addEventListener('resize',size);
/* quay ngược từ đêm nay về đêm ấy */
function turnBack(D){view.D=null;const to=angle(D.u,D.lon),a=view.th,la=view.lat,y0=new Date().getFullYear(),y1=+D.d.slice(0,4),gap=((to-a)%360-360)%360,total=gap-720,dim=view.dim;
 const end=()=>{view={th:to,lat:D.lat,dim:.12,D};frame()};if(calm||document.hidden){end();return Promise.resolve()}
 const el=document.createElement('div');el.id='yr';el.setAttribute('aria-hidden','true');document.body.append(el);
 return new Promise(ok=>{const T=5200,s=performance.now();let done=0;const fin=()=>{if(done)return;done=1;end();el.remove();ok()};setTimeout(fin,T+2500);
  const go=now=>{if(done)return;const p=Math.min(1,(now-s)/T),e=p<.5?4*p**3:1-(2-2*p)**3/2;view.th=a+total*e;view.lat=la+(D.lat-la)*e;view.dim=dim+(.12-dim)*e;frame(p<1?3:1);el.textContent=Math.round(y0+(y1-y0)*e);el.style.opacity=Math.min(1,p*6,(1-p)*8);p<1?requestAnimationFrame(go):fin()};requestAnimationFrame(go)})}

/* ---------- ảnh để đăng, 1080 x 1920 ---------- */
function lines(g,s,w){const o=[];let l='';for(const x of s.split(' ')){const n=l?l+' '+x:x;if(l&&g.measureText(n).width>w){o.push(l);l=x}else l=n}return[...o,l]}
async function card(D,n){{const s=D.a+D.b+D.c+'Mặt Trăng sao ữ';await Promise.all(['400 40px Federo','400 40px Ysabeau','600 40px Ysabeau'].map(f=>document.fonts.load(f,s).catch(()=>{})))}const c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d'),X=540;g.fillStyle='#0a1024';g.fillRect(0,0,1080,1920);
 const text=(s,y,sz,f,col,lh=1.2,max=920)=>{g.textAlign='center';g.fillStyle=col;do{g.font=`${sz}px ${f}`;if(Math.max(...s.split(' ').map(w=>g.measureText(w).width))<=max)break;sz-=4}while(sz>30);for(const l of lines(g,s,max)){g.fillText(l,X,y);y+=sz*lh}return y};
 const title=n==1?t('{b} remembered on the first try',D):t('{b} got there in {n} tries',{...D,n});g.font=`74px ${head}`;const k=lines(g,title,920).length;text(title,k>1?196:240,74,head,'#fff');
 const Y=830,RR=450;g.save();g.beginPath();g.arc(X,Y,RR,0,7);g.clip();g.fillStyle='#0d1530';g.fillRect(0,0,1080,1920);paint(g,rot(angle(D.u,D.lon),D.lat),X,Y,RR,{k:2,line:.45});planets(g,D,X,Y,RR,2.1,true);g.restore();
 g.strokeStyle='#eef1fa';g.lineWidth=2.5;g.beginPath();g.arc(X,Y,RR,0,7);g.stroke();
 let y=text(`${D.a} & ${D.b}`,1375,78,head,'#fff',1.1);y=text(longDate(D.d),y+2,46,serif,'#eef1fa',1.3);y=text(t('The sky over {c}, {t}',{c:D.c,t:clock(D.t)}),y+2,40,serif,'#b4c0e6',1.35);if(y<1620)text(skyNote(D.u,D.lat,D.lon),y,36,serif,'#b4c0e6',1.3,860);
 text(t('Does yours remember?'),1748,54,head,'#f4a582');text(SITE,1808,36,serif,'#fff');text(`${t('The Sky We Met Under')} · ${t('on the App Store')}`,1860,32,serif,'#b4c0e6');
 return new Promise(r=>c.toBlob(r,'image/jpeg',.92))}

/* ---------- các màn ---------- */
const other=vi?'./':'vi.html',top=(l='',id='bk')=>`<div class="top">${l?`<button class="t" id="${id}">${l}</button>`:'<span></span>'}<a class="t" style="display:grid;place-items:center" href="${other}${location.hash}" lang="${vi?'en':'vi'}">${vi?'English':'Tiếng Việt'}</a></div>`;
const daySel=(p,y0)=>{const Y=new Date().getFullYear(),op=(v,s)=>`<option value="${v}">${s}</option>`,em=s=>`<option value="">${t(s)}</option>`;return`<div class="day"><select id="${p}d" aria-label="${t('Day')}">${em('Day')}${Array.from({length:31},(_,i)=>op(i+1,i+1)).join('')}</select><select id="${p}m" aria-label="${t('Month')}">${em('Month')}${MONTHS.map((m,i)=>op(i+1,m)).join('')}</select><select id="${p}y" aria-label="${t('Year')}">${em('Year')}${Array.from({length:Y-MIN+1},(_,i)=>op(Y-i,Y-i)).join('')}</select></div>`};
/* trả về [ngày, lỗi] */
function readDay(p){const[d,m,y]=['d','m','y'].map(x=>+$(p+x).value);if(!d||!m||!y)return[null,t('Choose the day, month and year.')];const x=new Date(y,m-1,d);if(x.getDate()!=d)return[null,t('That day is not on the calendar.')];if(x>new Date)return[null,t('That day has not come yet.')];return[[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-')]}
const show=h=>{main.innerHTML=h;scrollTo(0,0)};
const copy=async s=>{try{await navigator.clipboard.writeText(s);return true}catch{const i=$('url');if(!i)return false;i.focus();i.select();return document.execCommand('copy')}};

function home(bad){view.dim=.15;frame();show(`${top()}<div class="grow"></div><h1>${t('Does your person remember the day you two met?')}</h1><p class="lead">${bad?t('This link is incomplete. Ask for it again, or make one of your own.'):t('Lock the sky from that night inside a link and send it to them. Only the right day opens it.')}</p><div class="grow"></div><button class="b" id="mk">${t('Make a link')}</button><p class="dim" style="text-align:center;margin-top:12px">${t('Free, with nothing to install.')}</p>`);$('mk').onclick=()=>form()}

let CT,F={};const flat=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
const cities=async()=>{if(CT)return CT;const j=await fetch('cities.json').then(r=>r.json());CT=j.map(c=>c[1]=='Vietnam'&&vi?[TOWNS[c[0]]||c[0],'Việt Nam',...c.slice(2)]:c);if(vi)CT.sort((a,b)=>(b[1]=='Việt Nam')-(a[1]=='Việt Nam'));CT.f=CT.map(c=>flat(c[0]+', '+c[1]).replace(/[()]/g,''));return CT};
function form(){view.dim=.8;frame();cities();
 show(`${top(t('Back'))}<h2>${t('The night you two met')}</h2><div class="two"><div><label for="fa">${t('Your name')}</label><input id="fa" maxlength="24" autocomplete="off"></div><div><label for="fb">${t('Their name')}</label><input id="fb" maxlength="24" autocomplete="off"></div></div>
<fieldset><legend class="lb">${t('The day you met')}</legend>${daySel('f')}</fieldset>
<label for="fc">${t('The nearest town or city')}</label><input id="fc" autocomplete="off" autocorrect="off" placeholder="${t('Start typing')}"><ul id="ls" hidden></ul>
<label for="ft">${t('About what time')}</label><select id="ft">${Array.from({length:24},(_,h)=>{const v=String(h).padStart(2,'0')+':00';return`<option value="${v}">${clock(v)}</option>`}).join('')}</select>
<label for="fl">${t('A line for them to find (optional)')}</label><textarea id="fl" maxlength="200" rows="2"></textarea><p class="er" id="er" role="alert"></p><button class="b" id="go">${t('Lock it')}</button><p class="dim" style="margin-top:14px">${t('Your names, the place and the message travel inside the link. This page stores nothing.')}</p>`);
 $('fa').value=F.a||'';$('fb').value=F.b||'';$('ft').value=F.t||'21:00';$('fl').value=F.l||'';if(F.d){const[y,m,d]=F.d.split('-').map(Number);$('fd').value=d;$('fm').value=m;$('fy').value=y}
 let place=F.p||null;const nm=c=>c[0]+', '+c[1];if(place)$('fc').value=place[0]+(F.pc?', '+F.pc:'');
 $('fc').oninput=async()=>{place=null;const C=await cities(),q=flat($('fc').value.trim()),z=q.replace(/ /g,''),h=[],ls=$('ls');if(!ls)return;if(z.length>1)for(const hit of[s=>s.startsWith(q),s=>s.replace(/ /g,'').startsWith(z),s=>s.includes(' '+q),s=>z.length>4&&s.replace(/ /g,'').includes(z)])for(let i=0;i<C.f.length&&h.length<5;i++)if(!h.includes(i)&&hit(C.f[i]))h.push(i);
  ls.innerHTML='';ls.hidden=!h.length;for(const i of h){const l=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=nm(C[i]);b.onclick=()=>{const c=C[i];place=[c[0].replace(/ \(.*\)/,''),c[2],c[3],c[4]];F.pc=c[1];$('fc').value=b.textContent;ls.hidden=true};l.append(b);ls.append(l)}};
 $('bk').onclick=()=>home();
 $('go').onclick=async()=>{const er=(i,m)=>{$('er').textContent=m;$(i).focus()},a=$('fa').value.trim(),b=$('fb').value.trim();if(!a)return er('fa',t('Add your own name.'));if(!b)return er('fb',t('Add their name.'));const[d,x]=readDay('f');if(!d)return er('fd',x);if(!place)return er('fc',t('Pick a town from the list. The nearest large one is fine.'));
  F={...F,a,b,d,t:$('ft').value,p:place,l:$('fl').value.trim()};if(!globalThis.crypto?.subtle)return er('go',t('This browser cannot lock the link. Open the page in Safari or Chrome.'));$('go').disabled=true;ready(await lockUp(F))}}

function ready(code){view.dim=.5;frame();const url=location.origin+location.pathname+'#'+code,msg=t('{b}, do you remember the day we met? {a} locked the sky from that night in here:',F);
 show(`${top()}<div class="grow"></div><h1>${t('It is locked')}</h1><p class="lead">${esc(t('Send this to {b}. If they pick the wrong day, the sky stays shut. After three misses they get a hint.',F))}</p><div class="grow"></div><label for="url">${t('The link')}</label><input class="url" id="url" readonly><button class="b" id="sd">${t('Send the link')}</button><button class="b q" id="cp">${t('Copy the link')}</button><div class="two"><button class="b q" id="tr">${t('Try it yourself')}</button><button class="b q" id="ed">${t('Change something')}</button></div>`);
 $('url').value=url;$('url').onfocus=e=>e.target.select();if(!navigator.share)$('sd').remove(),$('cp').classList.remove('q');else $('sd').onclick=()=>navigator.share({text:msg,url}).catch(()=>{});
 $('cp').onclick=async()=>{if(await copy(msg+' '+url)){$('cp').textContent=t('Copied');setTimeout(()=>{if($('cp'))$('cp').textContent=t('Copy the link')},1800)}};$('tr').onclick=()=>{location.hash=code};$('ed').onclick=()=>form()}

function locked(L,code){const id='nho-'+code.slice(-24),s=store.get(id)||{n:0};view.D=null;view.dim=.5;frame();if(s.d){tryOpen(L,s.d).then(D=>D?opened(D,s.n,true):home(true));return}
 show(`${top()}<div class="grow"></div><h1>${esc(t('{b}, do you remember the day we met?',L))}</h1><p class="lead">${esc(t('{a} locked the sky from that night in here. Pick the right day to open it.',L))}</p><div class="grow"></div><div id="bx">${daySel('g')}</div><p id="say" role="status"></p><button class="b" id="op">${t('Open the sky')}</button>`);
 const hint=()=>s.n>4?t('A hint: it was in {m} {y}.',{m:vi?'tháng '+L.m:MONTHS[L.m-1],y:L.y}):s.n>2?t('A hint: it was in {y}.',L):'',say=(m,h='')=>{$('say').textContent=m;if(h){const b=document.createElement('b');b.textContent=(m?' ':'')+h;$('say').append(b)}};say('',hint());let last='';
 $('op').onclick=async()=>{const[d,x]=readDay('g');if(!d)return say(x,hint());if(d==last)return;$('op').disabled=true;const D=await tryOpen(L,d);if(!$('op'))return;s.n++;
  if(D){s.d=d;store.set(id,s);return opened(D,s.n)}last=d;store.set(id,s);$('op').disabled=false;say(s.n==1?t('Not that day. {a} is going to hear about this.',L):s.n==2?t('Still not it. One more miss and you get a hint.'):t('Not that day.'),hint());$('bx').className='';void $('bx').offsetWidth;$('bx').className='shake'}}

async function opened(D,n,quick){D.u=toUTC(D.d,D.t,D.tz);show('');const pic=card(D,n);if(quick){view={th:angle(D.u,D.lon),lat:D.lat,dim:.12,D};frame()}else await turnBack(D);const blob=await pic,src=URL.createObjectURL(blob),alt=`${D.a} & ${D.b}, ${longDate(D.d)}, ${D.c}. ${skyNote(D.u,D.lat,D.lon)}`;
 view.dim=.6;frame();
 show(`${top()}${D.l?`<p class="msg in"></p>`:''}<img class="card in" src="${src}" alt="${esc(alt)}" width="1080" height="1920" style="height:auto"><button class="b" id="sv">${t('Save or share the picture')}</button><p class="dim" style="text-align:center;margin:10px 0 4px">${t('If the button does nothing, press and hold the picture.')}</p><button class="b q" id="mk">${t('Make a link of your own')}</button><section class="app"><h2>${t('The Sky We Met Under')}</h2><p>${t('A mystery for two people and one iPhone. Six locks, and the last one opens on your day. The first two are free.')}</p><a class="b q" style="text-align:left;padding-left:0" href="${STORE}">${t('See it on the App Store')}</a></section>`);
 if(D.l)main.querySelector('.msg').textContent=D.l;
 $('sv').onclick=async()=>{const f=new File([blob],'sky.jpg',{type:'image/jpeg'});if(navigator.canShare?.({files:[f]}))return navigator.share({files:[f]}).catch(()=>{});const a=document.createElement('a');a.href=src;a.download='sky.jpg';a.click()};
 $('mk').onclick=()=>{F={a:D.b,b:D.a};history.pushState(null,'',location.pathname);form()}}

function route(){const c=location.hash.slice(1);if(!c)return home();const L=parse(c);L?locked(L,c):home(true)}
addEventListener('hashchange',route);addEventListener('popstate',()=>{if(!location.hash)route()});size();route();

const enc=new TextEncoder,dec=new TextDecoder;
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pipe=async(u,t)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(t)).arrayBuffer());
/* d = [from, to, 'YYYY-MM-DD', 'HH:MM', city, lat, lon, tz, letter] */
export async function pack(d){const u=enc.encode(JSON.stringify(d));if(window.CompressionStream)try{return 'z'+b64(await pipe(u,new CompressionStream('deflate-raw')))}catch(e){}return 'p'+b64(u)}
export async function unpack(s){try{s=s.replace(/^#/,'');const u=un64(s.slice(1));const d=JSON.parse(dec.decode(s[0]=='z'?await pipe(u,new DecompressionStream('deflate-raw')):u));return Array.isArray(d)&&d.length==9?d:null}catch(e){return null}}
export const SAMPLE=['Daniel','Clara','2019-03-14','21:00','Lisbon',38.72,-9.14,'Europe/Lisbon','You were late, and I had already decided to leave after one more song.\n\nThen you came in with rain on your coat and asked if the chair was free. It was the best question anyone has ever asked me.\n\nI looked up this sky so we could both keep it. Happy Valentine’s Day.'];
/* ban dich gan vao day tu i18n.js */
export const LX={};const tr=s=>LX.names?.[s.replace(/\u2005/g,' ')]||s;export const trName=tr;
export const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const longDate=s=>{if(LX.date)return LX.date(s);const[y,m,d]=s.split('-').map(Number);return`${d} ${MONTHS[m-1]} ${y}`};
export const clock=t=>{if(LX.clock)return LX.clock(t);const[h,m]=t.split(':').map(Number);const p=h<12?'am':'pm';return`${h%12||12}${m?':'+String(m).padStart(2,'0'):''} ${p}`};
export function toUTC(date,time,tz){const g=Date.parse(date+'T'+time+':00Z');const off=t=>{const p={};new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}).formatToParts(new Date(t)).forEach(x=>p[x.type]=+x.value);return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-t};return new Date(g-off(g-off(g)))}
const R=Math.PI/180;
/* cung cho moi noi: huong (dong, len, nam) tu xich kinh/xich vi */
export function skyMatrix(date,lat,lon){const th=(Astronomy.SiderealTime(date)*15+lon)*R,c=Math.cos(th),s=Math.sin(th),C=Math.cos(lat*R),S=Math.sin(lat*R);
 return[[-s,c,0],[C*c,C*s,S],[S*c,S*s,-C]]}
export const eq=(ra,d)=>[Math.cos(d*R)*Math.cos(ra*R),Math.cos(d*R)*Math.sin(ra*R),Math.sin(d*R)];
export const mul=(m,v)=>m.map(r=>r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
export function bodies(date,lat,lon){const o=new Astronomy.Observer(lat,lon,0);return['Moon','Venus','Mars','Jupiter','Saturn','Mercury','Sun'].map(b=>{const e=Astronomy.Equator(b,date,o,false,true);const v=mul(skyMatrix(date,lat,lon),eq(e.ra*15,e.dec));const i=Astronomy.Illumination(b,date);return{name:b,ra:e.ra*15,dec:e.dec,v,alt:Math.asin(v[1])/R,az:(Math.atan2(v[0],-v[2])/R+360)%360,frac:i.phase_fraction,mag:i.mag}})}
const DIR=['north','north-east','east','south-east','south','south-west','west','north-west'];
export const dir=az=>DIR[Math.round(az/45)%8];
export function skyNote(date,lat,lon){const b=bodies(date,lat,lon),sun=b.find(x=>x.name=='Sun'),m=b.find(x=>x.name=='Moon');if(LX.note)return LX.note(b,sun,m);let s=[];
 if(sun.alt>-6)s.push(sun.alt>-.8?'It was daylight, so you could not see them. They were there all the same.':'It was dusk, and they were just coming out.');
 if(m.alt>0){const p=Math.round(m.frac*100);s.push(p<3?'The moon was new, and invisible.':`The moon was ${p>97?'full':p+'% lit'}, ${m.alt>50?'high':m.alt>18?'halfway up':'low'} in the ${dir(m.az)}.`)}else s.push('The moon was below the horizon.');
 const pl=b.filter(x=>['Venus','Mars','Jupiter','Saturn'].includes(x.name)&&x.alt>4).map(x=>x.name);if(pl.length)s.push(pl.length==1?`${pl[0]} was up too.`:`${pl.slice(0,-1).join(', ')} and ${pl.at(-1)} were up too.`);return s.join(' ')}
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* dia bau troi: tra ve noi dung svg, tam (cx,cy) ban kinh RR */
export function skyDisc(sky,date,lat,lon,{cx=90,cy=90,RR=86,night=false,names=true,plain=false}={}){
 const M=skyMatrix(date,lat,lon),ink=night?'#fff':'#18203c',lin=night?'#7f93c9':'#7f8cab',red=night?'#ff8f6b':'#c2361c',bg=night?'#111a38':'#fff';
 const pj=v=>{const r=Math.sqrt(Math.max(0,1-v[1]*v[1]))/(1+v[1])*RR,h=Math.hypot(v[0],v[2])||1;return[cx-v[0]/h*r,cy+v[2]/h*r]},f=x=>x.toFixed(2);let o='';
 o+=`<circle cx="${cx}" cy="${cy}" r="${RR}" fill="${night?'#0d1530':'#fff'}"/>`;
 let d='';for(const[a,b,l]of sky.mw){const v=mul(M,eq(a,b));if(v[1]>0){const[x,y]=pj(v);d+=`<circle cx="${f(x)}" cy="${f(y)}" r="${(.1+.035*l).toFixed(2)}"/>`}}o+=`<g fill="${night?'#8fa3dc':'#7f8cab'}" opacity="${night?.75:.9}">${d}</g>`;d='';
 for(const k in sky.lines)for(const l of sky.lines[k])for(let i=1;i<l.length;i++){const a=mul(M,eq(...l[i-1])),b=mul(M,eq(...l[i]));if(a[1]>0&&b[1]>0){const p=pj(a),q=pj(b);d+=`M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}`}}
 o+=`<path d="${d}" stroke="${lin}" stroke-width=".2" fill="none"/>`;
 for(const[a,b,m]of sky.stars){if(m>5.2)break;const v=mul(M,eq(a,b));if(v[1]>0){const[x,y]=pj(v);o+=`<circle cx="${f(x)}" cy="${f(y)}" r="${Math.max(.17,1.3-.25*m).toFixed(2)}" fill="${ink}"/>`}}
 const bx=[],put=(x,y,t,sz,c,st='')=>{const w=t.length*sz*.5;if(Math.hypot(x+w-cx,y-cy)>RR-1||Math.hypot(x-cx,y-cy)>RR-1)return;const B=[x,y-sz,x+w,y+.6];if(bx.some(q=>q[0]<B[2]&&q[2]>B[0]&&q[1]<B[3]&&q[3]>B[1]))return;bx.push(B);o+=`<text x="${f(x)}" y="${f(y)}" font-size="${sz}" font-family="${LX.date?'ui-serif':'Ysabeau'}" fill="${c}" stroke="${night?'#0d1530':'#fff'}" stroke-width=".7" paint-order="stroke" ${st}>${t}</text>`};
 for(const b of bodies(date,lat,lon)){if(plain&&b.name!='Moon')continue;if(b.alt<0||b.name=='Sun'||b.name=='Mercury')continue;const[x,y]=pj(b.v);if(b.name=='Moon'){const r=2.7,k=(1-2*b.frac)*r;const sun=bodies(date,lat,lon).find(z=>z.name=='Sun'),s=sun.v,t=s.map((q,i)=>q-b.v[i]*(s[0]*b.v[0]+s[1]*b.v[1]+s[2]*b.v[2]));const e=b.v.map((q,i)=>q+t[i]*.02),n=Math.hypot(...e),p=pj(e.map(q=>q/n)),an=Math.atan2(p[1]-y,p[0]-x)/R;
   o+=`<g transform="translate(${f(x)} ${f(y)}) rotate(${an.toFixed(1)})"><circle r="${r}" fill="${night?'#2a3765':'#d5dbe8'}" stroke="${bg}" stroke-width=".5"/><path d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.abs(k).toFixed(2)} ${r} 0 0 ${k>0?0:1} 0 ${-r}Z" fill="${red}"/></g>`}
  else o+=`<circle cx="${f(x)}" cy="${f(y)}" r="1.25" fill="${red}" stroke="${bg}" stroke-width=".3"/>`;plain||put(x+(b.name=='Moon'?3.6:2),y+1.2,tr(b.name),3.4,red,'font-weight="600"')}
 if(names){for(const[a,b,n]of sky.bright){const v=mul(M,eq(a,b));if(v[1]>.08){const[x,y]=pj(v);put(x+1.7,y+1,tr(n),2.6,ink)}}
  for(const k of['UMa','Ori','Gem','Leo','Cyg','Cas','Sco','Tau','Vir','Peg','Cru','Cen','Sgr','Lyr','Aql','Boo','Per','CMa','Car','Aur','And','Her','UMi','Cnc','Lib','Aqr','Cap','Ari','Psc','Hya','Dra'])if(sky.names[k]){const v=mul(M,eq(sky.names[k][1],sky.names[k][2]));if(v[1]>.2){const[x,y]=pj(v),n=tr(sky.names[k][0]);put(x-n.length*.8,y,n,3.1,night?'#a9b8e6':'#4d5a7c','font-style="italic"')}}}
 o+=`<circle cx="${cx}" cy="${cy}" r="${RR}" fill="none" stroke="${ink}" stroke-width=".5"/><circle cx="${cx}" cy="${cy}" r="${RR+1.4}" fill="none" stroke="${ink}" stroke-width=".18"/>`;
 if(!plain)for(const[t,x,y]of[[LX.nesw?.[0]||'N',0,-1],[LX.nesw?.[1]||'E',-1,0],[LX.nesw?.[2]||'S',0,1],[LX.nesw?.[3]||'W',1,0]])o+=`<circle cx="${cx+x*(RR+.7)}" cy="${cy+y*(RR+.7)}" r="3" fill="${bg}"/><text x="${cx+x*(RR+.7)}" y="${cy+y*(RR+.7)+1.5}" font-size="4.4" font-family="${LX.nesw?'ui-serif':'Federo'}" fill="${ink}" text-anchor="middle">${t}</text>`;
 return o}
export const coord=(la,lo)=>`${Math.abs(la).toFixed(2)}° ${la<0?'S':'N'}, ${Math.abs(lo).toFixed(2)}° ${lo<0?'W':'E'}`;
export const loadSky=()=>fetch('sky.json').then(r=>r.json());
export const nf=s=>/^[\x20-\xFF]*$/.test(s)?LX.date?'ui-serif':'Federo':LX.date?'ui-serif':'Ysabeau';

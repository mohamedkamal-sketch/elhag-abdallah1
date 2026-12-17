const $=s=>document.querySelector(s), A=$('#audio');
// scroll thread + active nav
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// theme
function theme(t){document.documentElement.dataset.theme=t;const d=t=='dark';$('#theme').textContent=d?'☀':'☾';$('#theme').setAttribute('aria-label',d?'الوضع النهاري':'الوضع الليلي');
 document.querySelectorAll('main img').forEach(i=>i.src=d?'cut.webp':'grandfather.png');$('meta[name=theme-color]').content=d?'#0B1812':'#F7F5EF'}
let saved;try{saved=localStorage.getItem('theme')}catch{}
theme(saved||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
$('#theme').onclick=()=>{const t=document.documentElement.dataset.theme=='dark'?'light':'dark';theme(t);try{localStorage.setItem('theme',t)}catch{}};
const spy=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.hash=='#'+e.target.id))),{rootMargin:'-45% 0px -50%'});
document.querySelectorAll('[id].hero,section[id]').forEach(s=>spy.observe(s));
const see=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('seen',e.isIntersecting)),{rootMargin:'0px 0px -25%'});
document.querySelectorAll('.values li').forEach(l=>see.observe(l));
// quran: audio from mp3quran.net, text from alquran.cloud
const R=$('#reciter'),S=$('#surah'),say=t=>$('#status').textContent=t;
const get=u=>fetch(u).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
const fmt=s=>isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
async function init(){$('#retry').hidden=true;try{
 const [a,b]=await Promise.all([get('https://www.mp3quran.net/api/v3/reciters?language=ar'),get('https://api.alquran.cloud/v1/surah')]);
 const want=['الباسط','الحصري','المنشاوي','العفاسي','المعيقلي'];
 const found=want.flatMap(w=>a.reciters.filter(r=>r.name.includes(w)).flatMap(r=>r.moshaf.filter(m=>m.surah_total==114).map(m=>new Option(r.name+' — '+m.name,m.server))));
 R.replaceChildren(...found);S.replaceChildren(...b.data.map(s=>new Option(s.number+'. '+s.name,s.number)));load(false)
}catch{say('تعذر الاتصال');$('#retry').hidden=false}}
async function load(go){const n=S.value;if(!R.value||!n)return;A.src=R.value+n.padStart(3,'0')+'.mp3';$('#seek').value=0;$('#cur').textContent=$('#dur').textContent='0:00';say('جاهز');if(go)play();
 $('#text').textContent='جارٍ تحميل النص…';try{const d=await get(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`);if(S.value==n)$('#text').textContent=d.data.ayahs.map(x=>x.text.trim()+' ﴿'+x.numberInSurah.toLocaleString('ar-EG')+'﴾').join(' ')}catch{if(S.value==n)$('#text').textContent='تعذر تحميل النص. اختر السورة مرة أخرى.'}}
const play=()=>A.play().catch(()=>say('تعذر التشغيل'));
const step=d=>{if(!S.length)return;S.selectedIndex=(S.selectedIndex+d+S.length)%S.length;load(true)};
$('#play').onclick=()=>A.paused?play():A.pause();$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);$('#retry').onclick=init;
S.onchange=R.onchange=()=>load(!A.paused);
A.onplaying=()=>{say('يُتلى الآن');$('#play').textContent='إيقاف مؤقت'};A.onpause=()=>{say('متوقف');$('#play').textContent='تشغيل'};
A.onwaiting=()=>say('جارٍ التحميل…');A.onerror=()=>say('تعذر تشغيل هذا الملف، جرّب قارئًا آخر');A.onended=()=>S.selectedIndex<113&&step(1);
A.ontimeupdate=()=>{$('#cur').textContent=fmt(A.currentTime);$('#dur').textContent=fmt(A.duration);$('#seek').value=A.currentTime/A.duration*1000||0};
$('#seek').oninput=e=>{if(isFinite(A.duration))A.currentTime=e.target.value/1000*A.duration};$('#vol').oninput=e=>A.volume=e.target.value;
init();
// adhkar
const sayyid=['اللهم أنت ربي لا إله إلا أنت، خلقتني وأنا عبدك، وأنا على عهدك ووعدك ما استطعت، أعوذ بك من شر ما صنعت، أبوء لك بنعمتك علي، وأبوء لك بذنبي فاغفر لي، فإنه لا يغفر الذنوب إلا أنت.','مرة · البخاري'];
const bism=['بسم الله الذي لا يضر مع اسمه شيء في الأرض ولا في السماء وهو السميع العليم.','3 مرات · أبو داود والترمذي'];
const hamd=['سبحان الله وبحمده.','100 مرة · مسلم'];
const mulk=' الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.';
const data={'الصباح':[sayyid,['أصبحنا وأصبح'+mulk,'مرة · مسلم'],bism,hamd],
'المساء':[sayyid,['أمسينا وأمسى'+mulk,'مرة · مسلم'],bism,hamd],
'بعد الصلاة':[['أستغفر الله.','3 مرات · مسلم'],['اللهم أنت السلام ومنك السلام، تباركت يا ذا الجلال والإكرام.','مرة · مسلم'],['سبحان الله، الحمد لله، الله أكبر.','33 لكلٍّ منها · مسلم'],['لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير.','تمام المائة · مسلم']],
'الاستغفار':[['أستغفر الله وأتوب إليه.','100 مرة في اليوم · معناه في صحيح مسلم'],sayyid],
'الصلاة على النبي ﷺ':[['اللهم صلِّ على محمد وعلى آل محمد، كما صليت على إبراهيم وعلى آل إبراهيم، إنك حميد مجيد. اللهم بارك على محمد وعلى آل محمد، كما باركت على إبراهيم وعلى آل إبراهيم، إنك حميد مجيد.','البخاري']]};
const show=k=>{$('#list').innerHTML=data[k].map(([t,m])=>`<li>${t}<small>${m}</small></li>`).join('');[...$('#tabs').children].forEach(b=>b.setAttribute('aria-pressed',b.textContent==k))};
Object.keys(data).forEach(k=>{const b=document.createElement('button');b.className='btn';b.textContent=k;b.onclick=()=>show(k);$('#tabs').append(b)});show('الصباح');
// tasbeeh
const D=$('#dhikr');[['أستغفر الله',100],['سبحان الله',33],['الحمد لله',33],['الله أكبر',33],['لا إله إلا الله',100],['اللهم صلِّ على محمد',100]].forEach(([t,g])=>D.add(new Option(t,g)));
let c={};try{c=JSON.parse(localStorage.getItem('tasbeeh'))||{}}catch{}
function draw(){const n=c[D.selectedIndex]||0,g=+D.value;$('#count').textContent=n;$('#count').style.setProperty('--p',(n&&(n%g||g))/g*100+'%');$('#goal').textContent=`الهدف ${g} · الدورات ${Math.floor(n/g)}`;try{localStorage.setItem('tasbeeh',JSON.stringify(c))}catch{}}
$('#count').onclick=()=>{c[D.selectedIndex]=(c[D.selectedIndex]||0)+1;navigator.vibrate?.(15);draw()};$('#reset').onclick=()=>{c[D.selectedIndex]=0;draw()};D.onchange=draw;draw();
// time since 20 December 2021
function elapsed(now){const start=new Date(2021,11,20);const add=m=>{const d=new Date(2021,11+m,1);d.setDate(Math.min(20,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return d};
 let m=(now.getFullYear()-2021)*12+now.getMonth()-11;if(add(m)>now)m--;const a=add(m),days=Math.round((new Date(now.getFullYear(),now.getMonth(),now.getDate())-a)/864e5);
 return [Math.floor(m/12),m%12,days,now.getHours()]}
const tick=()=>$('#since').innerHTML=elapsed(new Date).map((v,i)=>`<span><b>${v}</b>${['سنوات','أشهر','أيام','ساعات'][i]}</span>`).join('');tick();setInterval(tick,60000);

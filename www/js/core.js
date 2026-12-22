// Storage, language, icons and phone features (voice, reminders, recording).
const KEY='daraja';
const blank={v:1,name:'',date:'',target:7,level:null,lang:'en',theme:'auto',size:0,seen:{},results:[],mistakes:[],words:{},days:{},passes:{},place:null,placePast:[],exam:null,remind:false,remindAt:'20:00',mode:1};
export let D={...blank};
export function load(){try{D={...blank,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{D={...blank}}}
export function save(){try{localStorage.setItem(KEY,JSON.stringify(D))}catch{D.results=D.results.slice(0,30);try{localStorage.setItem(KEY,JSON.stringify(D))}catch{}}}
export function replaceData(o){if(!o||o.v!==1||typeof o.seen!=='object'||!Array.isArray(o.results))return false;D={...blank,...o,exam:null};save();return true}
export const LV=['A1','A2','B1','B2','C1','C2'], BANDS={A1:'under 3',A2:'3–3.5',B1:'4–5',B2:'5.5–6.5',C1:'7–8',C2:'8.5–9'}, LNAME={A1:'Beginner',A2:'Elementary',B1:'Intermediate',B2:'Upper intermediate',C1:'Advanced',C2:'Proficient'};
const AR={Exam:'الامتحان',Practice:'التدريب',Results:'النتائج',Settings:'الإعدادات',Listening:'الاستماع',Reading:'القراءة',Writing:'الكتابة',Speaking:'المحادثة',Language:'القواعد والمفردات','My level':'مستواي','Real exam':'الامتحان الحقيقي','Full exam':'امتحان كامل',Start:'ابدأ',Continue:'متابعة','days left':'يوم باقي','day left':'يوم باقي','One section':'قسم واحد','One part only':'جزء واحد فقط','One part':'جزء واحد',Back:'رجوع',Close:'إغلاق','Set exam date':'حدد موعد الامتحان',
Welcome:'أهلًا',Name:'الاسم','Exam date':'موعد الامتحان','Target band':'الدرجة المطلوبة','Not booked yet':'لم أحجز بعد','Your level':'مستواك','Retake level test':'إعادة اختبار المستوى','Numbers are approximate bands.':'الأرقام درجات تقريبية.',
Beginner:'مبتدئ',Elementary:'أساسي',Intermediate:'متوسط','Upper intermediate':'فوق المتوسط',Advanced:'متقدم',Proficient:'متمكن','under 3':'أقل من 3','Whole section':'القسم كامل','One question type':'نوع سؤال واحد','questions':'سؤال','min':'دقيقة','h':'ساعة',
'Before you start':'قبل أن تبدأ','Same rules as the real exam':'نفس قوانين الامتحان الحقيقي',Time:'الوقت',Audio:'الصوت','Plays once':'يُسمع مرة واحدة',Pause:'الإيقاف','Not allowed':'غير مسموح','Spelling help':'تصحيح الإملاء',Off:'مغلق','Test the sound':'جرّب الصوت','Start test':'ابدأ الامتحان','Recording':'التسجيل','Saved on this phone':'يُحفظ في هذا الهاتف',
Today:'اليوم','Word cards':'بطاقات الكلمات','My mistakes':'أخطائي','By skill':'حسب المهارة',Review:'مراجعة','Weakest':'الأضعف','day streak':'يوم متواصل','days streak':'يوم متواصل','Practise':'تدرّب','Nothing here yet':'لا يوجد شيء بعد','Take a test and your results will appear here.':'أكمل امتحانًا وستظهر نتائجك هنا.','Tests':'الامتحانات','tests passed':'امتحانات ناجحة',
'Overall band':'الدرجة الكلية',Target:'المطلوب','Self-check':'تقييم ذاتي','Practice estimate, not an official result.':'تقدير للتدريب، وليس نتيجة رسمية.','Review mistakes':'راجع أخطاءك',Done:'تم','Check now':'قيّم الآن','All answers correct':'كل الإجابات صحيحة','Score':'النتيجة','Mistake':'خطأ','of':'من','Your answer':'إجابتك','Correct answer':'الإجابة الصحيحة','No answer':'بلا إجابة',Next:'التالي',Check:'تحقق','From the text':'من النص','From the recording':'من التسجيل',
'The text says the opposite.':'النص يقول العكس.','The text does not say.':'النص لا يذكر ذلك.','The text says this.':'النص يقول ذلك.','The writer disagrees.':'الكاتب لا يوافق.','The writer does not say.':'الكاتب لا يذكر ذلك.','The writer agrees.':'الكاتب يوافق.','Look again at paragraph':'ارجع إلى الفقرة',
'Your estimate':'تقديرك','My answer':'إجابتي',Guide:'دليل',Save:'حفظ',Again:'مرة ثانية','I know it':'أعرفها','Show meaning':'أظهر المعنى','Finished':'انتهيت','Correct':'صحيح',
Theme:'المظهر',Light:'فاتح',Dark:'داكن',Auto:'تلقائي',Level:'المستوى',Reminder:'التذكير اليومي','Reminder time':'وقت التذكير','Listening voices':'أصوات الاستماع','Save a copy':'حفظ نسخة',Restore:'استرجاع نسخة','Your data stays on this phone.':'بياناتك تبقى في هذا الهاتف.','No English voice found. Install one in the phone’s text-to-speech settings.':'لا يوجد صوت إنجليزي. ثبّت صوتًا من إعدادات تحويل النص إلى كلام في الهاتف.','Restored':'تم الاسترجاع','This file is not a Daraja copy.':'هذا الملف ليس نسخة من درجة.','Reminders are blocked in the phone’s settings.':'التذكيرات محظورة في إعدادات الهاتف.','Replace your current data with this copy?':'هل تستبدل بياناتك الحالية بهذه النسخة؟',Replace:'استبدال',Cancel:'إلغاء',
'Find your English level':'اعرف مستواك بالإنجليزية','Tap “I don’t know” instead of guessing.':'اضغط «لا أعرف» بدل التخمين.',Questions:'الأسئلة',Levels:'المستويات','28 to 34':'28 إلى 34','Up to 25 min':'حتى 25 دقيقة','A1 to C2':'من A1 إلى C2','Choose my level myself':'أختار مستواي بنفسي','I don’t know':'لا أعرف','About band':'تقريبًا درجة','Grammar and vocabulary':'القواعد والمفردات',Certainty:'مدى التأكد',High:'عالٍ',Medium:'متوسط','Start at':'ابدأ من','Take it again':'أعد الاختبار','Listening is next':'الآن الاستماع','I can’t listen now':'لا أستطيع الاستماع الآن','Speaking and writing are not measured.':'لا يقيس المحادثة والكتابة.',
'You passed 3 tests':'نجحت في 3 امتحانات','Move to':'انتقل إلى','Stay at':'ابقَ في',Test:'امتحان','Resume':'أكمل',"Leave it":'اتركه','Unfinished exam':'امتحان غير مكتمل','True, False, Not Given':'صح، خطأ، غير مذكور','Yes, No, Not Given':'نعم، لا، غير مذكور','Matching headings':'مطابقة العناوين','Matching information':'مطابقة المعلومات','Sentence completion':'إكمال الجمل','Multiple choice':'اختيار من متعدد','Notes completion':'إكمال الملاحظات','Matching':'مطابقة',Passage:'القطعة',Part:'الجزء',Task:'المهمة','At your level':'بمستواك','Text':'النص','Change':'تغيير','Play':'تشغيل','Playing':'يعمل الآن'};
export const t=s=>D.lang==='ar'?(AR[s]??s):s;
export const missing=s=>!(s in AR);
export const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
export const mm=n=>{n=Math.max(0,Math.ceil(n));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
export const day=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export const daysTo=s=>s?Math.round((new Date(s+'T00:00')-new Date(day()+'T00:00'))/864e5):null;
export const fdate=s=>s?new Date(s.length===10?s+'T00:00':s).toLocaleDateString(D.lang==='ar'?'ar-IQ-u-nu-latn':'en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
export function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function did(k){const x=D.days[day()]??={};x[k]=(x[k]||0)+1;save()}
export function streak(){let n=0,d=new Date();if(!D.days[day(d)])d.setDate(d.getDate()-1);while(D.days[day(d)]){n++;d.setDate(d.getDate()-1)}return n}
const P={back:'<path d="M15 5l-7 7 7 7"/>',next:'<path d="M9 5l7 7-7 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',ok:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',Writing:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',note:'<path d="M6 3h12v14l-4 4H6zM14 21v-4h4M9 8h6M9 12h6"/>',Listening:'<path d="M4 14v-2a8 8 0 0116 0v2M4 14h3v6H5a1 1 0 01-1-1zM20 14h-3v6h2a1 1 0 001-1z"/>',vol:'<path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 010 7"/>',Speaking:'<path d="M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3"/>',play:'<path d="M8 5l11 7-11 7z" fill="currentColor"/>',stop:'<path d="M7 7h10v10H7z" fill="currentColor"/>',Reading:'<path d="M4 5.500C7 4 10 4 12 6c2-2 5-2 8-.5V19c-3-1.500-6-1.500-8 .5-2-2-5-2-8-.5zM12 6v13.500"/>',doc:'<path d="M7 3h7l4 4v14H6V4a1 1 0 011-1zM14 3v4h4M9 12h6M9 16h6"/>',list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',chart:'<path d="M5 20v-6M12 20V9M19 20V4"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',aa:'<path d="M3 18l5-12 5 12M5 14h6M15 18l3-7 3 7M16 16h4"/>',redo:'<path d="M4 12a8 8 0 108-8H7M10 1L7 4l3 3"/>',cards:'<path d="M8 7h11a1 1 0 011 1v11a1 1 0 01-1 1H8a1 1 0 01-1-1V8a1 1 0 011-1zM4 15V5a1 1 0 011-1h10"/>',Language:'<path d="M4 19l5-13 5 13M6 14h6M15 8h6M18 8v11"/>',down:'<path d="M7 10l5 5 5-5"/>'};
export const ic=(n,s=22,w=1.8)=>`<svg class="ic ic-${n}" aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;

// ---- phone features. In a normal browser the same calls fall back to web versions.
const C=()=>globalThis.Capacitor, plug=n=>C()?.isNativePlatform?.()?C().Plugins?.[n]:null;
export const native=()=>!!C()?.isNativePlatform?.();
export {plug};
const FEM=/gba|gbc|gbg|sfg|tpf|tpc|iob|iog|aua|auc|female/i, MAL=/gbb|gbd|rjs|iom|tpd|iol|aub|aud|(^|[^e])male/i;
let vs=null;
export async function voices(){
  if(vs)return vs;let list=[];const T=plug('TextToSpeech');
  try{ if(T)list=(await T.getSupportedVoices()).voices.map((v,i)=>({i,lang:v.lang||'',name:(v.voiceURI||'')+' '+(v.name||''),local:v.localService!==false}));
    else if(self.speechSynthesis){list=speechSynthesis.getVoices().map((v,i)=>({i,lang:v.lang,name:v.name,local:v.localService,v}))} }catch{}
  list=list.filter(v=>/^en/i.test(v.lang));const loc=list.filter(v=>v.local);if(loc.length)list=loc;
  const pr=v=>/gb/i.test(v.lang)?0:/au/i.test(v.lang)?1:/us/i.test(v.lang)?2:3;list.sort((a,b)=>pr(a)-pr(b));
  const a=list.find(v=>FEM.test(v.name))||list[0]||null, b=list.find(v=>v!==a&&MAL.test(v.name))||list.find(v=>v!==a)||a;
  const r={count:list.length,a,b,same:a===b};if(list.length)vs=r;return r}
let tok=0;
export function hush(){tok++;try{plug('TextToSpeech')?.stop()}catch{}try{self.speechSynthesis?.cancel()}catch{}}
// Says one line and resolves true when it has really been spoken to the end.
export async function say(who,text,rate=.95){
  const my=++tok,V=await voices();if(my!==tok)return false;const v=who==='b'?V.b:V.a,pitch=V.same?(who==='b'?.8:1.12):1,T=plug('TextToSpeech');
  if(T){try{await T.speak({text,lang:v?.lang||'en-GB',rate,pitch,volume:1,category:'playback',...(v?{voice:v.i}:{})});return my===tok}catch(e){if(my!==tok)return false;throw e}}
  if(!self.speechSynthesis)throw new Error('no voice');
  return new Promise((res,rej)=>{const u=new SpeechSynthesisUtterance(text);if(v?.v)u.voice=v.v;u.lang=v?.lang||'en-GB';u.rate=rate;u.pitch=pitch;u.onend=()=>res(my===tok);u.onerror=()=>my===tok?rej(new Error('voice')):res(false);speechSynthesis.speak(u)})}
export const awake=on=>{try{plug('KeepAwake')?.[on?'keepAwake':'allowSleep']()}catch{}};
export async function remind(){const L=plug('LocalNotifications');if(!L)return true;
  try{await L.cancel({notifications:[{id:1}]})}catch{} if(!D.remind)return true;
  const p=await L.requestPermissions();if(p.display!=='granted')return false;const[h,m]=D.remindAt.split(':').map(Number);
  await L.schedule({notifications:[{id:1,title:D.lang==='ar'?'درجة':'Daraja',body:D.lang==='ar'?'تدريب اليوم جاهز.':'Today’s practice is ready.',schedule:{on:{hour:h,minute:m},allowWhileIdle:true}}]});return true}
export function applyTheme(){const dark=D.theme==='dark'||(D.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);const r=document.documentElement;r.dataset.theme=dark?'dark':'light';r.lang=D.lang;r.dir=D.lang==='ar'?'rtl':'ltr';r.dataset.size=D.size;try{plug('SystemBars')?.setStyle({style:dark?'DARK':'LIGHT'})}catch{}}
// recordings live in IndexedDB, only on this phone
const db=()=>new Promise((res,rej)=>{const r=indexedDB.open('daraja-rec',1);r.onupgradeneeded=()=>r.result.createObjectStore('rec');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const tx=async(m,f)=>{const d=await db();return new Promise((res,rej)=>{const r=f(d.transaction('rec',m).objectStore('rec'));r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})};
export const recPut=(k,b)=>tx('readwrite',s=>s.put(b,k)).catch(()=>{}), recGet=k=>tx('readonly',s=>s.get(k)).catch(()=>null);
export async function recPrune(keep){try{for(const k of await tx('readonly',s=>s.getAllKeys()))if(!keep.includes(String(k).split('/')[0]))await tx('readwrite',s=>s.delete(k))}catch{}}
let stream=null;
export async function micOpen(){if(stream)return true;try{stream=await navigator.mediaDevices.getUserMedia({audio:true});return true}catch{return false}}
export function micClose(){stream?.getTracks().forEach(x=>x.stop());stream=null}
export function record(){if(!stream)return null;try{const m=new MediaRecorder(stream),c=[];m.ondataavailable=e=>c.push(e.data);m.start();return()=>new Promise(r=>{m.onstop=()=>r(new Blob(c,{type:m.mimeType}));try{m.stop()}catch{r(null)}})}catch{return null}}

// The exam runner. It keeps the look and rules of the computer exam and always stays in English.
import {D,save,esc,mm,ic,say,hush,awake,micOpen,micClose,record,recPut,recPrune,did,applyTheme,day} from './core.js';
import {ITEMS,right,answerText,band,task,markPaper} from './build.js';
const $=s=>document.querySelector(s);let app,done,X,run=0,tick=null,end=0,stopRec=null,warned=false;
const S=()=>X.sections[X.si],Pt=()=>S().parts[X.pi],A=()=>X.ans[X.si]??={};
export function begin(root,x,finished){app=root;done=finished;X=x;if(!X.go){X.go=1;X.si=0;X.pi=0;X.ans={};X.hl={};X.note='';enter()}else if(X.wait)between();else resume()}
export const inExam=()=>!!X;
function enter(){X.pi=0;X.tab=S().parts[0].paras?0:1;X.left=S().time;X.wait=0;X.L=S().k==='Listening'?{p:0,ph:'look',left:lookTime(),line:0}:null;X.Sp=S().k==='Speaking'?{q:0,ph:S().parts[0].cue?'prep':'ask',left:60}:null;save();resume()}
const lookTime=()=>X.kind==='level'?20:30;
function resume(){run++;awake(true);warned=false;clearInterval(tick);if(S().k==='Listening')listen(run);if(S().k==='Speaking'){micOpen().then(ok=>{if(X){X.mic=ok;speak(run)}})}draw();if(S().time)clock()}
function clock(){end=Date.now()+X.left*1e3;tick=setInterval(()=>{X.left=(end-Date.now())/1e3;const e=$('#tm');if(e){e.textContent=mm(X.left);e.className=X.left<300?'red':''}if(Math.floor(X.left)%5===0)save();if(X.left<=0)endSection()},500)}
function stopAll(){run++;clearInterval(tick);hush();awake(false);stopRec=null;$('.sheet')?.remove();$('.hlb')?.remove()}
export function leave(){if(!X)return;stopAll();micClose();save();X=null}

// ---- listening: one play, fixed pauses
async function wait(ms,my){const t=Date.now()+ms;while(Date.now()<t){if(my!==run)return false;await new Promise(r=>setTimeout(r,Math.min(200,t-Date.now())))}return my===run}
async function count(my){let last=0;end=Date.now()+X.L.left*1e3;while(X.L.left>0){if(!await wait(200,my))return false;X.L.left=(end-Date.now())/1e3;const e=$('#lb');if(e)e.textContent=mm(X.L.left);if(Date.now()-last>3e3){last=Date.now();save()}}return my===run}
async function listen(my){const L=X.L,s=S(),rate=X.lv&&X.lv<'B1'?.8:.95;
  try{while(L.p<s.parts.length){const p=s.parts[L.p],ns=p.groups.flatMap(g=>g.items.map(i=>i.n));
    if(L.ph==='look'){if(!L.said){X.pi=L.p;L.busy=1;draw();if(!await say('a',`${p.name}. ${p.intro} Look at questions ${ns[0]} to ${ns[ns.length-1]}.`,rate))return;L.said=1;L.busy=0}bar();if(!await count(my))return;L.ph='play';L.line=0;L.said=0}
    if(L.ph==='play'){bar();while(L.line<p.script.length){if(!await say(p.script[L.line][0],p.script[L.line][1],rate))return;if(my!==run)return;L.line++;save();if(!await wait(350,my))return}
      L.p++;if(L.p<s.parts.length){L.ph='check';L.left=30}else{L.ph='final';L.left=X.kind==='level'?30:120}}
    if(L.ph==='check'){bar();if(!await count(my))return;L.ph='look';L.left=lookTime()}}
    if(L.ph==='final'){bar();if(await count(my))endSection()}
  }catch{L.err=1;bar()}}
function barHtml(){const L=X.L;if(L.err)return `<b class="err">No English voice on this phone.</b><span></span>`;const T={look:'Read the questions',play:'Audio playing',check:'Check your answers',final:'Final check'};return `${ic('vol',20)}<b>${L.ph==='check'||L.ph==='final'?'':'Part '+(L.p+1)+' · '}${T[L.ph]}</b><span id="lb">${L.ph==='play'||L.busy?'':mm(L.left)}</span>`}
const bar=()=>{const e=$('.xb');if(e)e.innerHTML=barHtml()};

// ---- speaking
async function speak(my){if(my!==run)return;const p=Pt(),s=X.Sp;draw();
  if(p.cue){if(s.ph==='prep'){if(!s.told){s.told=1;try{await say('a','Now I’m going to give you a topic. You have one minute to prepare, and then you should speak for one to two minutes.')}catch{}if(my!==run)return}if(!await spc(my))return;s.ph='talk';s.left=p.limit}
    if(s.ph==='talk'){draw();stopRec=X.mic?record():null;const k=run;if(!await spc(my))return;await keep(0);if(k===run)nextQ()}return}
  s.ph='ask';draw();try{await say('a',p.qs[s.q])}catch{}if(my!==run)return;s.ph='talk';s.left=p.limit;draw();stopRec=X.mic?record():null;if(!await spc(my))return;await keep(s.q);if(my===run)nextQ()}
async function spc(my){const s=X.Sp;end=Date.now()+s.left*1e3;while(s.left>0){if(!await wait(200,my))return false;s.left=(end-Date.now())/1e3;const e=$('#tm');if(e)e.textContent=mm(s.left)}return my===run}
async function keep(q){const f=stopRec;stopRec=null;if(!f)return;const b=await f();if(b&&b.size){const k=`${X.id}/${X.si}-${X.pi}-${q}`;await recPut(k,b);(X.recs??=[]).push([k,X.si,X.pi,q])}}
function nextQ(){run++;hush();const p=Pt(),s=X.Sp;if(p.qs&&s.q<p.qs.length-1){s.q++;s.ph='ask'}else if(X.pi<S().parts.length-1){X.pi++;s.q=0;s.told=0;s.ph=Pt().cue?'prep':'ask';s.left=60}else return endSection();save();speak(run)}

// ---- questions
const roman=['i','ii','iii','iv','v','vi','vii','viii','ix','x','xi'];
export function lab(g,i){return g.type==='head'?roman[i]:'ABCDEFGHIJK'[i]}
export function question(g,i,v,cls=()=>''){const it=ITEMS.get(i.id),n=i.n?`<b>${i.n}</b>`:'';
  if(it.type==='gap'){const[a,b]=it.q.split('___');return `<div class="q" id="q${i.n}"><div class="t">${n}<span>${esc(a)}<input class="gap" data-n="${i.n}" value="${esc(v)}" aria-label="Answer ${i.n}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">${esc(b||'')}</span></div></div>`}
  let o;if(g.opts){o=`<div class="ltr">${g.opts.map((x,k)=>`<button class="${g.opts.length<4?'w':''}" data-n="${i.n}" data-v="${esc(x)}" aria-pressed="${v===x}">${g.opts.length<4?esc(x):lab(g,k)}</button>`).join('')}</div>`}
  else if(it.type==='tf'||it.type==='yn'||it.type==='tf2')o=`<div class="tfr">${i.o.map(x=>`<button data-n="${i.n}" data-v="${esc(x)}" aria-pressed="${v===x}">${esc(x)}</button>`).join('')}</div>`;
  else o=`<div class="opts">${i.o.map((x,k)=>`<button class="opt" data-n="${i.n}" data-v="${esc(x)}" aria-pressed="${v===x}"><b>${'ABCDE'[k]}</b><span class="g">${esc(x)}</span></button>`).join('')}</div>`;
  return `<div class="q" id="q${i.n}"><div class="t">${n}<span>${esc(it.q)}</span></div>${o}</div>`}
export function groupHtml(g,ans){const a=g.items[0].n,b=g.items[g.items.length-1].n;const list=g.opts&&g.type!=='info'&&g.opts.length>3?`<div class="box">${g.opts.map((o,k)=>`<div><b>${lab(g,k)}</b><span>${esc(o)}</span></div>`).join('')}</div>`:'';
  return `<section class="grp"><div class="ins"><b>Questions ${a}–${b}</b>${esc(g.ins[0])}${g.ins[1]?'<br>'+esc(g.ins[1]):''}</div>${list}${g.items.map(i=>question(g,i,ans[i.n]??'')).join('')}</section>`}
function paras(p){const h=X.hl[X.si+'.'+X.pi]||[];return p.paras.map((t,k)=>{let o='',c=0;for(const[,s,e]of h.filter(x=>x[0]===k).sort((a,b)=>a[1]-b[1])){if(s<c)continue;o+=esc(t.slice(c,s))+`<mark data-h="${k}.${s}">${esc(t.slice(s,e))}</mark>`;c=e}return `<p data-k="${k}">${p.paras.length>1?`<b data-x>${'ABCDEFGH'[k]}&ensp;</b>`:''}<span>${o+esc(t.slice(c))}</span></p>`}).join('')}
const COL=['#2450DC','#14161C','#7D8698','#B9C6F7'];
export function chart(w){const C=document.documentElement.dataset.theme==='dark'?['#6F90FF','#F0F1F5','#8D94A5','#3C4F94']:COL;
  if(w.kind==='process')return `<div class="pr">${w.steps.map((s,i)=>`<div><b>${i+1}</b>${esc(s)}</div>`).join('')}</div>`;
  if(w.kind==='table')return `<table class="dt"><tr><th></th>${w.x.map(x=>`<th>${esc(x)}</th>`).join('')}</tr>${w.s.map(r=>`<tr><th>${esc(r[0])}</th>${r[1].map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</table>`;
  const mx=Math.max(...w.s.flatMap(r=>r[1])),st=[5,10,20,25,50,100].find(s=>mx/s<=5),top=Math.ceil(mx/st)*st,W=340,H=200,L=34,y=v=>12+(H-40)*(1-v/top),n=w.x.length,cw=(W-L-6)/n;let g='';
  for(let v=0;v<=top;v+=st)g+=`<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--ln)"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${v}</text>`;
  w.x.forEach((x,i)=>g+=`<text x="${L+cw*(i+.5)}" y="${H-10}" text-anchor="middle">${esc(x)}</text>`);
  if(w.kind==='bar'){const bw=Math.min(26,(cw-12)/w.s.length);w.s.forEach((r,j)=>r[1].forEach((v,i)=>g+=`<rect x="${L+cw*(i+.5)-bw*w.s.length/2+bw*j}" y="${y(v)}" width="${bw-2}" height="${y(0)-y(v)}" rx="2" fill="${C[j]}"/>`))}
  else w.s.forEach((r,j)=>{const pt=r[1].map((v,i)=>[L+cw*(i+.5),y(v)]);g+=`<polyline points="${pt.map(p=>p.join()).join(' ')}" fill="none" stroke="${C[j]}" stroke-width="2.500" ${j===2?'stroke-dasharray="6 4"':''}/>`+pt.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.500" fill="${C[j]}"/>`).join('')});
  return `<div class="sm mut">${esc(w.unit)}</div><svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Chart">${g}</svg><div class="lg">${w.s.map((r,j)=>`<span><i style="background:${C[j]}"></i>${esc(r[0])}</span>`).join('')}</div>`}
export const words=s=>(String(s||'').trim().match(/\S+/g)||[]).length;
export function prompt(p){if(p.text)return `<p>${esc(p.text)}</p>`;const w=task(p.task);return w.kind?`<p>${esc(w.q)}</p>${chart(w)}<p>Summarise the information by selecting and reporting the main features, and make comparisons where relevant.</p>`:`<p><b>${esc(w.q)}</b></p><p>${esc(w.ask)}</p><p>Give reasons for your answer and include relevant examples from your own knowledge or experience.</p>`}

function head(time){return `<header class="xh"><div><h1>${S().k==='Language'?'Language':S().k}</h1><small>${esc(Pt().name)}${S().parts.length>1&&S().k!=='Writing'?' of '+S().parts.length:''}</small></div>${time===null?'<span></span>':`<time id="tm" class="${S().time&&X.left<300?'red':''}">${mm(time)}</time>`}<div class="r"><button class="ib" data-x="note" aria-label="Notes">${ic('note')}</button><button class="ib" data-x="aa" aria-label="Text size">${ic('aa')}</button><button class="ib" data-x="quit" aria-label="Leave the exam">${ic('x')}</button></div></header>`}
const seg=(l,on,k)=>`<div class="seg">${l.map((x,i)=>`<button data-${k}="${i}" aria-pressed="${i===on}">${x}</button>`).join('')}</div>`;
function draw(keepTop){if(!X)return;const s=S(),p=Pt(),old=$('.exam main')?.scrollTop;let h='';$('.hlb')?.remove();
  if(s.k==='Writing'){h=head(X.left)+(s.parts.length>1?`<div class="xt">${seg(s.parts.map(x=>x.name),X.pi,'pi')}</div>`:'')+`<main><div class="grp">${prompt(p)}</div><p class="sm mut">Write at least ${p.min} words.</p><textarea class="wr" aria-label="Your answer" placeholder="Start writing" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">${esc(A()[X.pi])}</textarea></main><footer class="xf"><div class="pt"><span id="wc" class="sm">${words(A()[X.pi])} words</span><button class="go" data-x="submit">Submit</button></div></footer>`}
  else if(s.k==='Speaking'){const z=X.Sp,talk=z.ph==='talk';h=head(z.ph==='ask'?null:z.left)+`<main class="mid">${p.cue?`<div class="cue"><b>${esc(p.cue.t)}</b><span>You should say:</span><ul>${p.cue.p.map(q=>`<li>${esc(q)}</li>`).join('')}</ul><span>${esc(p.cue.e)}</span></div><textarea class="in" rows="3" id="sn" placeholder="Notes" aria-label="Notes" spellcheck="false">${esc(X.note)}</textarea>`:`<h2 class="ttl">${esc(p.qs[z.q])}</h2>`}<div class="aud">${z.ph==='ask'?ic('vol',24):talk&&X.mic?'<i class="rec"></i>':ic('Speaking',24)}<span>${z.ph==='ask'?'Listen to the question':z.ph==='prep'?'Preparing':X.mic?'Recording your answer':'Speak now. The microphone is off, so nothing is recorded.'}</span></div></main><div class="foot">${z.ph==='ask'?'':`<button class="btn" data-x="${z.ph==='prep'?'talk':'nq'}">${z.ph==='prep'?'Start speaking':'Finish answer'}</button>`}</div>`}
  else{const q=p.groups.map(g=>groupHtml(g,A())).join('');h=head(X.L?null:X.left)+(X.L?`<div class="xb">${barHtml()}</div>`:p.paras?`<div class="xt">${seg(['Passage','Questions'],X.tab,'tab')}</div>`:'')+`<main>${p.paras&&X.tab===0?`<h2 class="ttl" style="font-size:22px">${esc(p.title)}</h2><div class="passage">${paras(p)}</div>`:(X.L?`<h2 class="ttl" style="font-size:20px;line-height:28px">${esc(p.title)}</h2>`:'')+q}</main>`+foot()}
  app.innerHTML=`<div class="exam" dir="ltr" lang="en">${h}</div>`;const m=$('.exam main');if(keepTop&&m)m.scrollTop=old||0}
function foot(){const s=S(),it=Pt().groups.flatMap(g=>g.items),a=A();return `<footer class="xf"><div class="ns">${it.map(i=>`<button data-go="${i.n}" class="${a[i.n]?'a':''}" aria-label="Question ${i.n}${a[i.n]?', answered':''}">${i.n}</button>`).join('')}</div><div class="pt"><div class="ps">${s.parts.length>1?s.parts.map((p,i)=>{const q=p.groups.flatMap(g=>g.items);return `<button data-pi="${i}" aria-pressed="${i===X.pi}">${s.parts.length>3?i+1:esc(p.name)}<span>${q.filter(z=>a[z.n]).length}/${q.length}</span></button>`}).join(''):''}</div><button class="go" data-x="submit">Submit</button></div></footer>`}
const refoot=()=>{const f=$('.xf');if(f)f.outerHTML=foot()};
function set(n,v){const a=A();if(v==='')delete a[n];else a[n]=v;save();refoot()}
export function sheet(h){$('.sheet')?.remove();const d=document.createElement('div');d.className='sheet';d.innerHTML=`<div role="dialog" aria-modal="true">${h}</div>`;d.onclick=e=>{if(e.target===d)d.remove()};document.body.append(d);return d}
function esheet(h){const d=sheet(h);d.dir='ltr';d.lang='en';return d}
function submitSheet(){const s=S();if(s.k==='Writing'){const d=esheet(`<h2>Submit your writing?</h2>${s.parts.map((p,i)=>`<p>${esc(p.name)}: ${words(A()[i])} of ${p.min} words</p>`).join('')}<button class="btn" data-s="1">Submit</button><button class="btn s" data-s="0">Keep writing</button>`);d.onclick=e=>{const b=e.target.closest('[data-s]');if(b||e.target===d)d.remove();if(b?.dataset.s==='1')endSection()};return}
  const a=A(),e=s.total-Object.keys(a).length;const d=esheet(`<h2>${e?e+(e===1?' empty answer':' empty answers'):'All questions answered'}</h2>${s.parts.map((p,i)=>`<p class="lab">${esc(p.name)}</p><div class="grid">${p.groups.flatMap(g=>g.items).map(q=>`<button data-j="${i}.${q.n}" class="${a[q.n]?'':'e'}">${q.n}</button>`).join('')}</div>`).join('')}${X.L&&X.L.ph!=='final'&&!X.L.err?'<p class="sm mut">The recording has not finished.</p>':''}<button class="btn" data-s="1">Submit</button>`);
  d.onclick=ev=>{const j=ev.target.closest('[data-j]'),b=ev.target.closest('[data-s]');if(j||b||ev.target===d)d.remove();if(b)endSection();if(j){const[p,n]=j.dataset.j.split('.');jump(+p,n)}}}
function jump(p,n){X.pi=p;X.tab=1;draw();const q=$('#q'+n);q?.scrollIntoView({block:'start'});q?.querySelector('input')?.focus({preventScroll:true})}
export function askQuit(){const d=esheet(`<h2>Leave the exam?</h2><p class="mut">The real exam can’t be paused. Here you can leave and finish it later.</p><button class="btn" data-s="0">Stay</button><button class="btn s" data-s="1">Leave</button>`);d.onclick=e=>{const b=e.target.closest('[data-s]');if(b||e.target===d)d.remove();if(b?.dataset.s==='1'){leave();done(null)}}}
async function endSection(){if(!X)return;const f=stopRec;stopAll();if(f){stopRec=f;await keep(X.Sp.q)}if(!X)return;if(X.si<X.sections.length-1){X.wait=1;save();between()}else finish()}
function between(){const n=X.sections[X.si+1],q=n.total;app.innerHTML=`<div class="exam" dir="ltr" lang="en"><header class="xh"><div><h1>${S().k}</h1><small>Finished</small></div><span></span><div class="r"><button class="ib" data-x="quit" aria-label="Leave the exam">${ic('x')}</button></div></header><main class="mid"><p class="mut">Next section</p><h2 class="ttl" style="font-size:36px;line-height:44px">${n.k}</h2><div class="card">${q?`<div class="fact"><span>Questions</span><span>${q}</span></div>`:''}<div class="fact"><span>${n.k==='Writing'?'Tasks':'Parts'}</span><span>${n.parts.length}</span></div><div class="fact"><span>Time</span><span>${n.time?Math.round(n.time/60)+' min':n.k==='Speaking'?(X.kind==='level'?'About 5 min':'11–14 min'):'Audio plays once'}</span></div></div></main><div class="foot"><button class="btn" data-x="next">Start ${n.k}</button></div></div>`}
async function finish(){micClose();const r={id:X.id,date:new Date().toISOString(),kind:X.kind,title:X.title,lv:X.lv||null,sections:X.sections.map((s,i)=>{const a=X.ans[i]||{};
    if(s.groups||s.total){const d=s.parts.flatMap(p=>p.groups.flatMap(g=>g.items.map(q=>({id:q.id,v:a[q.n]||'',ok:right(ITEMS.get(q.id),a[q.n])}))));const raw=d.filter(x=>x.ok).length;return{k:s.k,raw,max:s.total,band:s.total===40?band(s.k,raw):null,d}}
    if(s.k==='Writing')return{k:s.k,tasks:s.parts.map((p,j)=>({name:p.name,task:p.task,text:p.text,min:p.min,a:a[j]||''})),band:null};
    return{k:s.k,parts:s.parts.map(p=>({name:p.name,qs:p.qs||[p.cue.t]})),recs:(X.recs||[]).filter(z=>z[1]===i),band:null}})};
  D.results.unshift(r);D.results=D.results.slice(0,60);
  for(const s of r.sections)for(const q of s.d||[]){D.mistakes=D.mistakes.filter(m=>m!==q.id);if(!q.ok)D.mistakes.unshift(q.id)}
  D.mistakes=D.mistakes.slice(0,200);
  if(X.kind==='level'&&X.sections.length>1){const o=r.sections.filter(s=>s.max),sc=o.reduce((q,s)=>q+s.raw,0)/o.reduce((q,s)=>q+s.max,0);r.pct=Math.round(sc*100);if(sc>=.75)(D.passes[X.lv]??=[]).push(r.pct)}
  D.exam=null;if(X.kind==='level')did('drill');X=null;did('exam');save();recPrune(D.results.filter(z=>z.sections.some(s=>s.recs?.length)).slice(0,5).map(z=>z.id));done(r)}

// ---- events
document.addEventListener('click',e=>{if(!X||!app.contains(e.target))return;const b=e.target.closest('button,mark');if(!b)return;const d=b.dataset;
  if(b.tagName==='MARK'){const k=X.si+'.'+X.pi,[p,s]=d.h.split('.').map(Number);X.hl[k]=X.hl[k].filter(h=>!(h[0]===p&&h[1]===s));save();return draw(1)}
  if(d.n){const v=A()[d.n]===d.v?'':d.v;b.closest('.q').querySelectorAll('[data-v]').forEach(z=>z.setAttribute('aria-pressed',z===b&&v!==''));return set(d.n,v)}
  if(d.tab){X.tab=+d.tab;return draw()}if(d.pi){X.pi=+d.pi;if(Pt().paras)X.tab=0;return draw()}if(d.go)return jump(X.pi,d.go);
  switch(d.x){case'submit':return submitSheet();case'quit':return askQuit();case'next':X.si++;return enter();
    case'talk':run++;hush();X.Sp.ph='talk';X.Sp.left=Pt().limit;return speak(run);
    case'nq':{b.disabled=true;run++;const my=run;keep(X.Sp.q).then(()=>{if(my===run&&X)nextQ()});return}
    case'aa':{const s=esheet(`<h2>Text size</h2>${seg(['Normal','Large','Largest'],D.size,'z')}<h2>Colours</h2>${seg(['Light','Dark'],document.documentElement.dataset.theme==='dark'?1:0,'c')}`);s.onclick=v=>{const t=v.target.closest('button');if(v.target===s)s.remove();if(!t)return;if(t.dataset.z)D.size=+t.dataset.z;if(t.dataset.c)D.theme=t.dataset.c==='1'?'dark':'light';save();applyTheme();t.parentNode.querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q===t));};return}
    case'note':{const s=esheet(`<h2>Notes</h2><textarea class="in" rows="8" aria-label="Notes" spellcheck="false">${esc(X.note)}</textarea><button class="btn">Done</button>`);s.querySelector('textarea').oninput=v=>{X.note=v.target.value;save()};s.querySelector('.btn').onclick=()=>s.remove();return}}});
document.addEventListener('input',e=>{if(!X||!app.contains(e.target))return;const t=e.target;if(t.classList.contains('gap'))set(t.dataset.n,t.value.trim());else if(t.classList.contains('wr')){A()[X.pi]=t.value;$('#wc').textContent=words(t.value)+' words';save()}else if(t.id==='sn'){X.note=t.value;save()}});
document.addEventListener('selectionchange',()=>{if(!X)return;const s=getSelection(),p=s.rangeCount&&!s.isCollapsed?s.anchorNode.parentElement?.closest('.passage p'):null;$('.hlb')?.remove();if(!p||!app.contains(p))return;
  const span=p.querySelector('span'),r=s.getRangeAt(0);const at=(n,o)=>{const q=document.createRange();q.selectNodeContents(span);try{q.setEnd(n,o)}catch{return 0}return q.toString().length};
  const full=span.textContent.length;let a=span.contains(r.startContainer)?at(r.startContainer,r.startOffset):0,b=span.contains(r.endContainer)?at(r.endContainer,r.endOffset):full;if(b<=a)return;
  const h=document.createElement('button');h.className='hlb';h.textContent='Highlight';h.onpointerdown=v=>v.preventDefault();h.onclick=()=>{const k=X.si+'.'+X.pi,pi=+p.dataset.k,l=(X.hl[k]??=[]);const ov=l.filter(z=>z[0]===pi&&z[1]<b&&z[2]>a);for(const z of ov){a=Math.min(a,z[1]);b=Math.max(b,z[2])}X.hl[k]=[...l.filter(z=>!ov.includes(z)),[pi,a,b]];getSelection().removeAllRanges();h.remove();save();draw(1)};document.body.append(h)});

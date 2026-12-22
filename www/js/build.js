// Builds papers from the question pools and marks them.
import {READING} from '../data/reading.js';import {LISTENING} from '../data/listening.js';import {SPEAKING,WRITING} from '../data/speaking.js';import {LEVELS} from '../data/levels.js';import {WORDS} from '../data/words.js';
import {D,save,shuffle} from './core.js';
export const ITEMS=new Map();
const TFN={T:'TRUE',F:'FALSE',N:'NOT GIVEN'},YNN={T:'YES',F:'NO',N:'NOT GIVEN'};
const add=(id,o)=>ITEMS.set(id,{id,...o});
for(const p of READING){const src={sec:'Reading',title:p.title,paras:p.paras,pid:p.id};
  (p.tf||p.yn).forEach((x,i)=>add(`${p.id}.tf.${i}`,{...src,type:p.tf?'tf':'yn',q:x[0],o:Object.values(p.tf?TFN:YNN),a:(p.tf?TFN:YNN)[x[1]]}));
  p.gap.forEach((x,i)=>add(`${p.id}.gap.${i}`,{...src,type:'gap',q:x[0],a:x.slice(1)}));
  p.mc.forEach((x,i)=>add(`${p.id}.mc.${i}`,{...src,type:'mc',q:x[0],o:x[1],a:x[1][0]}));
  p.info.forEach((x,i)=>add(`${p.id}.info.${i}`,{...src,type:'info',q:x[0],o:p.paras.map((_,k)=>'ABCDEFGH'[k]),a:x[1]}));
  p.heads.forEach((h,i)=>add(`${p.id}.head.${i}`,{...src,type:'head',q:'Paragraph '+'ABCDEFGH'[i],o:[...p.heads,...p.extra],a:h}));}
for(const p of LISTENING)p.groups.forEach((g,gi)=>g.items.forEach((x,i)=>add(`${p.id}.${gi}.${i}`,{sec:'Listening',title:p.title,script:p.script,pid:p.id,type:g.type,q:x[0],...(g.type==='gap'?{a:x.slice(1)}:g.type==='mc'?{o:x[1],a:x[1][0]}:{o:g.opts,a:g.opts[x[1]],fixed:g.fixed})})));
for(const l in LEVELS){for(const[k,sec]of[['r','Reading'],['l','Listening']])LEVELS[l][k].forEach((p,pi)=>p.q.forEach((x,i)=>{const s={sec,lv:l,title:p.title,pid:`${l}.${k}.${pi}`,...(k==='r'?{paras:[p.text]}:{script:p.script})};
    add(`${l}.${k}.${pi}.${i}`,x[1]==='='?{...s,type:'gap',q:x[0],a:x.slice(2)}:Array.isArray(x[1])?{...s,type:x[1].includes('True')?'tf2':'mc',q:x[0],o:x[1].includes('True')?['True','False']:x[1],a:x[1][0]}:{...s,type:'tf',q:x[0],o:p.q.some(y=>y[1]==='N')?Object.values(TFN):['TRUE','FALSE'],a:TFN[x[1]]})}));
  LEVELS[l].g.forEach((x,i)=>add(`${l}.g.${i}`,{sec:'Language',lv:l,type:'mc',q:x[0],o:x[1],a:x[1][0]}));
  WORDS[l].forEach((w,i)=>add(`${l}.w.${i}`,{sec:'Language',lv:l,type:'mc',vocab:true,q:`Which word means “${w[1]}”?`,o:null,a:w[0],pool:WORDS[l].map(z=>z[0])}))}
export const TYPES={tf:'True, False, Not Given',yn:'Yes, No, Not Given',head:'Matching headings',info:'Matching information',gap:'Sentence completion',mc:'Multiple choice',match:'Matching',tf2:'True or False'};
const seen=id=>D.seen[id]||0;
const least=(a,f=x=>x)=>shuffle(a).sort((x,y)=>seen(f(x))-seen(f(y)))[0];
export const take=(ids,n)=>{const c=shuffle(ids).sort((a,b)=>seen(a)-seen(b)).slice(0,n);return ids.filter(x=>c.includes(x))};
export const mark=ids=>{ids.forEach(i=>D.seen[i]=seen(i)+1);save()};
const idsOf=(pfx)=>[...ITEMS.keys()].filter(k=>k.startsWith(pfx+'.'));
// options as shown for one attempt; True/False style and A–G style keep their order
export function opts(it){if(it.vocab)return shuffle([it.a,...shuffle(it.pool.filter(w=>w!==it.a)).slice(0,3)]);if(!it.o)return null;return it.type==='mc'||it.type==='head'||(it.type==='match'&&!it.fixed)?shuffle(it.o):it.o}
const INS={tf:['Do the statements agree with the information in the passage?','TRUE, FALSE or NOT GIVEN'],yn:['Do the statements agree with the views of the writer?','YES, NO or NOT GIVEN'],gap:['Complete the sentences.','ONE WORD ONLY from the passage'],mc:['Choose the correct answer.',''],info:['Which paragraph contains the following information?','You may use any letter more than once'],head:['Choose the correct heading for each paragraph.','There are more headings than you need']};
const group=(type,ids,extra={})=>({type,ins:extra.ins||INS[type],items:ids.map(id=>({id,o:type==='mc'||type==='tf'||type==='yn'||type==='tf2'?opts(ITEMS.get(id)):null})),...(extra.opts?{opts:extra.opts}:{})});
function readingPart(pos,want=null){
  const p=want||least(READING.filter(x=>x.pos===pos),x=>'P.'+x.id),n=pos===3?[5,5,4]:[5,4,4],T=['tf','gap','mc','info','head'];
  let best=null;for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)for(let c=b+1;c<5;c++){const s=[T[a],T[b],T[c]];if(s.includes('info')&&s.includes('head'))continue;
    const pick=shuffle(s).map((t,i)=>[t,take(idsOf(p.id+'.'+t),n[i])]),cost=pick.flatMap(x=>x[1]).reduce((q,i)=>q+seen(i),0)+Math.random()*.9;if(!best||cost<best.cost)best={pick,cost}}
  D.seen['P.'+p.id]=seen('P.'+p.id)+1;
  return{name:'Passage '+pos,title:p.title,paras:p.paras,pid:p.id,groups:best.pick.map(([t,ids])=>{const type=ITEMS.get(ids[0]).type;
    if(t==='head'){const right=ids.map(i=>ITEMS.get(i).a),all=ITEMS.get(ids[0]).o;const rest=shuffle(all.slice(p.heads.length));return group('head',ids,{opts:shuffle([...right,...rest])})}
    if(t==='info')return group('info',shuffle(ids),{opts:ITEMS.get(ids[0]).o});return group(type,ids)})}}
function listeningPart(n){const p=least(LISTENING.filter(x=>x.part===n),x=>'P.'+x.id);D.seen['P.'+p.id]=seen('P.'+p.id)+1;
  return{name:'Part '+n,title:p.title,intro:p.intro,script:p.script,pid:p.id,groups:p.groups.map((g,gi)=>{const ids=take(idsOf(p.id+'.'+gi),g.take);const[a,b]=g.instr.split(/(?<=\.) (?=[A-Z])/);
    if(g.type!=='match')return group(g.type,ids,{ins:[a,b||'']});const o=g.fixed?g.opts:shuffle(g.opts);return group('match',ids,{ins:[a,b||''],opts:o})})}}
function number(s){let n=1;for(const p of s.parts)for(const g of p.groups||[])for(const i of g.items)i.n=n++;s.total=n-1;return s}
const pickOne=(a,k)=>{const x=least(a,z=>k+(z.id||z[0]||z.t));const id=k+(x.id||x[0]||x.t);D.seen[id]=seen(id)+1;return x};
export function section(k,parts=null){
  if(k==='Reading'){const ps=parts||[1,2,3];return number({k,time:ps.length*1200,parts:ps.map(p=>readingPart(p))})}
  if(k==='Listening'){const ps=parts||[1,2,3,4];return number({k,time:0,parts:ps.map(listeningPart)})}
  if(k==='Writing'){const ps=parts||[1,2];return{k,time:ps.reduce((a,p)=>a+(p===1?1200:2400),0),parts:ps.map(p=>({name:'Task '+p,task:pickOne(WRITING['task'+p],'W.').id,min:p===1?150:250}))}}
  const ps=parts||[1,2,3];let cue=null;const s={k,time:0,parts:[]};
  if(ps.includes(1)){const a=pickOne(SPEAKING.part1,'S1.'),b=pickOne(SPEAKING.part1.filter(x=>x!==a),'S1.');s.parts.push({name:'Part 1',n:1,qs:[...a[1],...b[1]],limit:35})}
  if(ps.includes(2)||ps.includes(3))cue=pickOne(SPEAKING.part2,'S2.');
  if(ps.includes(2))s.parts.push({name:'Part 2',n:2,cue:{t:cue.t,p:cue.p,e:cue.e},limit:120});
  if(ps.includes(3))s.parts.push({name:'Part 3',n:3,qs:cue.r,limit:60});return s}
export const LTIME={A1:[8,8,10],A2:[9,8,12],B1:[10,8,15],B2:[12,8,20],C1:[14,9,25],C2:[15,10,30]}, LMIN={A1:30,A2:50,B1:100,B2:180,C1:230,C2:260};
export function levelSection(k,l){const L=LEVELS[l];
  if(k==='Reading'||k==='Listening'){const c=k==='Reading'?'r':'l',p=least(L[c].map((x,i)=>({...x,id:`${l}.${c}.${i}`})),x=>'P.'+x.id);D.seen['P.'+p.id]=seen('P.'+p.id)+1;const ids=idsOf(p.id),g={};for(const i of ids){const y=ITEMS.get(i).type;(g[y==='tf2'?'mc':y]??=[]).push(i)}
    const gs=shuffle(Object.entries(g)).map(([ty,x])=>group(ty,x,{ins:ty==='gap'?['Complete the sentences.','ONE WORD AND/OR A NUMBER']:ty==='tf'?['Does the text say this?',ITEMS.get(x[0]).o.join(', ')]:INS.mc}));
    return number({k,time:k==='Reading'?LTIME[l][0]*60:0,parts:[{name:k==='Reading'?'Text':'Recording',title:p.title,pid:p.id,...(k==='Reading'?{paras:[p.text]}:{script:p.script,intro:''}),groups:gs}]})}
  if(k==='Language')return number({k,time:LTIME[l][1]*60,parts:[{name:'Grammar',groups:[group('mc',shuffle(take(idsOf(l+'.g'),6)))]},{name:'Words',groups:[group('mc',shuffle(take(idsOf(l+'.w'),6)))]}]});
  if(k==='Writing'){const i=pickOne(L.w.map((q,i)=>({id:l+i,q})),'LW.');return{k,time:LTIME[l][2]*60,parts:[{name:'Task',text:i.q,min:LMIN[l]}]}}
  return{k,time:0,parts:[{name:'Interview',n:1,qs:shuffle(L.s),limit:['A1','A2'].includes(l)?40:75}]}}
export function markPaper(sections){for(const s of sections)for(const p of s.parts)for(const g of p.groups||[])for(const i of g.items)D.seen[i.id]=seen(i.id)+1;save()}
const NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12};
export const norm=s=>String(s??'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[£$%.,!?"]/g,'').replace(/-/g,' ').replace(/^\s*(the|a|an)\s+/,'').replace(/\s+/g,' ').trim();
export function right(it,v){if(v==null||v==='')return false;if(it.type!=='gap')return v===it.a;const x=norm(v),y=String(NUM[x]??x);return it.a.some(a=>norm(a)===x||String(NUM[norm(a)]??norm(a))===y)}
export const answerText=it=>Array.isArray(it.a)?it.a[0]:it.a;
const BR=[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5],[2,2],[1,1],[0,0]],BL=[[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[11,4],[8,3.5],[6,3],[4,2.5],[2,2],[1,1],[0,0]];
export const band=(k,raw)=>(k==='Reading'?BR:BL).find(x=>raw>=x[0])[1];
export const round=x=>Math.round(x*2+1e-9)/2;
// sentence that holds a gap answer, chosen by shared words with the question
export function proof(it){if(it.type!=='gap')return null;const src=it.paras?it.paras.flatMap(p=>p.split(/(?<=[.?!])\s+/)):it.script.map(s=>s[1]);const q=new Set(norm(it.q).split(/\W+/).filter(w=>w.length>3));
  const c=src.filter(s=>it.a.some(a=>new RegExp('\\b'+a+'\\b','i').test(s))).map(s=>({s,n:norm(s).split(/\W+/).filter(w=>q.has(w)).length})).sort((a,b)=>b.n-a.n);return c[0]?.s||null}
export const why=it=>it.type==='tf'?{TRUE:'The text says this.',FALSE:'The text says the opposite.','NOT GIVEN':'The text does not say.'}[it.a]:it.type==='yn'?{YES:'The writer agrees.',NO:'The writer disagrees.','NOT GIVEN':'The writer does not say.'}[it.a]:'';
export const task=id=>[...WRITING.task1,...WRITING.task2].find(x=>x.id===id);
export {READING,LISTENING,LEVELS,WORDS,idsOf};

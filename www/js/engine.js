import {BANK} from '../data/placement.js';
// Adaptive scoring. Each level sits one step apart on a difficulty scale; every answer updates
// a probability curve of ability, and the next question is the one that tells us most.
// CUT 2.5: a level starts where someone knows half of its questions
const CUT=2.5, LEVELS=['A1','A2','B1','B2','C1','C2'], SLOPE=1.7, GRID=Array.from({length:91},(_,i)=>-4.5+i*0.1);
const diff=it=>LEVELS.indexOf(it.lv)-2.5;
const lucky=it=>it.o?1/it.o.length:0;
const curve=(th,b)=>1/(1+Math.exp(-SLOPE*(th-b)));
const pRight=(it,th)=>{const c=lucky(it); return c+(1-c)*curve(th,diff(it))};
// r: 1 right, 0 wrong, -1 "I don't know"
const like=(it,r,th)=>r===1?pRight(it,th):r===0?1-pRight(it,th):1-curve(th,diff(it));
function posterior(ans,m=-0.4,sd=1.7){let w=GRID.map(t=>Math.exp(-((t-m)**2)/(2*sd*sd)));
 for(const {it,r} of ans) w=w.map((x,i)=>x*like(it,r,GRID[i])); const S=w.reduce((a,b)=>a+b,0); return w.map(x=>x/S)}
const mean=p=>p.reduce((a,x,i)=>a+x*GRID[i],0);
const bandOf=t=>Math.max(0,Math.min(5,Math.floor(t+CUT)));
const levelProbs=p=>{const o=[0,0,0,0,0,0]; p.forEach((x,i)=>o[bandOf(GRID[i]+1e-9)]+=x); return o};
function info(it,th){const c=lucky(it),P=pRight(it,th),q=curve(th,diff(it)); return SLOPE*SLOPE*((1-P)/P)*((P-c)/(1-c))**2*1||0}
function pick(sec,ans,used,rnd=Math.random){const th=mean(posterior(ans));
 const c=BANK.filter(i=>i.s===sec&&!used.has(i.id)).map(i=>({i,v:info(i,th)})).sort((a,b)=>b.v-a.v).slice(0,4);
 return c.length?c[Math.floor(rnd()*c.length)].i:null}
const PLAN={G:12,R:8,L:8}, EXTRA=6;
const sure=ans=>Math.max(...levelProbs(posterior(ans)))>=0.7;
function result(ans){const p=posterior(ans),th=mean(p),lp=levelProbs(p),k=bandOf(th),d=th+CUT-Math.floor(th+CUT);
 const skill=s=>{const a=ans.filter(x=>x.it.s===s); return a.length?bandOf(mean(posterior(a,th,0.9))):null};
 return {k,level:LEVELS[k],th,conf:lp[k],near:d>0.75&&k<5?LEVELS[k+1]:d<0.25&&k>0?LEVELS[k-1]:null,skills:{G:skill('G'),R:skill('R'),L:skill('L')}}}

export {LEVELS,PLAN,EXTRA,pick,sure,result};

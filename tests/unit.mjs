import assert from 'node:assert';
globalThis.localStorage={getItem:()=>null,setItem(){}};globalThis.matchMedia=()=>({matches:false});
const {D}=await import('../www/js/core.js');const B=await import('../www/js/build.js');
let repeat=[];
for(let run=0;run<300;run++){D.seen={};let prev=null;for(let a=0;a<4;a++){
  const s=[B.section('Listening'),B.section('Reading')];for(const x of s){assert.equal(x.total,40,x.k);const ids=x.parts.flatMap(p=>p.groups.flatMap(g=>g.items.map(i=>i.id)));assert.equal(new Set(ids).size,40);
    for(const p of x.parts)for(const g of p.groups)for(const i of g.items){const it=B.ITEMS.get(i.id);assert(it);assert(B.right(it,B.answerText(it)),i.id);const o=i.o||g.opts;if(it.type!=='gap'){assert(o.includes(it.a),i.id+' option missing');assert.equal(new Set(o).size,o.length)}}}
  const ids=s.flatMap(x=>x.parts.flatMap(p=>p.groups.flatMap(g=>g.items.map(i=>i.id))));if(prev)repeat[a]=(repeat[a]||0)+ids.filter(i=>prev.has(i)).length/80;prev=new Set(ids);B.markPaper(s)}}
console.log('share of questions repeated from the paper before:',repeat.slice(1).map(x=>(x/3).toFixed(0)+'%').join(', '));
// same passage again
D.seen={};let same=[];for(let r=0;r<300;r++){D.seen={};const f=B.section('Reading');B.markPaper([f]);const g=B.section('Reading');B.markPaper([g]);const h=B.section('Reading');const F=new Set(f.parts.flatMap(p=>p.groups.flatMap(x=>x.items.map(i=>i.id))));const H=h.parts.flatMap(p=>p.groups.flatMap(x=>x.items.map(i=>i.id)));same.push(H.filter(i=>F.has(i)).length)}
console.log('third Reading paper (passages return): questions already seen, average',(same.reduce((a,b)=>a+b)/300).toFixed(1),'of 40');
for(const l of ['A1','A2','B1','B2','C1','C2'])for(const k of ['Listening','Reading','Language','Writing','Speaking'])for(let i=0;i<20;i++){const s=B.levelSection(k,l);for(const p of s.parts)for(const g of p.groups||[])for(const i of g.items){const it=B.ITEMS.get(i.id);if(it.type!=='gap')assert((i.o||g.opts).includes(it.a),i.id)}}
assert(B.right(B.ITEMS.get('bikes.0.2'),'Four')&&B.right(B.ITEMS.get('bikes.0.3'),'£18')&&B.right(B.ITEMS.get('bikes.0.0'),' MARSDEN ')&&!B.right(B.ITEMS.get('bikes.0.0'),'Marsdon'));
assert.equal(B.band('Reading',25),6);assert.equal(B.band('Listening',29),6.5);assert.equal(B.round(6.25),6.5);assert.equal(B.round(6.75),7);assert.equal(B.round(6.1),6);
let noProof=[...B.ITEMS.values()].filter(i=>i.type==='gap'&&!B.proof(i)).map(i=>i.id);console.log('items',B.ITEMS.size,'gap answers without a quoted line:',noProof.join(' '));
console.log('unit tests passed');

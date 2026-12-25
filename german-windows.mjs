// Preview Panel: overlapping windows against the checker's separate blocks (#215)
//   node german-windows.mjs <repository root> <corpus folder, see german-calibration.mjs>
// Give a copy of the repository whose lang-check.mjs also puts passageText into each entry of passages (one word added to passages.push).
import { resolve } from 'node:path'; const [ROOT, CORPUS] = process.argv.slice(2).map(p => resolve(p));
const { checkText, detect } = await import(ROOT + '/playmaking/opera/shared/lang-check/lang-check.mjs');
import fs from 'node:fs'; import {execSync} from 'node:child_process'; import zlib from 'node:zlib';
const ls=c=>execSync(c,{encoding:'utf8',maxBuffer:1e8}).trim().split('\n').filter(Boolean), wc=s=>s.split(/\s+/).filter(t=>/\p{L}/u.test(t)).length;
const clean=s=>s.replace(/[*_`<>\[\]|#\\~&]/g,' ').replace(/https?:\S+/g,' ').replace(/\s+/g,' ').trim();
const X=CORPUS+'/x-';
const fort=ls(`ls ${X}fortunes*/usr/share/games/fortunes/de/* | grep -v '\\.dat$\\|\\.u8$'`).filter(f=>/(anekdoten|kinderzitate|zitate|gedichte|stilblueten|regeln|wusstensie|sprueche|unfug|hauptgericht|letzteworte)$/.test(f)).flatMap(f=>{const b=fs.readFileSync(f);let t=b.toString('utf8');if(t.includes('\uFFFD'))t=b.toString('latin1');return t.split(/^%$/m).flatMap(q=>q.split(/\n\s*\n/)).map(q=>q.replace(/^\s*--.*$/gm,''));}).map(clean);
const man=l=>ls(`find ${X}manpages-${l}* -name '*.gz' -path '*man[1-8]*' -type f | sort | head -900`).flatMap(f=>{const t=zlib.gunzipSync(fs.readFileSync(f)).toString('utf8');const out=[];let cur=[];for(const line of t.split('\n')){if(/^[.']/.test(line)){out.push(cur.join(' '));cur=[];}else cur.push(line.replace(/\\f[A-Z]|\\f\([A-Z]+|\\[&%:,]/g,'').replace(/\\-/g,'-').replace(/\\\(..|\\\[..\]/g,' '));}out.push(cur.join(' '));return out;}).map(clean).filter(p=>(p.match(/\b(der|die|das|und|nicht|wird|og|det|er|ikke|en|til|af)\b/g)||[]).length>=3);
const eng=ls(`cd ${ROOT} && git ls-files 'playmaking/**/*.md' 'delivery/*.md' '*.md' | grep -vi 'toelt\\|tolt\\|lang-check' | sort -u`).flatMap(f=>fs.readFileSync(ROOT+'/'+f,'utf8').replace(/^```[\s\S]*?^```/gm,'').split(/\n\s*\n/)).filter(p=>!/^[|#-]/.test(p.trim())).map(p=>clean(p.replace(/\]\([^)]*\)/g,']'))).filter(p=>(p.match(/\b(the|and|of|is|to|a)\b/gi)||[]).length>=3);
const cap=(a,n)=>{a=[...new Set(a)].filter(p=>/[.!?]$/.test(p)&&wc(p)>=15);const k=Math.max(1,a.length/n);return a.filter((_,i)=>Math.floor(i/k)!==Math.floor((i-1)/k)||i===0);};
const buckets=[[15,20],[20,30],[30,45],[45,60],[60,90],[90,400]];
const split=(t,min)=>{const w=t.split(/\s+/).filter(x=>/\p{L}/u.test(x));if(w.length<min)return[t];const c=Math.max(1,Math.round(w.length/20));return Array.from({length:c},(_,i)=>w.slice(Math.round(i*w.length/c),Math.round((i+1)*w.length/c)).join(' '));};
const parts=(t,min)=>{const w=t.split(/\s+/).filter(x=>/\p{L}/u.test(x));if(w.length<min)return[t];const c=Math.max(2,Math.round(w.length/20));return Array.from({length:c},(_,i)=>w.slice(Math.round(i*w.length/c),Math.round((i+1)*w.length/c)).join(' '));};
const sets={de:cap(fort,2500),deMan:cap(man('de'),2500),da:cap(man('da'),2500),en:cap(eng,2500)}, L={de:'de',deMan:'de',da:'da',en:'en'};

const {francAll}=await import(ROOT+'/playmaking/opera/shared/lang-check/node_modules/franc/index.js');

const W=t=>t.split(/\s+/).filter(x=>/\p{L}/u.test(x)), M=.1;
const win=(w,z,step)=>{if(w.length<=z)return[w.join(' ')];const o=[];let i=0;for(;i+z<w.length;i+=step)o.push(w.slice(i,i+z).join(' '));o.push(w.slice(-z).join(' '));return o;};
const cuts={'blocks ~20':t=>parts(t,30)};for(const [z,st] of [[10,2],[12,3],[15,5],[20,5],[20,1],[25,5],[30,5],[40,10]])cuts['window '+z+' step '+st]=t=>win(W(t),z,st);
const judge=(P,l,r)=>P.some(d=>d.margin>M&&d.language!==l)?'FAIL':P.some(d=>r==='now'?d.margin<=M:d.language!==l)?'UNKNOWN':'PASS';
const cnt=(docs,l,r)=>{const c={PASS:0,UNKNOWN:0,FAIL:0};for(const [P,x] of docs)c[judge(P,x,r)]++;return ['PASS','UNKNOWN','FAIL'].map(k=>(100*c[k]/docs.length).toFixed(1)).join('/');};
const mixes=[];for(const [host,guest] of [['de','en'],['de','da'],['deMan','en'],['da','de'],['en','de']])for(const [lo,hi] of [[8,12],[15,20],[25,30]]){const D=[];for(let i=0;D.length<1000&&i<100000;i++){const g=W(sets[guest][(i*7919)%sets[guest].length]),h=W(sets[host][(i*104729+3)%sets[host].length]);const e=lo+i%(hi-lo+1);if(g.length<e||h.length<20)continue;const H=h.slice(0,60),at=(i*31)%(H.length+1);D.push([[...H.slice(0,at),...g.slice(0,e),...H.slice(at)].join(' '),L[host]]);}mixes.push([guest+' '+lo+'-'+hi+' in '+host,D]);}
const files=ls(`cd ${ROOT} && git ls-files 'plays/room-tone/*.md' 'plays/the-last-turn/*.md' 'playmaking/opera/skills/**/*.md' | grep -vi 'toelt\\|tolt'`).map(f=>{let t=fs.readFileSync(ROOT+'/'+f,'utf8');t=/^---\n/.test(t)?t.replace(/^---\n(language:.*\n)?/,'---\nlanguage: en\n'):'---\nlanguage: en\n---\n\n'+t;return checkText(t,{details:true,path:f}).passages.map(p=>p.passageText).filter(t=>W(t).length>=15);}).filter(x=>x.length);
const memo=new Map(),det=t=>{let d=memo.get(t);if(!d)memo.set(t,d=detect(t));return d;};
console.log('PASS/UNKNOWN/FAIL in %; clean rows want PASS, mixed rows want FAIL or UNKNOWN');
for(const [n,c] of Object.entries(cuts)){memo.clear();const cut=t=>c(t).map(det);
 const pp=Object.fromEntries(Object.entries(sets).map(([k,S])=>[k,S.map(cut)]));
 const docs=k=>{const o=[];for(let i=0;i+20<=pp[k].length;i+=5)o.push([pp[k].slice(i,i+20).flat(),L[k]]);return o;};
 const rf=files.map(f=>[f.flatMap(cut),'en']);
 const mx=mixes.map(([a,D])=>[a,D.map(([t,l])=>[cut(t),l])]);
 for(const r of n==='blocks ~20'?['now','proposed']:['proposed']){console.log('\n## '+n+' '+r);console.log('  clean paragraphs: '+Object.keys(sets).map(k=>k+' '+cnt(pp[k].map(P=>[P,L[k]]),0,r)).join(' | '));console.log('  clean 20-paragraph texts: '+Object.keys(sets).map(k=>k+' '+cnt(docs(k),0,r)).join(' | '));console.log('  repository files ('+files.length+'): '+cnt(rf,0,r));console.log('  hidden: '+mx.map(([a,D])=>a+' '+cnt(D,0,r)).join(' | '));}
}

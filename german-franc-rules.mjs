// Preview Panel: five ways to read franc's scores, compared on clean prose, hidden foreign passages and this repository's files (#215)
//   node german-franc-rules.mjs <repository root with the checker> <corpus folder, see german-calibration.mjs>
// The corpus folder holds Ubuntu packages, each unpacked with dpkg-deb -x into x-<package file>: fortunes-de 0.38-1, manpages-de and
// manpages-da 4.29.1-1. Nothing from them is stored here. The Last Tölt is left out of the English set.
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

const pct=(a,b)=>(100*a/b).toFixed(1)+'%';
// a rule maps part results (declared language w) to PASS / UNKNOWN / FAIL
const verdict={
 'now: 0.1, any uncertain part':(P,w)=>P.some(d=>d.reliable&&d.language!==w)?'FAIL':P.some(d=>!d.reliable)?'UNKNOWN':'PASS',
 'A: margin 0.05':(P,w)=>P.some(d=>d.margin>.05&&d.language!==w)?'FAIL':P.some(d=>d.margin<=.05)?'UNKNOWN':'PASS',
 'B: margin 0.03':(P,w)=>P.some(d=>d.margin>.03&&d.language!==w)?'FAIL':P.some(d=>d.margin<=.03)?'UNKNOWN':'PASS',
 'C: accept when declared is first, 0.1 only to fail':(P,w)=>P.some(d=>d.reliable&&d.language!==w)?'FAIL':P.some(d=>d.language!==w)?'UNKNOWN':'PASS',
 'D: declared first by 0.03, 0.1 to fail':(P,w)=>P.some(d=>d.reliable&&d.language!==w)?'FAIL':P.some(d=>d.language!==w||d.margin<=.03)?'UNKNOWN':'PASS',
};
// documents: 40 consecutive passages of one language, clean, or with one foreign passage of about n words
const pp=Object.fromEntries(Object.entries(sets).map(([k,S])=>[k,S.map(t=>parts(t,30).map(detect))]));
const run=(name,docs)=>{for(const [r,f] of Object.entries(verdict)){const c={PASS:0,UNKNOWN:0,FAIL:0};for(const [P,w] of docs)c[f(P,w)]++;console.log(name,'|',r,'|',Object.entries(c).map(([a,b])=>a+' '+pct(b,docs.length)).join(' '));}};
const docs=(k,n)=>{const o=[];for(let i=0;i+n<=pp[k].length;i+=Math.max(1,Math.floor(n/4)))o.push([pp[k].slice(i,i+n).flat(),L[k]]);return o;};
for(const k of ['de','deMan','da','en'])run('clean '+k+' 20 paragraphs',docs(k,20));
// foreign passage inside the paragraph: silent miss measured on that paragraph
const W=t=>t.split(/\s+/).filter(x=>/\p{L}/u.test(x));
for(const [host,guest] of [['de','en'],['de','da'],['en','de'],['da','de']])for(const [lo,hi] of [[15,20],[25,30]]){const D=[];for(let i=0;D.length<2000&&i<100000;i++){const g=W(sets[guest][(i*7919)%sets[guest].length]),h=W(sets[host][(i*104729+3)%sets[host].length]);const e=lo+i%(hi-lo+1);if(g.length<e||h.length<20)continue;const G=g.slice(0,e),H=h.slice(0,60),at=(i*31)%(H.length+1);D.push([parts([...H.slice(0,at),...G,...H.slice(at)].join(' '),30).map(detect),L[host]]);}run('hidden '+guest+' '+lo+'-'+hi+' words inside a '+host+' paragraph (PASS = missed)',D);}
// a whole foreign paragraph
for(const [host,guest] of [['de','en'],['de','da'],['en','de'],['da','de'],['en','da']])run('whole '+guest+' paragraph declared '+host+' (PASS = missed)',pp[guest].map(P=>[P,L[host]]));
// repository files through checkText with parts
const R={};for(const f of ls("cd "+ROOT+" && git ls-files 'plays/room-tone/*.md' 'plays/the-last-turn/*.md' 'playmaking/opera/skills/**/*.md' | grep -vi 'toelt\\|tolt'")){let t=fs.readFileSync(ROOT+'/'+f,'utf8');t=/^---\n/.test(t)?t.replace(/^---\n(language:.*\n)?/,'---\nlanguage: en\n'):'---\nlanguage: en\n---\n\n'+t;const r=checkText(t,{details:true,path:f});const P=r.passages.flatMap(p=>p.parts??[p]).filter(p=>p.margin!=null).map(p=>({language:p.detected,margin:p.margin,reliable:p.margin>.1}));if(!P.length){(R.none??=0);R.none++;}for(const [n,v] of Object.entries(verdict)){R[n]??={};const x=P.length?v(P,'en'):'UNKNOWN';R[n][x]=(R[n][x]??0)+1;}}
console.log('repository English files',JSON.stringify(R,null,1));

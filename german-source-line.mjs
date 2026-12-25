// Preview Panel: how often the fixed Source: line changes the detection result of a clean German or Danish Play (#215, #241).
//   node german-source-line.mjs <repository root> <corpus folder, see german-calibration.mjs> [root of a copy that leaves the Source line out of detection]
import { resolve } from 'node:path'; const [ROOT, CORPUS] = process.argv.slice(2).map(p => resolve(p));
const { checkText, detect } = await import(ROOT + '/playmaking/opera/shared/lang-check/lang-check.mjs');
import fs from 'node:fs'; import {execSync} from 'node:child_process'; import zlib from 'node:zlib';
const ls=c=>execSync(c,{encoding:'utf8',maxBuffer:1e8}).trim().split('\n').filter(Boolean), wc=s=>s.split(/\s+/).filter(t=>/\p{L}/u.test(t)).length;
const clean=s=>s.replace(/[*_`<>\[\]|#\\~&]/g,' ').replace(/https?:\S+/g,' ').replace(/\s+/g,' ').trim();
const X=CORPUS+'/x-';
const fort=ls(`ls ${X}fortunes*/usr/share/games/fortunes/de/* | grep -v '\\.dat$\\|\\.u8$'`).filter(f=>/(anekdoten|kinderzitate|zitate|gedichte|stilblueten|regeln|wusstensie|sprueche|unfug|hauptgericht|letzteworte)$/.test(f)).flatMap(f=>{const b=fs.readFileSync(f);let t=b.toString('utf8');if(t.includes('\uFFFD'))t=b.toString('latin1');return t.split(/^%$/m).flatMap(q=>q.split(/\n\s*\n/)).map(q=>q.replace(/^\s*--.*$/gm,''));}).map(clean);
const man=l=>ls(`find ${X}manpages-${l}* -name '*.gz' -path '*man[1-8]*' -type f | sort | head -900`).flatMap(f=>{const t=zlib.gunzipSync(fs.readFileSync(f)).toString('utf8');const out=[];let cur=[];for(const line of t.split('\n')){if(/^[.']/.test(line)){out.push(cur.join(' '));cur=[];}else cur.push(line.replace(/\\f[A-Z]|\\f\([A-Z]+|\\[&%:,]/g,'').replace(/\\-/g,'-').replace(/\\\(..|\\\[..\]/g,' '));}out.push(cur.join(' '));return out;}).map(clean).filter(p=>(p.match(/\b(der|die|das|und|nicht|wird|og|det|er|ikke|en|til|af)\b/g)||[]).length>=3);
const eng=ls(`cd ${ROOT} && git ls-files 'playmaking/**/*.md' 'delivery/*.md' '*.md' | grep -vi 'toelt\\|tolt\\|lang-check' | sort -u`).flatMap(f=>fs.readFileSync('/tmp/lc7/'+f,'utf8').replace(/^```[\s\S]*?^```/gm,'').split(/\n\s*\n/)).filter(p=>!/^[|#-]/.test(p.trim())).map(p=>clean(p.replace(/\]\([^)]*\)/g,']'))).filter(p=>(p.match(/\b(the|and|of|is|to|a)\b/gi)||[]).length>=3);
const cap=(a,n)=>{a=[...new Set(a)].filter(p=>/[.!?]$/.test(p)&&wc(p)>=15);const k=Math.max(1,a.length/n);return a.filter((_,i)=>Math.floor(i/k)!==Math.floor((i-1)/k)||i===0);};
const buckets=[[15,20],[20,30],[30,45],[45,60],[60,90],[90,400]];
const split=(t,min)=>{const w=t.split(/\s+/).filter(x=>/\p{L}/u.test(x));if(w.length<min)return[t];const c=Math.max(1,Math.round(w.length/20));return Array.from({length:c},(_,i)=>w.slice(Math.round(i*w.length/c),Math.round((i+1)*w.length/c)).join(' '));};
const parts=(t,min)=>{const w=t.split(/\s+/).filter(x=>/\p{L}/u.test(x));if(w.length<min)return[t];const c=Math.max(2,Math.round(w.length/20));return Array.from({length:c},(_,i)=>w.slice(Math.round(i*w.length/c),Math.round((i+1)*w.length/c)).join(' '));};
const sets={de:cap(fort,2500),deMan:cap(man('de'),2500),da:cap(man('da'),2500),en:cap(eng,2500)}, L={de:'de',deMan:'de',da:'da',en:'en'};

const {francAll}=await import(ROOT+'/playmaking/opera/shared/lang-check/node_modules/franc/index.js');

const W=t=>t.split(/\s+/).filter(x=>/\p{L}/u.test(x)), M=.1;
const win=(w,z,step)=>{if(w.length<=z)return[w.join(' ')];const o=[];let i=0;for(;i+z<w.length;i+=step)o.push(w.slice(i,i+z).join(' '));o.push(w.slice(-z).join(' '));return o;};


const {checkText:masked}=await import(resolve(process.argv[4] ?? process.argv[2]) + '/playmaking/opera/shared/lang-check/lang-check.mjs');
const sb='---\nlore: 1\nlanguage: de\n---\n\n## Origin\n\nLanguage: en; Edition: London, 1812\n';
const lines={'Source: original work':'Source: original work','adaptation, English title of 6 words':'Source: [The Tale of the Juniper Tree](sourcebook.md#origin)','adaptation, English title of 12 words':'Source: [The Strange Case of the Lamplighter and the Girl from the Harbour](sourcebook.md#origin)'};
const cnt=a=>{const c={PASS:0,UNKNOWN:0,FAIL:0};for(const x of a)c[x]++;return ['PASS','UNKNOWN','FAIL'].map(k=>(100*c[k]/a.length).toFixed(1)).join('/');};
for(const k of ['de','deMan','da'])for(const [n,l] of Object.entries(lines)){const S=sets[k].slice(0,600);const f=(chk,cut)=>cnt(S.map(t=>chk('---\ntype: play\nlanguage: '+L[k]+'\n---\n\n## Estate\n\n'+l+'\n\n## Name\n\n'+(k==='da'?'Gryden':'Der Topf')+'\n\n## Arc\n\n'+(cut?W(t).slice(0,14).join(' '):t)+'\n',{resolveSourcebook:()=>sb}).detection));
console.log(k,'|',n,'| Play with one paragraph: now',f(checkText),'masked',f(masked),'| with only 14 words of prose: now',f(checkText,1),'masked',f(masked,1));}

// Stand-in for the Messages API on this machine, after isolation-standin/standin-server.mjs. It answers every request with fixed words. No model is reached.
// The first answer of each session has a line before the JSON object, as the real model wrote on 28 December 2026.
// node standin-server.mjs <port> <request log>
import http from 'node:http'; import { appendFileSync } from 'node:fs';
const [port = '18999', log = 'requests.jsonl'] = process.argv.slice(2);
http.createServer((q,s)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{
 appendFileSync(log,JSON.stringify({u:q.method+' '+q.url,b})+'\n');
 if(!q.url.startsWith('/v1/messages')||q.url.includes('count_tokens')){s.writeHead(200,{'content-type':'application/json'});return s.end('{"input_tokens":10}')}
 const r=JSON.parse(b); let last='';for(const m of r.messages) if(m.role==='user'){const c=typeof m.content==='string'?[{type:'text',text:m.content}]:m.content;for(const x of c) if(x.type==='text'&&/^\s*\{/.test(x.text)) last=x.text}
 let out='Hello.'; try{const j=JSON.parse(last); const a={public_speech:'',shown_props:[],private_beat:null,close_session:false};
  if(j.seat==='director'){a.target='both'; if(j.opening_prompt!==undefined) a.public_speech=j.opening_prompt;} else a.public_speech='Line '+j.turn; out=JSON.stringify(a); if(!r.messages.some(m=>m.role==='assistant')) out='A LINE BEFORE THE ANSWER.\n\n'+out}catch{}
 const id='msg_'+Date.now()+Math.random().toString(36).slice(2); const ev=[
 ['message_start',{message:{id,type:'message',role:'assistant',model:r.model,content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:10,output_tokens:1}}}],
 ['content_block_start',{index:0,content_block:{type:'text',text:''}}],['content_block_delta',{index:0,delta:{type:'text_delta',text:out}}],['content_block_stop',{index:0}],
 ['message_delta',{delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:20}}],['message_stop',{}]];
 if(r.stream){s.writeHead(200,{'content-type':'text/event-stream'});for(const [t,d] of ev)s.write(`event: ${t}\ndata: ${JSON.stringify({type:t,...d})}\n\n`);s.end()}
 else{s.writeHead(200,{'content-type':'application/json'});s.end(JSON.stringify({...ev[0][1].message,content:[{type:'text',text:out}],stop_reason:'end_turn'}))}
})}).listen(Number(port),'127.0.0.1');

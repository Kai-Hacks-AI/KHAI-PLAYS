// Stand-in for the Messages API on this machine, after isolation-standin/standin-server.mjs. It answers every request with fixed words. No model is reached.
// It answers in every form that a real performer has used or may use: plain text with a line beside the role (contributions 1 and 2), the
// JSON form with a line before it (3) and alone (4), and plain text for the rest. Contribution 8 says that the scene may end.
// node standin-server.mjs <port> <request log>
import http from 'node:http'; import { appendFileSync } from 'node:fs';
const [port = '18999', log = 'requests.jsonl'] = process.argv.slice(2);
http.createServer((q,s)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{
 appendFileSync(log,JSON.stringify({u:q.method+' '+q.url,b})+'\n');
 if(!q.url.startsWith('/v1/messages')||q.url.includes('count_tokens')){s.writeHead(200,{'content-type':'application/json'});return s.end('{"input_tokens":10}')}
 const r=JSON.parse(b); let last='';for(const m of r.messages) if(m.role==='user'){const c=typeof m.content==='string'?[{type:'text',text:m.content}]:m.content;for(const x of c) if(x.type==='text'&&/^Contribution \d+ is yours\./.test(x.text)) last=x.text}
 let out='Hello.'; const n=Number(/^Contribution (\d+)/.exec(last)?.[1]);
 if(n){const line=`[nods] Line ${n}`; const form=JSON.stringify({public_speech:line,shown_props:[],private_beat:null,close_session:false});
  out=n<3?`// A LINE BESIDE THE ROLE.\n\n${line}`:n===3?`A LINE BESIDE THE ROLE.\n\n${form}`:n===4?form:n===8?`${line}\n\n[END]`:line}
 const id='msg_'+Date.now()+Math.random().toString(36).slice(2); const ev=[
 ['message_start',{message:{id,type:'message',role:'assistant',model:r.model,content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:10,output_tokens:1}}}],
 ['content_block_start',{index:0,content_block:{type:'text',text:''}}],['content_block_delta',{index:0,delta:{type:'text_delta',text:out}}],['content_block_stop',{index:0}],
 ['message_delta',{delta:{stop_reason:'end_turn',stop_sequence:null},usage:{output_tokens:20}}],['message_stop',{}]];
 if(r.stream){s.writeHead(200,{'content-type':'text/event-stream'});for(const [t,d] of ev)s.write(`event: ${t}\ndata: ${JSON.stringify({type:t,...d})}\n\n`);s.end()}
 else{s.writeHead(200,{'content-type':'application/json'});s.end(JSON.stringify({...ev[0][1].message,content:[{type:'text',text:out}],stop_reason:'end_turn'}))}
})}).listen(Number(port),'127.0.0.1');

/* Local-only classroom storage for the replicated exercises. */
(function(){
const memory=new Map();
const read=(key,fallback)=>{try{return JSON.parse(sessionStorage.getItem(key))??memory.get(key)??fallback}catch{return memory.get(key)??fallback}};
const write=(key,value)=>{memory.set(key,value);try{sessionStorage.setItem(key,JSON.stringify(value))}catch{}};
const aiKey='procurement-sample-ai-board-v1',auditKey='procurement-sample-audit-board-v1';
const response=body=>({ok:true,status:200,json:async()=>body});
window.localFetch=async function(url,options={}){
 const u=new URL(url,location.href),method=(options.method||'GET').toUpperCase();
 if(u.hostname==='itpf-live-responses.ukrsedo-e2e.workers.dev'){
  let records=read(aiKey,[]);
  if(method==='POST'){let p=JSON.parse(options.body);records.push({responseId:p.responseId,response:p.response,submittedAt:new Date().toISOString()});write(aiKey,records)}
  return response({success:true,responses:records});
 }
 if(u.hostname==='supplier-evaluation-sync.ukrsedo-e2e.workers.dev'){
  let groups=read(auditKey,{}),m=u.pathname.match(/^\/api\/groups\/(\d+)$/);
  if(m&&method==='PUT'){let data=JSON.parse(options.body).data;groups[m[1]]={group:Number(m[1]),data,updatedAt:new Date().toISOString()};write(auditKey,groups)}
  if(m&&method==='DELETE'){delete groups[m[1]];write(auditKey,groups)}
  return response({groups:Object.values(groups)});
 }
 throw Error('External requests are disabled in this sample');
};
})();

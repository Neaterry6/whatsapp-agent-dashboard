// Tiny dashboard server: status, recent logs, tool toggles, setup checklist.
// Protect it with DASHBOARD_TOKEN; never expose it unauthenticated.
import http from "node:http";
export function createDashboard({token="",state}={}){
  // state: {status(), logs:[], tools:[{name,dangerous,enabled}], checklist()}
  const logs=state.logs||[];
  return http.createServer(async(req,res)=>{
    const url=new URL(req.url,"http://x");
    const authed=!token || req.headers.authorization===`Bearer ${token}` ||
                 url.searchParams.get("token")===token;
    const json=(code,obj)=>{res.writeHead(code,{"content-type":"application/json"});res.end(JSON.stringify(obj));};
    if(url.pathname==="/api/status"){ if(!authed) return json(401,{error:"unauthorized"});
      return json(200,{...await state.status(),tools:state.tools,checklist:await state.checklist?.()}); }
    if(url.pathname==="/api/logs"){ if(!authed) return json(401,{error:"unauthorized"});
      return json(200,{logs:logs.slice(-100)}); }
    if(url.pathname==="/api/tools/toggle"&&req.method==="POST"){
      if(!authed) return json(401,{error:"unauthorized"});
      const chunks=[]; for await(const c of req) chunks.push(c);
      const {name,enabled}=JSON.parse(Buffer.concat(chunks).toString()||"{}");
      const tool=state.tools.find(t=>t.name===name);
      if(!tool) return json(404,{error:"unknown tool"});
      tool.enabled=!!enabled; return json(200,{name,enabled:tool.enabled}); }
    if(url.pathname==="/"){ res.writeHead(200,{"content-type":"text/html"}); return res.end(PAGE); }
    res.writeHead(404); res.end("not found");
  });
}
const PAGE=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>WhatsApp Agent</title>
<style>body{font-family:system-ui;margin:0;background:#f6f3ee;color:#241d16}main{max-width:760px;margin:auto;padding:24px}
h1{font-size:28px}.card{background:#fff;border:1px solid #e3d9cc;border-radius:14px;padding:16px;margin:14px 0}
label{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f0e8db}
pre{white-space:pre-wrap;font-size:12px;max-height:300px;overflow:auto}.bad{color:#9f4c60}</style>
<main><h1>WhatsApp Agent</h1><div class="card" id="status">Loading…</div>
<div class="card"><h2>Tools</h2><div id="tools"></div></div>
<div class="card"><h2>Setup checklist</h2><div id="check"></div></div>
<div class="card"><h2>Logs</h2><pre id="logs"></pre></div></main>
<script>
const token=new URLSearchParams(location.search).get("token")||"";
const H={authorization:"Bearer "+token};
async function load(){
  const s=await (await fetch("/api/status",{headers:H})).json();
  document.getElementById("status").innerHTML=
    "<b>Status:</b> "+(s.ok?"running":"check config")+"<br>Provider: "+s.provider+
    "<br>Allowlist: "+s.allowlist+" number(s)<br>Uptime: "+Math.round(s.uptimeSec)+"s";
  document.getElementById("tools").innerHTML=s.tools.map(t=>
    '<label><span>'+t.name+(t.dangerous?' <span class="bad">(approval)</span>':'')+
    '</span><input type="checkbox" '+(t.enabled?"checked":"")+' onchange="toggle(\\''+t.name+'\\',this.checked)"></label>').join("");
  document.getElementById("check").innerHTML=(s.checklist||[]).map(c=>
    "<div>"+(c.done?"✅":"⬜")+" "+c.label+"</div>").join("");
  const l=await (await fetch("/api/logs",{headers:H})).json();
  document.getElementById("logs").textContent=l.logs.map(x=>JSON.stringify(x)).join("\\n");
}
async function toggle(name,enabled){ await fetch("/api/tools/toggle",{method:"POST",
  headers:{...H,"content-type":"application/json"},body:JSON.stringify({name,enabled})}); }
load(); setInterval(load,10000);
</script>`;

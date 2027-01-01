import test from "node:test"; import assert from "node:assert";
import {createDashboard} from "../src/index.js";
test("auth + status + toggle",async()=>{
  const state={logs:[{hi:1}],tools:[{name:"shell",dangerous:true,enabled:true}],
    status:async()=>({ok:true,provider:"mock",allowlist:1,uptimeSec:5}),
    checklist:async()=>[{label:"LLM key",done:false}]};
  const srv=createDashboard({token:"secret",state});
  await new Promise(r=>srv.listen(0,r));
  const base=`http://127.0.0.1:${srv.address().port}`;
  assert.equal((await fetch(base+"/api/status")).status,401);
  const ok=await (await fetch(base+"/api/status",{headers:{authorization:"Bearer secret"}})).json();
  assert.equal(ok.provider,"mock");
  const t=await (await fetch(base+"/api/tools/toggle",{method:"POST",
    headers:{authorization:"Bearer secret","content-type":"application/json"},
    body:JSON.stringify({name:"shell",enabled:false})})).json();
  assert.equal(t.enabled,false); assert.equal(state.tools[0].enabled,false);
  assert.match(await (await fetch(base+"/")).text(),/WhatsApp Agent/);
  srv.close();
});

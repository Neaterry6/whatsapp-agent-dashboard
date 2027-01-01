# whatsapp-agent-dashboard

A small web dashboard for your WhatsApp agent: status, setup checklist, tool on/off toggles, and recent logs. Zero dependencies, Node ≥ 20.

## Install
```bash
npm install git+https://github.com/Neaterry6/whatsapp-agent-dashboard
```

## Use
```js
import { createDashboard } from "whatsapp-agent-dashboard";
createDashboard({
  token: process.env.DASHBOARD_TOKEN,          // required in production
  state: {
    logs,                                       // array the agent pushes events into
    tools,                                      // [{name, dangerous, enabled}]
    status: async () => ({ ok:true, provider:"ollama", allowlist:1, uptimeSec:process.uptime() }),
    checklist: async () => [{ label:"WhatsApp token set", done: !!process.env.WHATSAPP_TOKEN }],
  },
}).listen(8081);
```
Open `http://localhost:8081/?token=YOUR_TOKEN`. The page itself is static; every API route checks the token.

## Safety
Set a long random `DASHBOARD_TOKEN` and keep the dashboard behind your tunnel/VPN or reverse proxy — it can disable tools and shows logs.

## Test
```bash
npm test
```

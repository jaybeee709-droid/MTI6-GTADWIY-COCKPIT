// Sample backend for local failover testing only. No secrets, no execution.
import { createServer } from 'node:http';
const port = Number(process.env.PORT || 8791);
createServer((req, res) => {
  res.setHeader('content-type', 'application/json');
  if (req.url === '/health') return res.end(JSON.stringify({ ok: true, service: 'mti6-sample-backend', canExecute: false }));
  if (req.url === '/status') return res.end(JSON.stringify({ status: 'SAMPLE_ONLY', missions: 'NO_DATA', canExecute: false }));
  res.statusCode = 404; res.end(JSON.stringify({ error: 'not_found' }));
}).listen(port, () => console.log(`sample backend on ${port}`));

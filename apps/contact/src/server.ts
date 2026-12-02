/** Local development server around the same handler logic the Lambda uses. */
import { createServer } from 'node:http';
import { createApp } from './app';
import { loadConfig } from './config';
import { createSender } from './providers';

const config = loadConfig();
const app = createApp(config, createSender(config));
const port = Number(process.env.PORT ?? 8090);

createServer((req, res) => {
  let body = '';
  req.on('data', (chunk: Buffer) => {
    if (body.length <= 6_000) body += chunk.toString('utf8');
  });
  req.on('end', () => {
    void app({ method: req.method ?? 'GET', path: req.url ?? '/', origin: req.headers.origin, body }).then((r) => {
      res.writeHead(r.status, r.headers);
      res.end(r.body);
    });
  });
}).listen(port, () => console.log(`Contact service on http://localhost:${port} (${config.EMAIL_PROVIDER})`));

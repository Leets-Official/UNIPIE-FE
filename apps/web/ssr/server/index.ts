import { createServer } from 'node:http';
import { parseArgs } from 'node:util';
import express from 'express';
import { createPageLoader } from './createPageLoader.ts';
import { createSsrRequestHandler } from './createSsrRequestHandler.ts';

const { values } = parseArgs({
  options: {
    production: { type: 'boolean' },
    host: { type: 'string' },
    port: { type: 'string' },
    strictPort: { type: 'boolean' },
  },
});

const production = values.production || process.env.NODE_ENV === 'production';
if (production) {
  process.env.NODE_ENV = 'production';
}

const host = values.host ?? process.env.HOST ?? '127.0.0.1';
const port = Number(values.port ?? process.env.PORT ?? (production ? '4173' : '5173'));
const app = express();
app.disable('x-powered-by');
const server = createServer(app);

const loadPage = await createPageLoader(app, server, production);
app.use(createSsrRequestHandler(loadPage));

server.listen(port, host, () => {
  const address = server.address();
  const listeningPort = typeof address === 'object' && address ? address.port : port;
  console.log(`Unipie SSR: http://${host}:${listeningPort}`);
});

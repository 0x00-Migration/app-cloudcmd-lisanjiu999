import express from 'express';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const upstream = join(import.meta.dirname, 'node_modules', 'cloudcmd', 'server', 'cloudcmd.js');
const { default: cloudcmd, createConfigManager } = await import(pathToFileURL(upstream).href);
const { Server } = createRequire(upstream)('socket.io');

const dataDir = process.env.ACDE_APP_DATA || process.cwd();
const root = join(dataDir, 'files');
mkdirSync(root, { recursive: true });

const configManager = createConfigManager({
  configPath: join(dataDir, 'cloudcmd.json'),
});
const app = express();
const server = createServer(app);
const socket = new Server(server);
const actionScript = readFileSync(join(import.meta.dirname, 'src', 'actions.js'), 'utf8');

const middleware = cloudcmd({
  socket,
  configManager,
  config: {
    root,
    online: false,
    console: false,
    terminal: false,
    configDialog: false,
    configAuth: false,
    configPort: false,
    import: false,
    export: false,
    dropbox: false,
  },
}).flat(Infinity);

// The final upstream routes render the file panels with ponse.
const routeIndex = middleware.length - 2;
app.use(middleware.slice(0, routeIndex));
app.use((req, res, next) => {
  const clientEncoding = req.headers['accept-encoding'];
  const end = res.end;
  req.headers['accept-encoding'] = 'identity';
  res.end = function (body, ...args) {
    if (typeof body === 'string' && body.startsWith('<!DOCTYPE html>')) {
      body = body.replace('</body>', () => `<script type="module">${actionScript}</script></body>`);
      res.removeHeader('Content-Length');
    }
    return end.call(this, body, ...args);
  };
  middleware[routeIndex](req, res, (error) => {
    req.headers['accept-encoding'] = clientEncoding;
    res.end = end;
    next(error);
  });
});
app.use(middleware.slice(routeIndex + 1));
server.listen(Number(process.env.PORT || 3000), '127.0.0.1');

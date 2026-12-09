import express from 'express';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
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

app.use(middleware);
server.listen(Number(process.env.PORT || 3000), '127.0.0.1');

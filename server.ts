import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createApiApp } from './server/createApp.ts';

const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = createApiApp();

  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.resolve(distDir, 'index.html');
  const isDevMode = process.argv.includes('--dev') || process.env.npm_lifecycle_event === 'dev';
  const serveBuiltAssets =
    !isDevMode && (process.env.NODE_ENV === 'production' || fs.existsSync(distIndex));

  if (!serveBuiltAssets) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      if (fs.existsSync(distIndex)) {
        res.sendFile(distIndex);
      } else {
        res.status(503).send('Application bundle not built. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SISCO MEDIA SCHOOL server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

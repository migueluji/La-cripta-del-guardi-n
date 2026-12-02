import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

const MIME_TYPES: Record<string, string> = {
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
};

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'serve-static-es-modules',
        configureServer(server) {
          server.middlewares.use((req, res, next) => {
            const urlPath = (req.url || '').split('?')[0];
            if (
              urlPath.startsWith('/js/') ||
              urlPath.startsWith('/css/') ||
              urlPath.startsWith('/assets/')
            ) {
              const filePath = path.resolve(__dirname, '.' + urlPath);
              if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
                const ext = path.extname(filePath);
                res.setHeader(
                  'Content-Type',
                  MIME_TYPES[ext] || 'application/octet-stream',
                );
                fs.createReadStream(filePath).pipe(res);
                return;
              }
            }
            next();
          });
        },
        resolveId(id) {
          if (id === 'three' || id.startsWith('three/')) {
            return {id, external: true};
          }
          return null;
        },
      },
    ],
    build: {
      rollupOptions: {
        external: [/^three(\/.*)?$/],
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

import type { Connect, Plugin, PreviewServer, ViteDevServer } from 'vite';

/**
 * 开发服务器上暂存最近一次「真机预览」的项目 JSON。
 * 手机和编辑器不共享 localStorage，扫码打开的预览页会来这里取最新 schema。
 */
export function lowcodePreviewPlugin(): Plugin {
  let schema = '';

  const attach = (middlewares: Connect.Server) => {
    middlewares.use('/__lowcode/schema', (req, res) => {
      if (req.method === 'POST' || req.method === 'PUT') {
        const chunks: Buffer[] = [];
        req.on('data', (chunk) => {
          chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        });
        req.on('end', () => {
          schema = Buffer.concat(chunks).toString('utf8');
          res.statusCode = 204;
          res.end();
        });
        return;
      }

      res.setHeader('content-type', 'application/json; charset=utf-8');
      res.setHeader('cache-control', 'no-store');
      res.end(schema || 'null');
    });
  };

  return {
    name: 'lowcode-preview-schema',
    configureServer(server: ViteDevServer) {
      attach(server.middlewares);
    },
    configurePreviewServer(server: PreviewServer) {
      attach(server.middlewares);
    },
  };
}

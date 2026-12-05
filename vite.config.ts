import { defineConfig, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import type { IncomingMessage, ServerResponse } from 'node:http';

/**
 * 개발 전용: `npm run dev` 에서도 /api/* 를 netlify/functions/*.ts 로 처리합니다.
 * (배포 환경에서는 netlify.toml 리다이렉트로 Netlify Functions 가 처리)
 * 요청 본문·키를 기록하지 않습니다.
 */
function devFunctions(): Plugin {
  const allowed = new Set(['token', 'check-key', 'decisions']);
  return {
    name: 'dev-netlify-functions',
    apply: 'serve',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
        const m = req.url?.match(/^\/api\/([a-z-]+)(\?.*)?$/);
        if (!m || !allowed.has(m[1])) return next();
        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const mod = await server.ssrLoadModule(`/netlify/functions/${m[1]}.ts`);
        const headers = new Headers();
        for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
        const request = new Request(`http://${req.headers.host}${req.url}`, {
          method: req.method,
          headers,
          body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks),
        });
        const response: Response = await mod.default(request);
        res.statusCode = response.status;
        response.headers.forEach((v, k) => res.setHeader(k, v));
        res.end(Buffer.from(await response.arrayBuffer()));
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), devFunctions()],
  server: { port: 5173 },
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
});

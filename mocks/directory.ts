import { setTimeout as delay } from 'node:timers/promises';
import type { Connect, ViteDevServer } from 'vite';
import { z } from 'zod';
import providers from './providers.json' with { type: 'json' };

const directoryRequest = z.object({
  query: z.string().regex(/^\s*query\s+ProviderDirectory\b/),
  variables: z.object({ size: z.number().int().nonnegative() }),
});

// Only the directory operation is needed for this exercise.
export function directoryPage(body: string) {
  const { variables } = directoryRequest.parse(JSON.parse(body));
  const page = providers.slice(0, variables.size);
  return { data: { searchProviders: { providers: { providers: page } } } };
}

const serveDirectory: Connect.NextHandleFunction = async (req, res, next) => {
  if (req.url?.split('?')[0] !== '/api/graphql') return next();
  if (req.method !== 'POST') {
    res.writeHead(405, { Allow: 'POST' }).end();
    return;
  }

  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  try {
    let body = '';
    req.setEncoding('utf8');
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 16384) {
        res.writeHead(413).end();
        return;
      }
    }

    const page = directoryPage(body);
    await delay(900);
    res.end(JSON.stringify(page));
  } catch {
    res.writeHead(400).end(JSON.stringify({ errors: [{ message: 'Invalid directory request' }] }));
  }
};

export function registerDirectoryApi(server: Pick<ViteDevServer, 'middlewares'>) {
  server.middlewares.use(serveDirectory);
}

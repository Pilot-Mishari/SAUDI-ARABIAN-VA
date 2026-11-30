import { existsSync } from 'node:fs'
import type { ServerResponse } from 'node:http'
import { resolve } from 'node:path'
import { loadEnv, type Connect, type Plugin, type ViteDevServer } from 'vite'

// One flat file per endpoint, as on Vercel; dots and slashes can never reach the filesystem.
const ENDPOINT_NAME = /^\/([a-z0-9-]+)$/

interface FetchHandler {
  fetch(request: Request): Response | Promise<Response>
}

function isFetchHandler(value: unknown): value is FetchHandler {
  return (
    typeof value === 'object' &&
    value !== null &&
    'fetch' in value &&
    typeof value.fetch === 'function'
  )
}

// GET only, so no body is copied. Headers are, so the cache-bypass guard behaves as on Vercel.
function toRequest(req: Connect.IncomingMessage): Request {
  const url = new URL(req.originalUrl ?? req.url ?? '/', 'http://localhost')
  const headers = new Headers()
  for (const [name, value] of Object.entries(req.headers)) {
    if (typeof value === 'string') headers.set(name, value)
  }
  return new Request(url, { method: req.method, headers })
}

async function send(res: ServerResponse, response: Response): Promise<void> {
  res.statusCode = response.status
  response.headers.forEach((value, key) => res.setHeader(key, value))
  res.end(Buffer.from(await response.arrayBuffer()))
}

async function handle(
  server: ViteDevServer,
  req: Connect.IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const name = ENDPOINT_NAME.exec(new URL(req.url ?? '/', 'http://localhost').pathname)?.[1]
  const file = name && resolve(server.config.root, 'api', `${name}.ts`)
  if (!file || !existsSync(file)) {
    res.statusCode = 404
    res.end()
    return
  }

  const { default: handler } = await server.ssrLoadModule(file)
  if (!isFetchHandler(handler)) throw new Error(`api/${name}.ts has no default fetch handler`)
  await send(res, await handler.fetch(toRequest(req)))
}

// Dev only: runs api/*.ts inside the Vite server so /api works locally as it does on Vercel.
export function apiDev(): Plugin {
  return {
    name: 'api-dev',
    apply: 'serve',
    configureServer(server) {
      // vAMSYS keys from .env.local reach this Node process only; without a VITE_ prefix they
      // can never be written into the browser bundle.
      Object.assign(process.env, loadEnv(server.config.mode, server.config.root, 'VAMSYS_'))

      server.middlewares.use('/api', (req, res, next) => {
        handle(server, req, res).catch(next)
      })
    },
  }
}

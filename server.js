import { api } from './api.js'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
const root = fileURLToPath(new URL('./dist/', import.meta.url))
const mime = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'text/javascript',
  woff2: 'font/woff2',
  png: 'image/png',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  json: 'application/json',
}
const bundles = new Map()
const port = Number(process.env.PORT || 3000)
createServer(async (req, res) => {
  try {
    if (req.url.startsWith('/api/'))
      return await api(req, res, new URL(req.url, 'http://localhost').pathname.slice(1))
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405)
      res.end()
      return
    }
    let path = new URL(req.url, 'http://localhost').pathname.slice(1) || 'index.html'
    if (!/^(?:(?:assets|figures|papers)\/)?[A-Za-z0-9_-]+\.[a-z0-9]+$/.test(path)) throw Error()
    const ext = path.split('.').pop()
    const compress =
      /^(css|js|html|svg|json)$/.test(ext) && req.headers['accept-encoding']?.includes('gzip')
    let buffer = compress && bundles.get(path)
    if (!buffer) {
      buffer = await readFile(root + path)
      if (compress) {
        buffer = gzipSync(buffer)
        if (path.startsWith('assets/')) bundles.set(path, buffer)
      }
    }
    res.writeHead(200, {
      'Content-Type': mime[ext],
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': path.startsWith('assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      ...(compress ? { 'Content-Encoding': 'gzip' } : {}),
      Vary: 'Accept-Encoding',
      'Content-Length': buffer.length,
    })
    res.end(req.method === 'HEAD' ? undefined : buffer)
  } catch {
    res.writeHead(404)
    res.end('Not found')
  }
}).listen(port, '0.0.0.0', () => console.log('PrepPath running on port ' + port))

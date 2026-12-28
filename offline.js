// Produce a local single-file build, keeping the browser app independent of a server.
import additions from './src/archive.json' with { type: 'json' }
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs'
const read = (file) => readFileSync('dist/' + file, 'utf8')
const types = { svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png', jpeg: 'image/jpeg' }
const embed = (path) =>
  'data:' + types[path.split('.').at(-1)] + ';base64,' + readFileSync('dist' + path).toString('base64')
let html = read('index.html')
const js = read(html.match(/src="\/([^"]+\.js)"/)[1])
const css = read(html.match(/href="\/([^"]+\.css)"/)[1])
html = html.replace(/<script [^>]+><\/script>/, '').replace(/<link rel="stylesheet"[^>]+>/, '')
html = html
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    '</body>',
    () =>
      '<script>window.__PP_OFFLINE=true</script><script type="module">' +
      js.replace(/<\/script/gi, '<\\/script') +
      '</script></body>',
  )
html = html.replace(
  /\/(?:assets\/[\w-]+\.woff2|figures\/[\w-]+\.(?:png|jpeg)|trail\.png|logo\.svg|avatar\.svg)/g,
  embed,
)
const output = process.argv[2] || 'PrepPath.html'
const end = html.lastIndexOf('</body>')
writeFileSync(output, html.slice(0, end))
for (const { id } of additions) {
  const data = read('papers/' + id + '.json').replace(/<\/script/gi, '<\\/script')
  appendFileSync(output, '<script type="application/json" id="paper-' + id + '">' + data + '</script>')
}
appendFileSync(output, html.slice(end))

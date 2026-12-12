import {readFileSync, writeFileSync} from 'node:fs'
import {gzipSync, brotliCompressSync} from 'node:zlib'
import {zlibAsync} from '@gfx/zopfli'
import {minify} from 'terser'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const shaders = read('src/paper.js').replace(/`[^`]+`/g, s =>
  s.replace(/\s+/g, ' ').replace(/ *([(){};,=+*/<>]) */g, '$1'))
const src = [shaders, ...['town', 'friends', 'sound', 'play'].map(f => read(`src/${f}.js`))].join('\n')
const {code} = await minify(`(()=>{${src}})()`, {
  ecma: 2020, compress: {passes: 3},
  mangle: {properties: {regex: /^(walk|snow|toss|leap|mesh|growth|spin|progress|icon|found|looking|until|duration|life|distance)$/}},
  format: {comments: false}
})
const template = read('src/page.html').trim()
  .replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ')
const head = template.slice(0, template.indexOf('<style>'))
const body = template.slice(head.length, template.indexOf('<!--game-->')).replace('<body>', '')
const data = await zlibAsync(Buffer.from(body + '\0' + code), {numiterations: 35})

// Share the compression dictionary across styles, markup and script, even when opened offline.
async function unpack(payload) {
  if (!window.DecompressionStream) {
    document.body.textContent = 'Paper Snow needs an up-to-date browser with WebGL 2.'
    return
  }
  const bytes = Uint8Array.from(atob(payload), c => c.charCodeAt(0))
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))
  const [ui, text] = (await new Response(stream).text()).split('\0')
  document.body.innerHTML = ui
  document.body.append(Object.assign(document.createElement('script'), {text}))
}
const loader = await minify(`(${unpack})("${Buffer.from(data).toString('base64')}")`)
const game = Buffer.from(`${head}<body><script>${loader.code}</script></body></html>`)
writeFileSync(new URL('index.html', import.meta.url), game)
console.log(`index.html ${game.length} B | gzip -9 ${gzipSync(game, {level:9}).length} B | Brotli ${brotliCompressSync(game).length} B`)

// Roll the game and its assets into an offline document. A normal Vite build
// remains available for serving. Browser storage stays local to each URL.
import { build } from 'vite'
import react from '@vitejs/plugin-react'
import { readFile, readdir, writeFile, rename } from 'node:fs/promises'
import assert from 'node:assert/strict'

const bundle = await build({
  configFile: false,
  root: 'app',
  publicDir: '../public',
  base: './',
  plugins: [react()],
  logLevel: 'warn',
  build: {
    target: 'es2022',
    write: false,
    cssCodeSplit: false,
    assetsInlineLimit: 100000,
    copyPublicDir: false,
    modulePreload: false,
    chunkSizeWarningLimit: 1150,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
})
const out = bundle.output
const parts = out.filter((a) => a.type === 'chunk')
assert.equal(parts.length, 1)
const js = parts[0].code
const html = out.find((a) => a.fileName === 'index.html').source
const css = out.find((a) => a.fileName.endsWith('.css')).source
const assets = {}
for (const folder of ['art', 'audio']) {
  const files = (await readdir('public/' + folder)).sort()
  for (const file of files.filter((f) => /\.(webp|mp3)$/.test(f))) {
    const path = './' + folder + '/' + file
    const data = await readFile('public/' + folder + '/' + file)
    assets[path] = [folder === 'art' ? 'image/webp' : 'audio/mpeg', data.toString('base64')]
  }
}
const crown = await readFile('public/crown.svg')
const notices = await readFile('public/THIRD-PARTY-NOTICES.txt', 'utf8')
assert(!/<\/script/i.test(notices))
const offline = `
  (function(){
    const files=${JSON.stringify(assets)};
    const urls=new Map();
    window.learAsset=function(path){
      if(!urls.has(path)){
        const [type,data]=files[path];
        const raw=atob(data),bytes=new Uint8Array(raw.length);
        for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
        urls.set(path,URL.createObjectURL(new Blob([bytes],{type})));
      }
      return urls.get(path)
    }
  })();
`
const portable = html
  .replace(/<script[^>]+src=[^>]+><\/script>/g, '')
  .replace(/<link[^>]+(?:rel="stylesheet"|rel="preload"|rel="modulepreload")[^>]*>/g, '')
  .replace('./crown.svg', 'data:image/svg+xml;base64,' + crown.toString('base64'))
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    '</body>',
    () =>
      '<script type="text/plain" id="third-party-notices">' +
      notices +
      '</script><script>' +
      offline +
      '</script><script type="module">' +
      js.replace(/<\/script/gi, '<\\/script') +
      '</script></body>',
  )
const size = Buffer.byteLength(portable)
assert(size < 10_000_000, 'Portable HTML is over 10 MB.')
assert(!/<(?:script|link)[^>]+(?:src|href)="\.\//.test(portable))
const filename = 'Play King Lear.html'
await writeFile(filename + '.tmp', portable)
await rename(filename + '.tmp', filename)
console.log(
  filename +
    ' ready · ' +
    (size / 1e6).toFixed(2) +
    ' MB · ' +
    Object.keys(assets).length +
    ' local media files',
)

import { build } from 'vite'
import { writeFileSync } from 'node:fs'
const fill = kb => { let s = '', i = 0
  while (s.length < kb * 1024) { s += `export function component${i}(props, emit) {\n  const state = { id: ${i}, label: 'item ' + props.name, open: false }\n  const toggle = () => { state.open = !state.open; emit('toggle', state.id) }\n  if (props.items) for (const item of props.items) state[item.key] = item.value * ${i % 97}\n  return { state, toggle, total: (a, b) => a + b + state.id }\n}\n`; i++ }
  return s
}

writeFileSync('src/filler.js', fill(process.argv.includes('--small') ? 0 : 1050) || 'export {}')
let patched = false
const guard = {
  name: 'guard-empty-scroll-storage',
  transform(code, id) {
    if (!id.includes('vue-router')) return
    const original = 'JSON.parse(sessionStorage[SCROLL_KEY])'
    if (!code.includes(original)) return
    patched = true
    return code.replace(original, "JSON.parse(sessionStorage[SCROLL_KEY] || '{}')")
  }
}

for (const variant of ['original', 'guarded']) {
  const outDir = 'dist/' + variant
  await build({
    plugins: variant === 'guarded' ? [guard] : [],
    resolve: { dedupe: ['vue'] },
    build: { outDir, modulePreload: { polyfill: false }, chunkSizeWarningLimit: 1000 },
  })
}
if (!patched) throw Error('Could not find the unguarded parse')

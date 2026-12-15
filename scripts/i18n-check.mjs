// Lists Uzbek source strings that have no Russian or English translation yet.
// Run: `npm run i18n` (also part of `npm test`). Missing keys only warn (untranslated text falls back
// to Uzbek, so a deploy should not stop); `--strict` makes them an error, `--dump` prints them as JSON.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { createServer } from 'vite'

const root = new URL('..', import.meta.url).pathname
const files = (dir) => readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]))
const keys = new Set()
for (const f of files(join(root, 'src')).filter((f) => /\.tsx?$/.test(f) && !f.includes('/i18n/'))) {
  const src = readFileSync(f, 'utf8')
  for (const m of src.matchAll(/\bt\('((?:[^'\\]|\\.)+)'/g)) keys.add(m[1])
  // strings translated indirectly, e.g. t(it.name), t(p.title), t(tb)
  if (/ScienceIcons|sims\/|InfoPage|LessonReader|services\/content/.test(f))
    for (const m of src.matchAll(/(?:name|title|description|label): '([^']+)'|^\s+'([^']*\s[^']*)',?$|^const tabs = \[([^\]]+)\]|'[a-z]+\.html': '([^']+)'/gm)) {
      if (m[3]) for (const x of m[3].matchAll(/'([^']+)'/g)) keys.add(x[1])
      else keys.add(m[1] ?? m[2] ?? m[4])
    }
}

const vite = await createServer({ root, logLevel: 'silent', server: { middlewareMode: true }, appType: 'custom' })
try {
  const load = (p) => vite.ssrLoadModule(p)
  const { RAW } = await load('/src/services/content.ts')
  const walk = (v, raw, k = '') => {
    if (typeof v === 'string') { if (!raw.has(k)) keys.add(v) }
    else if (Array.isArray(v)) v.forEach((x) => walk(x, raw, k))
    else if (v && typeof v === 'object') for (const [kk, x] of Object.entries(v)) walk(x, raw, kk)
  }
  const data = await load('/src/data/questions.ts')
  walk((await load('/src/data/textbooks.ts')).textbooks, RAW)
  walk((await load('/src/data/planets.ts')).planets, RAW)
  walk(data.questions, RAW)
  walk(data.problems, new Set([...RAW, 'given']))
  const { normKey } = await load('/src/i18n/index.tsx')
  let missing = 0
  const dump = {}
  for (const lang of ['ru', 'en']) {
    const dict = new Set(Object.keys((await load(`/src/i18n/${lang}.ts`))[lang]).map(normKey))
    const miss = [...keys].filter((k) => !dict.has(normKey(k)) && /[A-Za-z‘’]{3}/.test(k.replace(/\$[^$]*\$/g, '')))
    dump[lang] = miss
    missing += miss.length
    if (!process.argv.includes('--dump')) for (const k of miss) console.log(`${lang}: missing ${JSON.stringify(k)}`)
  }
  if (process.argv.includes('--dump')) console.log(JSON.stringify(dump, null, 1))
  else console.log(missing ? `i18n: ${missing} missing translations (${keys.size} source strings)` : `i18n: ok (${keys.size} strings)`)
  process.exitCode = missing && process.argv.includes('--strict') ? 1 : 0
} finally {
  await vite.close()
}

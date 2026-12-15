// Reads every textbook site's index.html from its repository and writes its table of contents
// to src/data/generated/sites.json. Run: `npm run sync` (CI runs it before every build).
// If a repository cannot be read, the previous data for it is kept, so a failed fetch never
// empties the site.
import { readFileSync, writeFileSync } from 'node:fs'

const OUT = new URL('../src/data/generated/sites.json', import.meta.url)
const config = readFileSync(new URL('../src/data/sites.ts', import.meta.url), 'utf8')
const repos = Object.fromEntries([...config.matchAll(/'([a-z]+-\d+)':\s*'([^']+)'/g)].map((m) => [m[1], m[2]]))
const user = config.match(/GITHUB_USER = '([^']+)'/)[1]
const old = (() => { try { return JSON.parse(readFileSync(OUT, 'utf8')) } catch { return {} } })()

// The textbook sites use the 2026 alphabet (Ö Ğ Ş Ç); this site uses O‘ G‘ Sh Ch.
export function toClassic(s) {
  return s
    .replace(/Ş(?=[A-ZÖĞŞÇ])/g, 'SH').replace(/Ç(?=[A-ZÖĞŞÇ])/g, 'CH')
    .replace(/Ş/g, 'Sh').replace(/ş/g, 'sh').replace(/Ç/g, 'Ch').replace(/ç/g, 'ch')
    .replace(/Ö/g, 'O‘').replace(/ö/g, 'o‘').replace(/Ğ/g, 'G‘').replace(/ğ/g, 'g‘')
}
const text = (html) =>
  toClassic(
    html.replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ').trim(),
  ).replace(/(?<=[oOgG])'/g, '‘').replace(/'/g, '’')

export function parseIndex(html) {
  const a = html.indexOf('id="mavzular"')
  if (a < 0) return null
  const sec = html.slice(a, html.indexOf('</section>', a))
  const chapters = []
  for (const part of sec.split(/<h3 class="mod-h"[^>]*>/).slice(1)) {
    const head = part.slice(0, part.indexOf('</h3>'))
    const meta = head.match(/<span class="muted"[^>]*>([\s\S]*?)<\/span>/)
    const title = text(head.replace(/<span class="muted"[\s\S]*$/, ''))
    const topics = [...part.matchAll(/<a class="card" href="(mavzu(\d+)\.html)">\s*<span class="badge">([\s\S]*?)<\/span>\s*<h3>([\s\S]*?)<\/h3>(?:\s*<p class="muted">([\s\S]*?)<\/p>)?/g)].map((m) => ({
      n: +m[2], href: m[1], badge: text(m[3]), title: text(m[4]), desc: m[5] ? text(m[5]) : '',
    }))
    if (topics.length) chapters.push({ title, meta: meta ? text(meta[1]).replace(/^·\s*/, '') : '', topics })
  }
  if (!chapters.length) return null
  const pages = [...new Set([...html.matchAll(/href="([a-z0-9_-]+\.html)"/g)].map((m) => m[1]))]
    .filter((p) => !/^mavzu\d+\.html$|^index\.html$/.test(p))
  const siteTitle = text((html.match(/<title>([\s\S]*?)<\/title>/) ?? ['', ''])[1]).replace(/^Bosh sahifa — /, '')
  return { siteTitle, chapters, pages }
}

async function main() {
  const out = {}
  for (const [id, repo] of Object.entries(repos)) {
    const url = `https://raw.githubusercontent.com/${user}/${repo}/HEAD/index.html`
    try {
      const res = await fetch(url)
      if (res.status === 404) { console.log(`${repo}: no site yet`); continue }
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = parseIndex(await res.text())
      if (!data) { console.log(`${repo}: index.html has no topic list yet`); continue }
      out[id] = { repo, ...data }
      console.log(`${repo}: ${data.chapters.length} sections, ${data.chapters.reduce((s, c) => s + c.topics.length, 0)} topics`)
    } catch (e) {
      console.warn(`${repo}: ${e.message}; keeping previous data`)
      if (old[id]) out[id] = old[id]
    }
  }
  writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n')
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) await main()

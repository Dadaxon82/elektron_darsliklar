import assert from 'node:assert/strict'
import { parseIndex, toClassic } from './sync-textbooks.mjs'

assert.equal(toClassic('Ölçaş va kaşf etiş'), 'O‘lchash va kashf etish')
assert.equal(toClassic('ÇSB va Şahar'), 'CHSB va Shahar')
const html = `<section id="mavzular"><h3 class="mod-h" style="x">1-bob. Tabiatni örganiş <span class="muted" style="y">· 1–2-mavzular</span></h3>
<div><a class="card" href="mavzu1.html"><span class="badge">1-mavzu</span><h3>Fizika nimani örganadi?</h3><p class="muted">Tavsif</p></a>
<a class="card" href="mavzu2.html"><span class="badge">2-mavzu · Amaliy maşğulot</span><h3>Ma'lumotlar</h3></a></div></section><a href="laboratoriya.html">`
const d = parseIndex(html)
assert.equal(d.chapters.length, 1)
assert.equal(d.chapters[0].title, '1-bob. Tabiatni o‘rganish')
assert.equal(d.chapters[0].meta, '1–2-mavzular')
assert.deepEqual(d.chapters[0].topics.map((t) => [t.n, t.title, t.badge]), [[1, 'Fizika nimani o‘rganadi?', '1-mavzu'], [2, 'Ma’lumotlar', '2-mavzu · Amaliy mashg‘ulot']])
assert.deepEqual(d.pages, ['laboratoriya.html'])
assert.equal(parseIndex('<html></html>'), null)
console.log('sync-textbooks: ok')

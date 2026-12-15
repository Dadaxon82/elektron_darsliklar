// run: node --experimental-strip-types src/i18n/alphabet.test.mjs
import assert from 'node:assert/strict'
const { toNew, fold } = await import('./alphabet.ts')
assert.equal(toNew('O‘qishni boshlash'), 'Öqişni boşlaş')
assert.equal(toNew('Chastota va SHAHAR, g‘oya'), 'Çastota va ŞAHAR, ğoya')
assert.equal(toNew('Formula $\\sqrt{shch}$ choy'), 'Formula $\\sqrt{shch}$ çoy')
assert.equal(toNew('GitHub Google Sans'), 'GitHub Google Sans')
assert.equal(fold('Öqiş'), fold('O‘qish'))
console.log('alphabet: ok')

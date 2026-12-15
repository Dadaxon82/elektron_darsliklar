// Uzbek Latin 2026 alphabet: O‘→Ö, G‘→Ğ, Sh→Ş, Ch→Ç. Same rules as the textbook sites'
// generator (gen/alifbo.py), so the platform and the textbooks read the same.
// Source texts stay in the familiar spelling; conversion happens when they are shown.
const EXCEPT = new Set(['google', 'github', 'chrome', 'shift', 'phet', 'schottky', 'push', 'switch', 'flash', 'chart', 'check'])
const word = /[A-Za-zÀ-ž‘ʻ’'`]+/g

function convWord(w: string) {
  if (EXCEPT.has(w.split('’')[0].toLowerCase().replace(/[‘ʻ'`]/g, ''))) return w
  return w
    .replace(/([oOgG])[‘ʻ'`’]/g, (_, c: string) => ({ o: 'ö', O: 'Ö', g: 'ğ', G: 'Ğ' })[c]!)
    .replace(/SH|Sh/g, 'Ş').replace(/sh|sH/g, 'ş')
    .replace(/CH|Ch/g, 'Ç').replace(/ch|cH/g, 'ç')
}

/** Converts text to the new alphabet, leaving $…$ math untouched. */
export function toNew(text: string) {
  return text
    .split(/(\$[^$]+\$)/g)
    .map((part) => (part.startsWith('$') ? part : part.replace(word, convWord)))
    .join('')
}

/** Folds both alphabets (and apostrophe variants) to one form, for search. */
export const fold = (s: string) =>
  s.toLowerCase().replace(/ş/g, 'sh').replace(/ç/g, 'ch').replace(/ö/g, "o'").replace(/ğ/g, "g'").replace(/[‘’ʻʼ`']/g, "'")

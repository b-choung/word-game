import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('./style.css', import.meta.url), 'utf8')
const colors = (prefix: string) =>
  [...css.matchAll(new RegExp(`(--${prefix}[\\w-]*):\\s*(#[0-9a-f]{6});`, 'gi'))].map((m) => [m[1], m[2]])

// WCAG 2 상대 휘도
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

test('모든 글자색이 모든 배경색에서 대비 4.5:1 이상이다', () => {
  const backgrounds = colors('bg')
  const texts = colors('fg')
  assert.ok(backgrounds.length >= 2 && texts.length >= 3)
  for (const [bg, b] of backgrounds) {
    for (const [fg, f] of texts) {
      const [hi, lo] = [luminance(b), luminance(f)].sort((x, y) => y - x)
      const ratio = (hi + 0.05) / (lo + 0.05)
      assert.ok(ratio >= 4.5, `${fg} on ${bg}: ${ratio.toFixed(2)}`)
    }
  }
})

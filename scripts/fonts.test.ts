import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { create, type Font } from 'fontkit'
import { uiChars, wordChars } from './chars'

const open = (file: string) => create(readFileSync(new URL(`../src/fonts/${file}`, import.meta.url))) as Font
const missing = (font: Font, chars: string) => [...chars].filter((c) => !font.hasGlyphForCodePoint(c.codePointAt(0)!))

test('단어 글꼴에 모든 단어의 글자가 있다', () => {
  for (const file of ['GowunBatang-Regular.woff2', 'GowunBatang-Bold.woff2']) {
    assert.deepEqual(missing(open(file), wordChars()), [], `${file}: npm run fonts`)
  }
})

test('화면 글꼴에 모든 화면 문구의 글자가 있다', () => {
  assert.deepEqual(missing(open('Subsetsans.woff2'), uiChars()), [], 'npm run fonts')
})

test('화면 글꼴 서브셋은 예약 글꼴 이름을 쓰지 않는다', () => {
  const font = open('Subsetsans.woff2')
  for (const name of [font.familyName, font.fullName, font.postscriptName]) assert.doesNotMatch(name!, /pretendard/i)
})

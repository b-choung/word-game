// 글꼴 서브셋에 꼭 들어가야 하는 글자. build-fonts.ts와 fonts.test.ts가 함께 쓴다.
import { readdirSync, readFileSync } from 'node:fs'
import { NAME } from '../src/config'

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const unique = (text: string) => [...new Set(text)].filter((c) => c >= ' ').sort().join('')
const ASCII = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('')

/** 단어 글꼴: 게임의 모든 단어(와 게임 이름) */
export const wordChars = () => unique(Object.keys(JSON.parse(read('public/neighbors.json'))).join('') + NAME + ' ')

/** 화면 글꼴: 소스에 적힌 모든 문구(주석 제외)와 숫자·영문·기호 */
export function uiChars() {
  const files = readdirSync(new URL('../src', import.meta.url))
    .filter((f) => /\.(tsx?|css)$/.test(f) && !f.includes('.test.'))
    .map((f) => `src/${f}`)
  const source = [...files, 'index.html'].map(read).join('\n')
  return unique(source.replace(/\/\*[\s\S]*?\*\/|(?<![:'"])\/\/.*$/gm, '') + ASCII)
}

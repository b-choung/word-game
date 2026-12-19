// 실제로 쓰는 글자만 남긴 글꼴을 src/fonts/에 만든다. 단어, 화면 문구, 게임 이름을 바꾸면 다시 실행한다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
// @ts-expect-error 타입 정의가 없다
import fontverter from 'fontverter'
// @ts-expect-error 타입 정의가 없다
import subsetFont from 'subset-font'
import { uiChars, wordChars } from './chars'

const GOWUN = 'https://raw.githubusercontent.com/google/fonts/main/ofl/gowunbatang/'

async function source(file: string) {
  const path = `data/fonts/${file}`
  if (!existsSync(path)) {
    const response = await fetch(GOWUN + file)
    if (!response.ok) throw new Error(`${file}: ${response.status}`)
    mkdirSync('data/fonts', { recursive: true })
    writeFileSync(path, Buffer.from(await response.arrayBuffer()))
  }
  return readFileSync(path)
}

// Pretendard는 예약 글꼴 이름(OFL 3조)이라 수정본인 서브셋에 쓸 수 없다.
// 길이가 같은 이름으로 바꿔 name 테이블의 위치 정보를 그대로 둔다. 저작권·라이선스 항목은 남긴다.
function rename(font: Buffer, from: string, to: string) {
  const tables = font.readUInt16BE(4)
  let name = 0
  for (let i = 0; i < tables; i++) {
    const record = 12 + i * 16
    if (font.toString('latin1', record, record + 4) === 'name') name = font.readUInt32BE(record + 8)
  }
  const count = font.readUInt16BE(name + 2)
  const strings = name + font.readUInt16BE(name + 4)
  for (let i = 0; i < count; i++) {
    const record = name + 6 + i * 12
    if ([0, 7, 13, 14].includes(font.readUInt16BE(record + 6))) continue
    const start = strings + font.readUInt16BE(record + 10)
    const bytes = font.subarray(start, start + font.readUInt16BE(record + 8))
    const utf16 = font.readUInt16BE(record) !== 1
    const encode = (s: string) => (utf16 ? Buffer.from(s, 'utf16le').swap16() : Buffer.from(s, 'latin1'))
    for (let at = bytes.indexOf(encode(from)); at >= 0; at = bytes.indexOf(encode(from))) encode(to).copy(bytes, at)
  }
  return font
}

mkdirSync('src/fonts', { recursive: true })
const options = { preserveNameIds: [7, 13, 14] }
for (const weight of ['Regular', 'Bold']) {
  const font = await source(`GowunBatang-${weight}.ttf`)
  const subset = await subsetFont(font, wordChars(), { ...options, targetFormat: 'woff2' })
  writeFileSync(`src/fonts/GowunBatang-${weight}.woff2`, subset)
}
const pretendard = readFileSync('node_modules/pretendard/dist/public/variable/PretendardVariable.ttf')
const sfnt = await subsetFont(pretendard, uiChars(), { ...options, targetFormat: 'truetype' })
writeFileSync('src/fonts/Subsetsans.woff2', await fontverter.convert(rename(sfnt, 'Pretendard', 'Subsetsans'), 'woff2'))

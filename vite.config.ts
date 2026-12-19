import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { SHARE_TITLE, SITE_URL } from './src/config.ts'

const DESCRIPTION = '가까운 말을 밟고 도착 단어까지 건너가는 단어 게임. 적게 움직일수록 좋아요.'

// 미리보기를 만드는 크롤러는 JS를 실행하지 않으므로 HTML에 직접 넣는다
const meta: Plugin = {
  name: 'meta',
  transformIndexHtml: () => {
    const tags = [
      { name: 'description', content: DESCRIPTION },
      { property: 'og:type', content: 'website' },
      { property: 'og:title', content: SHARE_TITLE },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:image', content: `${SITE_URL || './'}og.png` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
      ...(SITE_URL ? [{ property: 'og:url', content: SITE_URL }] : []),
    ]
    return [
      { tag: 'title', children: SHARE_TITLE, injectTo: 'head' },
      ...tags.map((attrs) => ({ tag: 'meta', attrs, injectTo: 'head' as const })),
    ]
  },
}

export default defineConfig({
  base: './', // 정적 호스팅의 하위 경로에서도 동작
  plugins: [react(), meta],
})

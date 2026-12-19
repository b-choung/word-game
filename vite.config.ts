import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { SHARE_TITLE } from './src/config.ts'

// 미리보기를 만드는 크롤러는 JS를 실행하지 않으므로 제목을 HTML에 직접 넣는다
const titles: Plugin = {
  name: 'titles',
  transformIndexHtml: () => [
    { tag: 'title', children: SHARE_TITLE, injectTo: 'head' },
    { tag: 'meta', attrs: { property: 'og:title', content: SHARE_TITLE }, injectTo: 'head' },
  ],
}

export default defineConfig({
  base: './', // 정적 호스팅의 하위 경로에서도 동작
  plugins: [react(), titles],
})

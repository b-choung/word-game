import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './', // 정적 호스팅의 하위 경로에서도 동작
  plugins: [react()],
})

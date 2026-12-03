import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // ส่งคำขอ /graphql ต่อไปที่ backend (NestJS) → ไม่ต้องตั้งค่า CORS ตอนพัฒนา
    proxy: {
      '/graphql': 'http://localhost:3000',
    },
  },
})

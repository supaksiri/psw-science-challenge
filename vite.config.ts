import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages project site base path.
// ถ้าเปลี่ยนชื่อ repository ให้แก้ค่า base ให้ตรงกับชื่อ repo (เช่น '/my-repo/')
export default defineConfig({
  plugins: [react()],
  base: '/psw-science-challenge/',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
        },
      },
    },
  },
})

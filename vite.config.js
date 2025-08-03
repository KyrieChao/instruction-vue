import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  server: {
    // host: '0.0.0.0',
    port: 5173,
    allowedHosts: ['holographicfuturistic.xin'],
    proxy: {
      '^/(api|admin|dep|class|major|stu|home|course|score|mess)': {
        target: 'http://localhost:8080',
        // target: 'https://6e8351a9cdbb.ngrok-free.app',
        changeOrigin: true,
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  base: '/',
})

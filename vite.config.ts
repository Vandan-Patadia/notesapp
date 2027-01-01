import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Only these two values reach the browser. Both are public by design.
export default defineConfig(({ mode }) => {
  // Reads shell variables and .env files
  const env = loadEnv(mode, process.cwd(), 'AMPLIFY_BACKEND_')
  return {
    plugins: [react()],
    define: {
      __BACKEND_URL__: JSON.stringify(env.AMPLIFY_BACKEND_URL ?? ''),
      __BACKEND_KEY__: JSON.stringify(env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? ''),
    },
  }
})

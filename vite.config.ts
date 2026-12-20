import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The Slate host caches static files for a year, so the sign-in stylesheet is
// requested with a content hash to pick up changes on the next release.
const signInCssVersion = createHash('sha256').update(readFileSync('public/auth/signin.css')).digest('hex').slice(0, 10)

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: { __SIGNIN_CSS_VERSION__: JSON.stringify(signInCssVersion) },
  test: { include: ['tests/**/*.test.{ts,tsx}'], environment: 'jsdom' },
})

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/* The footer's "Last shipped" date: the day this build was made. */
const shipped = new Date().toLocaleDateString('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
})

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    __LAST_SHIPPED__: JSON.stringify(shipped),
  },
})

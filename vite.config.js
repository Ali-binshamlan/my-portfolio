import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Tailwind CSS configuration
import tailwindcss from '@tailwindcss/vite'
import { pages } from './scripts/pages.js'


// https://vite.dev/config/
export default defineConfig({

  plugins:
  [tailwindcss(),
    [react()],
    pages(),
  
  ],
  // صفحة لكل لغة، حتى تظهر الصورة والعنوان الصحيح عند مشاركة الرابط
  build: { rollupOptions: { input: ['index.html', 'ar.html'] } },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Tailwind CSS configuration
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({

  plugins:
  [tailwindcss(),
    [react()],
  
  ],
  // صفحة لكل لغة، حتى تظهر الصورة والعنوان الصحيح عند مشاركة الرابط
  build: { rollupOptions: { input: ['index.html', 'ar.html'] } },
})

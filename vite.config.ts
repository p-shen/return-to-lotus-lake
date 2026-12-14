import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwind()],
  build: {
    license: { fileName: 'notices.md' },
    rolldownOptions: {
      output: {
        // Keep stable dependency URLs when only the town or dialogue changes.
        codeSplitting: {
          groups: [
            { name: 'phaser', test: /node_modules[\\/]phaser[\\/]/ },
            {
              name: 'interface',
              test: /node_modules[\\/](react|react-dom|scheduler|zustand)[\\/]/,
            },
            { name: 'saves', test: /node_modules[\\/](zod|dexie)[\\/]/ },
          ],
        },
      },
    },
  },
})

import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'
import { cpSync, existsSync, mkdirSync } from 'fs'
import { resolve } from 'path'

function copyDefaultAgents() {
  return {
    name: 'copy-default-agents',
    closeBundle() {
      const source = resolve('resources/default-agents')
      const destination = resolve('out/resources/default-agents')
      if (!existsSync(source)) return
      mkdirSync(destination, { recursive: true })
      cpSync(source, destination, { recursive: true })
    },
  }
}

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin({ exclude: ['zod'] }), copyDefaultAgents()],
    resolve: {
      alias: {
        '@shared': resolve('shared'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          index: resolve('electron/main.ts'),
        },
      },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    resolve: {
      alias: {
        '@shared': resolve('shared'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          index: resolve('electron/preload.ts'),
        },
      },
    },
  },
  renderer: {
    root: '.',
    plugins: [react()],
    resolve: {
      alias: {
        '@': resolve('src'),
        '@shared': resolve('shared'),
      },
    },
    build: {
      rollupOptions: {
        input: {
          index: resolve('index.html'),
        },
      },
    },
  },
})

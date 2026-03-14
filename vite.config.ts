import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { copyFileSync, existsSync, mkdirSync } from 'fs'
import { resolve } from 'path'

/**
 * Plugin que copia sql-wasm.js y sql-wasm.wasm desde node_modules a public/
 * al iniciar el servidor de desarrollo o al compilar para producción.
 * Esto permite cargar sql.js como script clásico (window.initSqlJs) en lugar
 * de un import ESM, evitando problemas de interop CJS/ESM con Vite.
 */
const copySqlWasmPlugin = {
  name: 'copy-sql-wasm',
  buildStart() {
    const publicDir = resolve(__dirname, 'public')
    if (!existsSync(publicDir)) mkdirSync(publicDir)

    const files = ['sql-wasm.js', 'sql-wasm.wasm'] as const
    for (const file of files) {
      const src = resolve(__dirname, 'node_modules/sql.js/dist', file)
      const dest = resolve(publicDir, file)
      try {
        copyFileSync(src, dest)
      } catch (err) {
        console.warn(`[copy-sql-wasm] No se pudo copiar ${file}:`, err)
      }
    }
  },
}

export default defineConfig({
  plugins: [react(), copySqlWasmPlugin],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
  },
})

import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Ajusta la CSP de index.html: agrega el origen de la API si es externo
// y, solo en desarrollo, permite los estilos y scripts en línea que usa Vite.
function ajustarCsp(env, enDesarrollo) {
  return {
    name: 'ajustar-csp',
    transformIndexHtml(html) {
      let salida = html
      if (/^https?:\/\//.test(env.VITE_API_URL || '')) {
        const origen = new URL(env.VITE_API_URL).origin
        salida = salida.replace("connect-src 'self'", `connect-src 'self' ${origen}`)
      }
      if (enDesarrollo) {
        salida = salida
          .replace("script-src 'self'", "script-src 'self' 'unsafe-inline'")
          .replace("style-src 'self'", "style-src 'self' 'unsafe-inline'")
          .replace("connect-src 'self'", "connect-src 'self' ws: wss:")
      }
      return salida
    },
  }
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    base: './',
    plugins: [react(), ajustarCsp(env, command === 'serve' && mode !== 'production')],
    build: { sourcemap: false },
    test: { environment: 'node', include: ['src/**/*.test.js'] },
  }
})

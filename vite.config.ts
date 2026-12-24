import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Rutas relativas: la misma construcción sirve en /test/ y en la raíz del sitio.
  base: './',
  test: {
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      // La pantalla (main.ts) se verifica con las pruebas de humo, no con pruebas unitarias.
      exclude: ['src/main.ts', 'src/vite-env.d.ts'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});

import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4321';

export default defineConfig({
  // Varios navegadores dibujan en 3D a la vez en la misma tarjeta: un viaje de
  // 2 segundos llega a tardar más de 4. Se espera más, se exige lo mismo.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  testDir: 'tests',
  // Sin esto, las pruebas de un archivo largo van en fila y las demás esperan.
  fullyParallel: true,
  snapshotPathTemplate: 'tests/snapshots/{projectName}/{arg}{ext}',
  forbidOnly: !!process.env.CI,
  // GitHub no tiene tarjeta gráfica: ahí no se puede contar cuadros. Las que
  // lo hacen llevan `@gpu` y corren en una computadora de verdad.
  grepInvert: process.env.CI ? /@gpu/ : undefined,
  retries: process.env.CI ? 1 : 0,
  use: { baseURL: url },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    {
      name: 'firefox',
      testMatch: /(changes|transitions|language-change|navigation)\.spec\.ts/,
      use: {
        ...devices['Desktop Firefox'],
        // En Linux, sin tarjeta gráfica, Firefox apaga el 3D si no se le pide.
        launchOptions: { firefoxUserPrefs: { 'webgl.force-enabled': true } },
      },
    },
    {
      name: 'iphone',
      testMatch: /(changes|transitions|language-change|navigation)\.spec\.ts/,
      use: { ...devices['iPhone 15'] },
    },
  ],
  // Se prueba el sitio compilado, igual que en producción. En GitHub ya llega
  // compilado de un paso anterior.
  webServer: {
    command: process.env.CI
      ? 'npm run preview -- --port 4321'
      : 'npm run build && npm run preview -- --port 4321',
    url,
    env: { CONTACT_EMAIL: 'hola@example.com' },
    reuseExistingServer: false,
  },
});

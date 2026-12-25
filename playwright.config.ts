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
  snapshotPathTemplate: 'tests/capturas/{projectName}/{arg}{ext}',
  forbidOnly: !!process.env.CI,
  use: { baseURL: url },
  projects: [
    { name: 'computadora', use: { ...devices['Desktop Chrome'] } },
    { name: 'celular', use: { ...devices['Pixel 7'] } },
    {
      name: 'firefox',
      testMatch: /(cambios|transiciones|cambio-idioma|navegacion)\.spec\.ts/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'iphone',
      testMatch: /(cambios|transiciones|cambio-idioma|navegacion)\.spec\.ts/,
      use: { ...devices['iPhone 15'] },
    },
  ],
  // Se prueba el sitio compilado, igual que en producción.
  webServer: {
    command: 'npm run build && npm run preview -- --port 4321',
    url,
    env: { CORREO_CONTACTO: 'hola@example.com' },
    reuseExistingServer: false,
  },
});

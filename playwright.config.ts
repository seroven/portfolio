import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4321';

export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  use: { baseURL: url },
  projects: [
    { name: 'computadora', use: { ...devices['Desktop Chrome'] } },
    { name: 'celular', use: { ...devices['Pixel 7'] } },
    {
      name: 'firefox',
      testMatch: /(transiciones|cambio-idioma|navegacion)\.spec\.ts/,
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'iphone',
      testMatch: /(transiciones|cambio-idioma|navegacion)\.spec\.ts/,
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

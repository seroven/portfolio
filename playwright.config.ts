import { defineConfig, devices } from '@playwright/test';

const url = 'http://localhost:4321';

export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  use: { baseURL: url },
  projects: [
    { name: 'computadora', use: { ...devices['Desktop Chrome'] } },
    { name: 'celular', use: { ...devices['Pixel 7'] } },
  ],
  // Se prueba el sitio compilado, igual que en producción.
  webServer: {
    command: 'npm run build && npm run preview -- --port 4321',
    url,
    reuseExistingServer: false,
  },
});

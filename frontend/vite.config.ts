import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { readApiBaseUrl } from './src/config/api-url';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  // Fail early if a deployment has not supplied a valid public API URL.
  readApiBaseUrl(env.VITE_API_URL);
  return {
    plugins: [react()],
    server: {
      port: 5173,
    },
  };
});

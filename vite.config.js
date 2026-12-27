import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { createMockApi } from './server/mockApi.js';

const databasePath = process.env.QUIZALEM_DEMO_DB ?? fileURLToPath(new URL('./.quizalem/db.json', import.meta.url));

function attachMockApi(server) {
  server.middlewares.use(createMockApi(databasePath));
}

export default defineConfig(({ mode }) => ({
  resolve: {
    alias: mode === 'profile' ? { 'react-dom/client': 'react-dom/profiling' } : {},
  },
  build: { manifest: true },
  server: { port: 5183, strictPort: true, fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/server/**', '**/.git/**', '**/.quizalem/**'] } },
  plugins: [{
    name: 'quizalem-demo-api',
    configureServer: attachMockApi,
    configurePreviewServer: attachMockApi,
  }],
}));

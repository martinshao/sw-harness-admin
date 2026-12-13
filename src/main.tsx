import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './app/styles/global.css';
import { apiConfig } from './shared/api/config';

const root = document.getElementById('root');
if (!root) throw new Error('Missing application root');
async function bootstrap() {
  if (apiConfig.mode === 'mock') {
    const { initializeMock } = await import('./app/config/mock');
    await initializeMock(apiConfig);
  }
  document.documentElement.dataset.apiMode = apiConfig.mode;
  createRoot(root!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
void bootstrap().catch((error) => {
  console.error('Application startup failed', error);
  root.textContent = '应用初始化失败，请检查环境配置后重新加载。';
});

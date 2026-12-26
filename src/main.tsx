import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator && import.meta.env.PROD) {
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    const key = 'kt_sw_reloaded_at';
    const last = Number(sessionStorage.getItem(key) || '0');
    if (Date.now() - last > 8000) {
      reloading = true;
      sessionStorage.setItem(key, String(Date.now()));
      window.location.reload();
    }
  });

  window.addEventListener('load', () => {
    void navigator.serviceWorker
      .getRegistration()
      .then((reg) => {
        if (!reg) return;
        void reg.update().catch(() => {});
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            void reg.update().catch(() => {});
          }
        });
      })
      .catch(() => {});
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (ev) => {
    const key = 'kt_preload_reloaded_at';
    const last = Number(sessionStorage.getItem(key) || '0');
    if (Date.now() - last > 10000) {
      ev.preventDefault();
      sessionStorage.setItem(key, String(Date.now()));
      window.location.reload();
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);

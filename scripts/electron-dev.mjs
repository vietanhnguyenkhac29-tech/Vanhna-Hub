/**
 * Khởi chạy môi trường phát triển Electron + Vite Dev Server
 */
import { spawn } from 'node:child_process';

const vite = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite', '--port', '5173', '--strictPort'], {
  stdio: 'inherit'
});

setTimeout(() => {
  const electron = spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['electron', '.'],
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        VANHNAHUB_DEV_URL: 'http://127.0.0.1:5173/'
      }
    }
  );

  electron.on('exit', () => {
    vite.kill();
    process.exit(0);
  });
}, 1800);

/**
 * Vanhna Hub — Electron Main Process (Windows / macOS / Linux)
 * Bảo mật cao:
 * - contextIsolation: true, nodeIntegration: false, sandbox: true
 * - Tự chạy HTTP server nội bộ trên 127.0.0.1 (chỉ loopback) để ES Modules,
 *   IndexedDB, Web Crypto API và Camera/Mic trong VANHMICO hoạt động đồng nhất như Web.
 * - Chặn điều hướng ngoài allowlist và mở liên kết ngoài bằng trình duyệt hệ thống.
 */

'use strict';

const { app, BrowserWindow, session, shell, Menu } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const DIST_DIR = path.join(__dirname, '..', 'dist');
const ICON_PATH = path.join(__dirname, '..', 'public', 'icons', 'icon-512.png');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.wasm': 'application/wasm'
};

let server = null;
let serverUrl = null;
let mainWindow = null;

function safeResolveDistPath(requestUrl) {
  const cleanUrl = (requestUrl || '/').split('?')[0].split('#')[0];
  let decoded;
  try {
    decoded = decodeURIComponent(cleanUrl);
  } catch {
    return null;
  }
  const rel = decoded === '/' ? 'index.html' : decoded.replace(/^\/+/, '');
  const resolved = path.resolve(DIST_DIR, rel);
  // Ngăn chặn path traversal ra ngoài DIST_DIR
  if (!resolved.startsWith(path.resolve(DIST_DIR))) {
    return null;
  }
  if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
    const idx = path.join(resolved, 'index.html');
    return fs.existsSync(idx) ? idx : null;
  }
  return fs.existsSync(resolved) ? resolved : path.join(DIST_DIR, 'index.html');
}

function startLocalServer() {
  return new Promise((resolve, reject) => {
    server = http.createServer((req, res) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405);
        res.end();
        return;
      }

      const filePath = safeResolveDistPath(req.url);
      if (!filePath || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer'
      });

      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(filePath).pipe(res);
    });

    server.on('error', reject);
    // Cổng 0 = hệ điều hành tự cấp cổng trống, chỉ bind loopback 127.0.0.1
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      serverUrl = `http://127.0.0.1:${addr.port}/`;
      resolve(serverUrl);
    });
  });
}

function isAllowedOrigin(urlStr) {
  if (!urlStr || !serverUrl) return false;
  try {
    return new URL(urlStr).origin === new URL(serverUrl).origin;
  } catch {
    return false;
  }
}

function createWindow(startUrl) {
  const devUrl = process.env.VANHNAHUB_DEV_URL;
  const targetUrl = devUrl || startUrl;

  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 380,
    minHeight: 560,
    backgroundColor: '#f6f4ef',
    title: 'Vanhna Hub',
    icon: fs.existsSync(ICON_PATH) ? ICON_PATH : undefined,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });

  // Cấp quyền có kiểm soát (chỉ cho loopback origin của ứng dụng)
  const ALLOWED_PERMISSIONS = new Set([
    'media',
    'mediaKeySystem',
    'clipboard-read',
    'clipboard-sanitized-write',
    'fullscreen',
    'notifications'
  ]);

  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    const url = webContents.getURL();
    if (ALLOWED_PERMISSIONS.has(permission) && (devUrl || isAllowedOrigin(url))) {
      callback(true);
    } else {
      callback(false);
    }
  });

  // Mở liên kết ngoài bằng trình duyệt mặc định thay vì trong cửa sổ app
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      if (!devUrl && isAllowedOrigin(url)) {
        return { action: 'allow' };
      }
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (devUrl && url.startsWith(devUrl)) return;
    if (!isAllowedOrigin(url)) {
      event.preventDefault();
      if (url.startsWith('https://') || url.startsWith('http://')) {
        shell.openExternal(url);
      }
    }
  });

  const menu = Menu.buildFromTemplate([
    {
      label: 'Vanhna Hub',
      submenu: [
        { role: 'reload', label: 'Tải lại' },
        { role: 'forceReload', label: 'Tải lại bỏ cache' },
        { type: 'separator' },
        { role: 'resetZoom', label: 'Cỡ chữ mặc định' },
        { role: 'zoomIn', label: 'Phóng to' },
        { role: 'zoomOut', label: 'Thu nhỏ' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Toàn màn hình' },
        { role: 'quit', label: 'Thoát' }
      ]
    },
    {
      label: 'Chỉnh sửa',
      submenu: [
        { role: 'undo', label: 'Hoàn tác' },
        { role: 'redo', label: 'Làm lại' },
        { type: 'separator' },
        { role: 'cut', label: 'Cắt' },
        { role: 'copy', label: 'Sao chép' },
        { role: 'paste', label: 'Dán' },
        { role: 'selectAll', label: 'Chọn tất cả' }
      ]
    }
  ]);
  Menu.setApplicationMenu(menu);

  mainWindow.loadURL(targetUrl);
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Chỉ cho phép 1 cửa sổ Vanhna Hub duy nhất
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    const startUrl = process.env.VANHNAHUB_DEV_URL ? process.env.VANHNAHUB_DEV_URL : await startLocalServer();
    createWindow(startUrl);

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow(startUrl);
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      if (server) server.close();
      app.quit();
    }
  });
}

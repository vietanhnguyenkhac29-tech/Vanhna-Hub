/**
 * Vanhna Hub — Electron Main Process (Windows / macOS / Linux)
 * Bảo mật & ổn định dữ liệu:
 * - contextIsolation: true, nodeIntegration: false, sandbox: true
 * - Cổng loopback cố định ưu tiên (41731..41735) để origin KHÔNG đổi giữa các phiên,
 *   bảo toàn vĩnh viễn localStorage, IndexedDB, Cache Storage và cài đặt người dùng!
 * - Lưu kích thước/vị trí cửa sổ & màu nền theme để tránh chớp sáng khi mở.
 * - Hỗ trợ đầy đủ quyền Camera/Mic/Location/Clipboard có kiểm soát theo loopback origin.
 */

'use strict';

const { app, BrowserWindow, ipcMain, Menu, nativeImage, session, shell, Tray } = require('electron');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const ICON_PATH = path.join(__dirname, '..', 'public', 'icons', 'icon-512.png');
const PREFERRED_PORTS = [41731, 41732, 41733, 41734, 41735, 0];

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
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.wasm': 'application/wasm',
  '.tflite': 'application/octet-stream',
  '.task': 'application/octet-stream',
  '.binarypb': 'application/octet-stream'
};

let server = null;
let serverUrl = null;
let mainWindow = null;
let tray = null;

function getStateFilePath() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function loadWindowState() {
  const fallback = { width: 1320, height: 860, backgroundColor: '#f5f2eb', maximized: false };
  try {
    const file = getStateFilePath();
    if (!fs.existsSync(file)) return fallback;
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const width = Number.isFinite(data.width) ? Math.max(380, Math.min(3840, data.width)) : fallback.width;
    const height = Number.isFinite(data.height) ? Math.max(560, Math.min(2160, data.height)) : fallback.height;
    const backgroundColor =
      typeof data.backgroundColor === 'string' && /^#[0-9a-f]{6}$/i.test(data.backgroundColor)
        ? data.backgroundColor
        : fallback.backgroundColor;
    return {
      width,
      height,
      x: Number.isFinite(data.x) ? data.x : undefined,
      y: Number.isFinite(data.y) ? data.y : undefined,
      maximized: Boolean(data.maximized),
      backgroundColor
    };
  } catch {
    return fallback;
  }
}

function saveWindowState(partial) {
  try {
    const current = loadWindowState();
    const next = { ...current, ...partial };
    fs.mkdirSync(path.dirname(getStateFilePath()), { recursive: true });
    fs.writeFileSync(getStateFilePath(), JSON.stringify(next, null, 2), 'utf8');
  } catch {
    // Bỏ qua nếu không thể ghi file trạng thái
  }
}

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
  // Ngăn path traversal tuyệt đối (kể cả trùng tiền tố như dist2/)
  if (resolved !== DIST_DIR && !resolved.startsWith(DIST_DIR + path.sep)) {
    return null;
  }
  if (fs.existsSync(resolved) && fs.statSync(resolved).isDirectory()) {
    const idx = path.join(resolved, 'index.html');
    return fs.existsSync(idx) ? idx : null;
  }
  if (fs.existsSync(resolved)) {
    return resolved;
  }
  // Chỉ fallback index.html cho route không có đuôi file tĩnh
  return path.extname(rel) ? null : path.join(DIST_DIR, 'index.html');
}

function listenOnPort(httpServer, port) {
  return new Promise((resolve, reject) => {
    const onError = (err) => {
      httpServer.removeListener('listening', onListening);
      reject(err);
    };
    const onListening = () => {
      httpServer.removeListener('error', onError);
      resolve(httpServer.address().port);
    };
    httpServer.once('error', onError);
    httpServer.once('listening', onListening);
    httpServer.listen(port, '127.0.0.1');
  });
}

async function startLocalServer() {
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

  for (const candidate of PREFERRED_PORTS) {
    try {
      const boundPort = await listenOnPort(server, candidate);
      serverUrl = `http://127.0.0.1:${boundPort}/`;
      return serverUrl;
    } catch (err) {
      if (err && (err.code === 'EADDRINUSE' || err.code === 'EACCES') && candidate !== 0) {
        continue;
      }
      throw err;
    }
  }
  throw new Error('Không thể mở cổng loopback nội bộ cho Vanhna Hub.');
}

function isAllowedOrigin(urlStr) {
  if (!urlStr || !serverUrl) return false;
  try {
    return new URL(urlStr).origin === new URL(serverUrl).origin;
  } catch {
    return false;
  }
}

function setupTray(startUrl) {
  if (tray || !fs.existsSync(ICON_PATH)) return;
  try {
    const icon = nativeImage.createFromPath(ICON_PATH).resize({ width: 18, height: 18 });
    tray = new Tray(icon);
    tray.setToolTip('Vanhna Hub');
    const openAndNavigate = (hash) => {
      if (!mainWindow) {
        createWindow(startUrl);
      } else {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
      }
      if (hash && mainWindow) {
        mainWindow.webContents.executeJavaScript(`window.location.hash = ${JSON.stringify(hash)};`).catch(() => {});
      }
    };

    const trayMenu = Menu.buildFromTemplate([
      { label: 'Mở Vanhna Hub', click: () => openAndNavigate('#home') },
      { type: 'separator' },
      { label: 'Dung lượng & Sao lưu', click: () => openAndNavigate('#storage') },
      { label: 'Cài đặt', click: () => openAndNavigate('#settings') },
      { type: 'separator' },
      {
        label: 'Thoát hoàn toàn',
        click: () => {
          app.quit();
        }
      }
    ]);
    tray.setContextMenu(trayMenu);
    tray.on('double-click', () => openAndNavigate(''));
  } catch {
    // Khay hệ thống không bắt buộc trên một số desktop Linux
  }
}

function createWindow(startUrl) {
  const devUrl = process.env.VANHNAHUB_DEV_URL;
  const targetUrl = devUrl || startUrl;
  const saved = loadWindowState();

  const webPreferences = {
    preload: path.join(__dirname, 'preload.cjs'),
    contextIsolation: true,
    nodeIntegration: false,
    sandbox: true,
    spellcheck: false
  };

  mainWindow = new BrowserWindow({
    width: saved.width,
    height: saved.height,
    x: saved.x,
    y: saved.y,
    minWidth: 360,
    minHeight: 540,
    backgroundColor: saved.backgroundColor,
    title: 'Vanhna Hub',
    icon: fs.existsSync(ICON_PATH) ? ICON_PATH : undefined,
    autoHideMenuBar: true,
    show: false,
    webPreferences
  });

  if (saved.maximized) {
    mainWindow.maximize();
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  // Cấp quyền có kiểm soát (chỉ cho loopback origin của ứng dụng)
  const ALLOWED_PERMISSIONS = new Set([
    'media',
    'mediaKeySystem',
    'geolocation',
    'clipboard-read',
    'clipboard-sanitized-write',
    'fullscreen',
    'notifications'
  ]);

  const isTrustedRequest = (url) => Boolean(devUrl && url.startsWith(devUrl)) || isAllowedOrigin(url);

  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    callback(ALLOWED_PERMISSIONS.has(permission) && isTrustedRequest(webContents.getURL()));
  });

  session.defaultSession.setPermissionCheckHandler((webContents, permission) => {
    return ALLOWED_PERMISSIONS.has(permission) && isTrustedRequest(webContents.getURL());
  });

  // Mở liên kết ngoài bằng trình duyệt hệ thống; cửa sổ con nội bộ dùng chung cấu hình an toàn
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      if (!devUrl && isAllowedOrigin(url)) {
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            backgroundColor: loadWindowState().backgroundColor,
            autoHideMenuBar: true,
            webPreferences: {
              contextIsolation: true,
              nodeIntegration: false,
              sandbox: true,
              spellcheck: false
            }
          }
        };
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

  const persistBounds = () => {
    if (!mainWindow) return;
    const maximized = mainWindow.isMaximized();
    if (!maximized) {
      const bounds = mainWindow.getBounds();
      saveWindowState({ width: bounds.width, height: bounds.height, x: bounds.x, y: bounds.y, maximized: false });
    } else {
      saveWindowState({ maximized: true });
    }
  };
  mainWindow.on('resize', persistBounds);
  mainWindow.on('move', persistBounds);
  mainWindow.on('close', persistBounds);

  const menu = Menu.buildFromTemplate([
    {
      label: 'Vanhna Hub',
      submenu: [
        {
          label: 'Trang chủ',
          accelerator: 'Alt+0',
          click: () =>
            mainWindow?.webContents.executeJavaScript("window.location.hash = '#home';").catch(() => {})
        },
        { role: 'reload', label: 'Tải lại' },
        { role: 'forceReload', label: 'Tải lại bỏ cache' },
        { type: 'separator' },
        { role: 'resetZoom', label: 'Cỡ chữ mặc định' },
        { role: 'zoomIn', label: 'Phóng to' },
        { role: 'zoomOut', label: 'Thu nhỏ' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Toàn màn hình' },
        { role: 'toggleDevTools', label: 'Công cụ nhà phát triển' },
        { type: 'separator' },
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

ipcMain.on('vanhnahub:set-theme-bg', (_event, hexColor) => {
  if (typeof hexColor !== 'string' || !/^#[0-9a-f]{6}$/i.test(hexColor)) return;
  saveWindowState({ backgroundColor: hexColor });
  if (mainWindow) {
    mainWindow.setBackgroundColor(hexColor);
  }
});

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
    setupTray(startUrl);

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow(startUrl);
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      if (tray) tray.destroy();
      if (server) server.close();
      app.quit();
    }
  });
}

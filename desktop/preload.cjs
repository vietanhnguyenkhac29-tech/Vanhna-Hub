'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// Cầu nối tối giản, an toàn — không lộ API Node.js trực tiếp ra giao diện web
contextBridge.exposeInMainWorld('vanhnahubDesktop', {
  isDesktop: true,
  platform: process.platform,
  version: process.versions.electron,
  setThemeBackground: (hexColor) => {
    if (typeof hexColor === 'string' && /^#[0-9a-f]{6}$/i.test(hexColor)) {
      ipcRenderer.send('vanhnahub:set-theme-bg', hexColor);
    }
  }
});

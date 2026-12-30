'use strict';

const { contextBridge } = require('electron');

// Cầu nối tối giản, an toàn — không lộ API Node.js ra giao diện web
contextBridge.exposeInMainWorld('vanhnahubDesktop', {
  isDesktop: true,
  platform: process.platform,
  version: process.versions.electron
});

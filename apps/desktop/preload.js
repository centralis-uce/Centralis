const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('centralisDesktop', {
  platform: process.platform,
  isDesktop: true
});

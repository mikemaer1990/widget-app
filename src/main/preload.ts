// Preload script for secure communication between main and renderer
// This will be fully implemented in Phase 3.7

import { contextBridge } from 'electron';

// Expose APIs to renderer process safely
contextBridge.exposeInMainWorld('electronAPI', {
  // Placeholder APIs - will be implemented in Phase 3.7
  platform: process.platform,
  version: process.versions.electron,
});

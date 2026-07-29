const { app, BrowserWindow, session } = require('electron');
const path = require('path');
// Check if we are in development mode
const isDev = app.isPackaged ? false : true;
const { spawn } = require('child_process');

// Disable hardware acceleration to fix white screen issues on some Windows systems
app.disableHardwareAcceleration();

let backendProcess;

function startBackend() {
  if (isDev) return;

  // When packaged, files in 'asarUnpack' are moved to 'app.asar.unpacked'
  const backendEntry = path.join(__dirname, '../backend/server.js').replace('app.asar', 'app.asar.unpacked');
  const backendCwd = path.join(__dirname, '../backend').replace('app.asar', 'app.asar.unpacked');
  
  console.log('Starting backend from:', backendEntry);

  backendProcess = spawn(process.execPath, [backendEntry], {
    cwd: backendCwd,
    env: { 
      ...process.env, 
      NODE_ENV: 'production',
      ELECTRON_RUN_AS_NODE: '1'
    },
    windowsHide: true
  });

  backendProcess.on('error', (err) => {
    const fs = require('fs');
    const logPath = path.join(app.getPath('userData'), 'backend-error.log');
    fs.appendFileSync(logPath, `[${new Date().toISOString()}] Failed to start backend: ${err.message}\n`);
  });

  backendProcess.stdout.on('data', (data) => {
    console.log(`Backend: ${data}`);
  });

  backendProcess.stderr.on('data', (data) => {
    const fs = require('fs');
    const logPath = path.join(app.getPath('userData'), 'backend-stderr.log');
    fs.appendFileSync(logPath, `[${new Date().toISOString()}] Backend STDERR: ${data}\n`);
    console.error(`Backend Error: ${data}`);
  });
}

function createWindow() {
  // Start backend if not in dev
  startBackend();

  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    icon: path.join(__dirname, '../public/favicon.ico'), // Ensure this exists or point to valid icon
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    // Correctly load the file and handle the hash route manually if needed
    const indexPath = path.join(__dirname, '../dist/index.html');
    mainWindow.loadFile(indexPath);
  }

  // Open DevTools in development
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    if (backendProcess) {
      backendProcess.kill();
    }
    app.quit();
  });
}

app.whenReady().then(async () => {
  // Clear cache to fix "Access is denied" errors
  if (session.defaultSession) {
    await session.defaultSession.clearCache();
  }
  
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (backendProcess) {
    backendProcess.kill();
  }
  if (process.platform !== 'darwin') app.quit();
});

app.on('quit', () => {
  if (backendProcess) {
    backendProcess.kill();
  }
});

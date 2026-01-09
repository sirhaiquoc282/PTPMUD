import { app, BrowserWindow } from 'electron'
import path from 'path'
import { isDevEnv } from './utils/isDevEnv.js';

// Set app name
app.setName('Hệ thống quản lý khách sạn');

// Suppress SSL certificate errors in development
if (isDevEnv()) {
  app.commandLine.appendSwitch('ignore-certificate-errors');
  app.commandLine.appendSwitch('ignore-ssl-errors');
}

app.whenReady().then(() => {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 768,
    center: true,
    webPreferences: {
      nodeIntegration: true,
      webSecurity: !isDevEnv() // Disable web security in development to avoid SSL issues
    }
  });

  // Suppress SSL errors in console (optional, for cleaner logs)
  if (isDevEnv()) {
    mainWindow.webContents.on('certificate-error', (event, url, error, certificate, callback) => {
      // In development, ignore certificate errors
      event.preventDefault();
      callback(true);
    });
  }

  if (isDevEnv()) {
    mainWindow.loadURL('http://localhost:5173')
    // mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(app.getAppPath(), 'dist-react', 'index.html'))
  }
})

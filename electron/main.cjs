const { app, BrowserWindow, Menu, ipcMain, shell, session } = require('electron');
const path = require('path');
const store = require('./store.cjs');
const registerAiHandlers = require('./ai.cjs');
const { exportPptx, exportPdf } = require('./export.cjs');

const devUrl = process.env.VITE_DEV_SERVER_URL || '';
const isDev = Boolean(devUrl) && !app.isPackaged;
const SMOKE_TEST = process.argv.includes('--smoke-test');

let mainWindow = null;

app.setName('TeachSlides PH');
app.setAppUserModelId('ph.teachslides.app');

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
}

function sendMenu(action) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('menu:action', action);
  }
}

function buildMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        { label: 'New presentation', accelerator: 'CmdOrCtrl+N', click: () => sendMenu('new') },
        { label: 'Save lesson', accelerator: 'CmdOrCtrl+S', click: () => sendMenu('save') },
        { type: 'separator' },
        { label: 'Export to PowerPoint…', accelerator: 'CmdOrCtrl+E', click: () => sendMenu('export-pptx') },
        { label: 'Export to PDF…', accelerator: 'CmdOrCtrl+Shift+E', click: () => sendMenu('export-pdf') },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Go',
      submenu: [
        { label: 'Create', accelerator: 'CmdOrCtrl+1', click: () => sendMenu('nav-create') },
        { label: 'My Lessons', accelerator: 'CmdOrCtrl+2', click: () => sendMenu('nav-lessons') },
        { label: 'Settings', accelerator: 'CmdOrCtrl+,', click: () => sendMenu('nav-settings') },
        { type: 'separator' },
        { label: 'Present', accelerator: 'F5', click: () => sendMenu('present') },
      ],
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'GitHub repository',
          click: () => shell.openExternal('https://github.com/fsocietyshinjuu/teachslides-ph'),
        },
        {
          label: 'Report an issue',
          click: () => shell.openExternal('https://github.com/fsocietyshinjuu/teachslides-ph/issues'),
        },
        { type: 'separator' },
        { label: 'About TeachSlides PH', click: () => sendMenu('about') },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function applyCsp() {
  if (isDev) return;
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'",
        ],
      },
    });
  });
}

function createWindow() {
  const iconPath = path.join(__dirname, '..', 'build', 'icon.png');
  mainWindow = new BrowserWindow({
    width: 1460,
    height: 940,
    minWidth: 1120,
    minHeight: 720,
    show: false,
    backgroundColor: '#eef3ef',
    title: 'TeachSlides PH',
    autoHideMenuBar: true,
    icon: iconPath,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: true,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    if (SMOKE_TEST) {
      setTimeout(async () => {
        try {
          const result = await mainWindow.webContents.executeJavaScript(`(() => ({
            title: document.title,
            navButtons: document.querySelectorAll('.sidebar nav button').length,
            heading: document.querySelector('.view h1, .create-hero h1, h1')?.innerText || '',
            errors: window.__teachSlidesErrors || []
          }))()`);
          const ipc = await mainWindow.webContents.executeJavaScript(`(async () => {
            const id = crypto.randomUUID();
            const deck = {
              id,
              title: 'IPC smoke test',
              subjectLabel: 'Science',
              gradeLevel: 10,
              themeId: 'sampaguita',
              slides: [{ id: 'slide-1', layout: 'content', title: 'Test slide', bullets: ['Point'], notes: 'Note' }],
              meta: {}
            };
            try {
              await window.teach.lessons.save(deck);
              const listed = (await window.teach.lessons.list()).some((item) => item.id === id);
              const got = await window.teach.lessons.get(id);
              await window.teach.lessons.remove(id);
              const removed = !(await window.teach.lessons.list()).some((item) => item.id === id);
              const settings = await window.teach.settings.get();
              const info = await window.teach.app.info();
              return { listed, gotTitle: got.title, removed, hasSettings: typeof settings.provider === 'string', version: info.version };
            } catch (error) {
              return { error: error.message };
            }
          })()`);
          console.log('SMOKE_RESULT ' + JSON.stringify({ ...result, ipc }));
          const ok = result.navButtons >= 3 && ipc.listed && ipc.removed && ipc.hasSettings;
          app.exit(ok ? 0 : 1);
        } catch (error) {
          console.log('SMOKE_ERROR ' + error.message);
          app.exit(1);
        }
      }, 1800);
    }
  });

  mainWindow.webContents.on('console-message', (_event, level, message) => {
    if (level >= 2) console.log(`RENDERER[${level}] ${message}`);
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    const allowed = isDev ? url.startsWith(devUrl) : url.startsWith('file://');
    if (!allowed) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });

  if (isDev) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'renderer-dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function registerIpc() {
  registerAiHandlers(ipcMain);

  ipcMain.handle('settings:get', () => store.publicSettings());
  ipcMain.handle('settings:save', (_event, patch) => store.saveSettings(patch || {}));

  ipcMain.handle('lessons:list', () => store.listLessons());
  ipcMain.handle('lessons:get', (_event, id) => store.getLesson(id));
  ipcMain.handle('lessons:save', (_event, deck) => store.saveLesson(deck));
  ipcMain.handle('lessons:delete', (_event, id) => store.deleteLesson(id));
  ipcMain.handle('lessons:duplicate', (_event, id) => store.duplicateLesson(id));
  ipcMain.handle('lessons:import', () => store.importLesson(mainWindow));
  ipcMain.handle('lessons:export-json', (_event, deck) => store.exportLessonJson(mainWindow, deck));

  ipcMain.handle('export:pptx', (_event, payload) =>
    exportPptx(mainWindow, payload?.deck, payload?.theme)
  );
  ipcMain.handle('export:pdf', (_event, payload) =>
    exportPdf(mainWindow, payload?.deck, payload?.theme)
  );

  ipcMain.handle('app:info', () => ({
    version: app.getVersion(),
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
    platform: process.platform,
    arch: process.arch,
    isPackaged: app.isPackaged,
    dataDir: store.dataDir(),
    repoUrl: 'https://github.com/fsocietyshinjuu/teachslides-ph',
  }));

  ipcMain.handle('app:open-data-folder', () => store.openDataFolder());
  ipcMain.handle('app:open-external', (_event, url) => {
    if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
      return shell.openExternal(url);
    }
    return null;
  });
  ipcMain.handle('app:show-item', (_event, filePath) => {
    if (typeof filePath === 'string' && filePath) shell.showItemInFolder(filePath);
  });
}

if (gotLock) {
  app.whenReady().then(() => {
    try {
      store.seedFirstRun();
    } catch (error) {
      console.error('Could not seed sample lesson:', error.message);
    }
    applyCsp();
    buildMenu();
    registerIpc();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}

const { app, BrowserWindow, Menu, nativeTheme, net, powerSaveBlocker, protocol, screen, shell } = require('electron');
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');

const ROOT = path.join(__dirname, 'app');
const HOME = 'app://attention/index.html';
let win = null, blocker = null;

app.setAppUserModelId('io.github.nonalphanumeric.attentiontraining');
// A real origin, so saved settings persist and sounds load as on the web.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
// Sessions run with the window minimised or covered: keep the audio scheduler at full speed.
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const stateFile = () => path.join(app.getPath('userData'), 'window.json');
function loadState() {
  const def = { width: 1180, height: 860 };
  try {
    const s = JSON.parse(fs.readFileSync(stateFile(), 'utf8'));
    const visible = screen.getAllDisplays().some(({ workArea: a }) => s.x < a.x + a.width - 80 && s.x + s.width > a.x + 80 && s.y >= a.y - 10 && s.y < a.y + a.height - 80);
    return visible ? s : { ...def, maximized: s.maximized };
  } catch { return def; }
}
function saveState() { try { fs.writeFileSync(stateFile(), JSON.stringify({ ...win.getNormalBounds(), maximized: win.isMaximized() })); } catch {} }
const paper = () => (nativeTheme.shouldUseDarkColors ? '#15120d' : '#f1e7d0');
const openOutside = url => { if (/^https?:\/\//.test(url)) shell.openExternal(url); };

function createWindow() {
  const s = loadState();
  win = new BrowserWindow({
    x: s.x, y: s.y, width: s.width, height: s.height, minWidth: 380, minHeight: 560,
    title: 'Attention Training', backgroundColor: paper(), show: false,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false },
  });
  if (s.maximized) win.maximize();
  win.once('ready-to-show', () => win.show());
  setTimeout(() => { if (win && !win.isVisible()) win.show(); }, 4000); // never leave an invisible app
  win.on('close', saveState);
  win.on('closed', () => { win = null; });
  const wc = win.webContents;
  wc.setWindowOpenHandler(({ url }) => { openOutside(url); return { action: 'deny' }; });
  wc.on('will-navigate', (e, url) => { if (!url.startsWith('app://attention/')) { e.preventDefault(); openOutside(url); } });
  // Don't let Windows sleep in the middle of a session.
  wc.on('media-started-playing', () => hold(true));
  wc.on('audio-state-changed', e => hold(e.audible));
  wc.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return;
    if (k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (k.key === 'Escape' && win.isFullScreen()) { win.setFullScreen(false); e.preventDefault(); }
  });
  win.loadURL(HOME);
}
function hold(on) {
  if (on && blocker === null) blocker = powerSaveBlocker.start('prevent-app-suspension');
  else if (!on && blocker !== null) { powerSaveBlocker.stop(blocker); blocker = null; }
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    protocol.handle('app', req => {
      const file = path.normalize(path.join(ROOT, decodeURIComponent(new URL(req.url).pathname)));
      if (!file.startsWith(ROOT + path.sep)) return new Response('Not found', { status: 404 });
      return net.fetch(pathToFileURL(file).toString()).catch(() => new Response('Not found', { status: 404 }));
    });
    Menu.setApplicationMenu(Menu.buildFromTemplate([{ label: 'View', submenu: [{ role: 'zoomIn' }, { role: 'zoomIn', accelerator: 'CmdOrCtrl+=', visible: false }, { role: 'zoomOut' }, { role: 'resetZoom' }, { role: 'close' }] }]));
    app.on('browser-window-created', (_, w) => w.setMenuBarVisibility(false));
    createWindow();
  });
  app.on('window-all-closed', () => app.quit());
}

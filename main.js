const { app, BrowserWindow, screen, Menu, ipcMain, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');

const isDev = process.env.NODE_ENV === 'development';
const isMac = process.platform === 'darwin';
const FILE_FILTERS = [{ name: 'Code Files', extensions: ['js', 'css', 'html'] }];

// Unsaved-changes state, reported by each window's renderer.
const dirtyWindowIds = new Set();

function createWindow() {
	const { x: areaX, y: areaY, width: areaWidth } = screen.getPrimaryDisplay().workArea;
	const windowWidth = 800;
	const windowHeight = 800;

	const win = new BrowserWindow({
		width: windowWidth,
		height: windowHeight,
		x: areaX + areaWidth - windowWidth,
		y: areaY,
		show: false,
		webPreferences: {
			preload: path.join(__dirname, 'preload.js'),
			contextIsolation: true,
			nodeIntegration: false,
			sandbox: true,
		},
	});

	win.loadFile(path.join(__dirname, 'index.html'));

	if (isDev) win.webContents.openDevTools();

	win.once('ready-to-show', () => win.show());

	const windowId = win.id;
	win.on('closed', () => dirtyWindowIds.delete(windowId));

	win.on('close', (e) => {
		if (!dirtyWindowIds.has(windowId)) return;
		const choice = dialog.showMessageBoxSync(win, {
			type: 'warning',
			buttons: ['Discard changes', 'Cancel'],
			defaultId: 1,
			cancelId: 1,
			message: 'You have unsaved changes.',
			detail: 'Close the window and discard them?',
		});
		if (choice === 1) e.preventDefault();
	});

	return win;
}

function buildMenu() {
	// On macOS the App and Edit menus provide Cmd+Q, Cmd+C/V/X/A and friends;
	// without them those shortcuts stop working.
	if (isMac) {
		Menu.setApplicationMenu(
			Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]),
		);
	} else {
		Menu.setApplicationMenu(null);
	}
}

ipcMain.handle('file-open', async (e) => {
	const win = BrowserWindow.fromWebContents(e.sender);
	const { canceled, filePaths } = await dialog.showOpenDialog(win, {
		properties: ['openFile'],
		filters: FILE_FILTERS,
	});
	if (canceled || filePaths.length === 0) return { canceled: true };

	const filePath = filePaths[0];
	try {
		const content = await fs.readFile(filePath, 'utf-8');
		return { filePath, fileName: path.basename(filePath), content };
	} catch (err) {
		return { error: err.message };
	}
});

ipcMain.handle('file-save', async (e, { content, filePath, saveAs }) => {
	if (typeof content !== 'string') return { error: 'Invalid content' };

	let targetPath = filePath;
	if (saveAs || !targetPath) {
		const win = BrowserWindow.fromWebContents(e.sender);
		const result = await dialog.showSaveDialog(win, {
			filters: FILE_FILTERS,
			defaultPath: filePath || undefined,
		});
		if (result.canceled || !result.filePath) return { canceled: true };
		targetPath = result.filePath;
	}

	try {
		await fs.writeFile(targetPath, content, 'utf-8');
		return { filePath: targetPath, fileName: path.basename(targetPath) };
	} catch (err) {
		return { error: err.message };
	}
});

ipcMain.on('set-dirty', (e, isDirty) => {
	const win = BrowserWindow.fromWebContents(e.sender);
	if (!win) return;
	if (isDirty) dirtyWindowIds.add(win.id);
	else dirtyWindowIds.delete(win.id);
});

app.on('window-all-closed', () => {
	if (!isMac) app.quit();
});

app.whenReady().then(() => {
	buildMenu();
	createWindow();

	app.on('activate', () => {
		if (BrowserWindow.getAllWindows().length === 0) createWindow();
	});
});

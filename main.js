const { app, BrowserWindow, screen, Menu, shell, ipcMain, dialog } = require('electron');
const path = require('node:path');
const isDev = process.env.NODE_ENV === 'development';
const fs = require('fs');

let window;

function createWindow() {
	const primaryDisplay = screen.getPrimaryDisplay();
	const { width: screenWidth, height: screenHeight } = primaryDisplay.workArea;
	const windowWidth = 800;
	const windowHeight = 800;
	window = new BrowserWindow({
		width: windowWidth,
		height: windowHeight,
		x: screenWidth - windowWidth,
		y: 0,
		show: false,
		webPreferences: {
			preload: path.join(__dirname, 'preload.js'),
			nodeIntegration: true,
			contextIsolation: false,
		},
	});

	window.loadFile('index.html');

	const menuTemplate = [];

	const menu = Menu.buildFromTemplate(menuTemplate);
	Menu.setApplicationMenu(menu);

	window.webContents.openDevTools();

	window.once('ready-to-show', () => {
		window.show();
	});
}

app.whenReady().then(() => {
	createWindow();

	app.on('activate', () => {
		if (BrowserWindow.getAllWindows().length === 0) createWindow();
	});

	app.on('window-all-closed', () => {
		if (process.platform !== 'darwin') app.quit();
	});
});

ipcMain.on('file-open', (e) => {
	const paths = dialog.showOpenDialogSync({
		properties: ['openFile'],
		filters: [{ name: 'Code Files', extensions: ['js', 'css', 'html'] }],
	});
	if (paths && paths.length > 0) {
		const path = paths[0];
		const fileContent = fs.readFileSync(path, 'utf-8');
		e.returnValue = {
			content: fileContent,
			filePath: path,
		};
	} else {
		e.returnValue = null;
	}
});

ipcMain.on('file-save', (e, content) => {
	const path = dialog.showSaveDialogSync({
		filters: [{ name: 'Code Files', extensions: ['js', 'css', 'html'] }],
	});
	if (path) {
		try {
			fs.writeFileSync(path, content, 'utf-8');
			e.returnValue = path;
		} catch (err) {
			e.returnValue = null;
		}
	}
});

const { app, BrowserWindow, screen, Menu, shell } = require('electron');
const path = require('node:path');
const isDev = process.env.NODE_ENV === 'development';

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

	// window.webContents.openDevTools();

	window.once('ready-to-show', () => {
		console.log('window is ready to be displayed');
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

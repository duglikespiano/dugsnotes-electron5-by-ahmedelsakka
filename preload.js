const { contextBridge, ipcRenderer } = require('electron');

// Only these three functions are exposed to the page; it gets no direct Node access.
contextBridge.exposeInMainWorld('api', {
	openFile: () => ipcRenderer.invoke('file-open'),
	saveFile: (content, filePath, saveAs = false) => ipcRenderer.invoke('file-save', { content, filePath, saveAs }),
	setDirty: (isDirty) => ipcRenderer.send('set-dirty', Boolean(isDirty)),
});

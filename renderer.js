const { ipcRenderer } = require('electron');

const newButton = document.querySelector('#btn-new');
const saveButton = document.querySelector('#btn-save');
const openButton = document.querySelector('#btn-open');
const fileNameSpan = document.querySelector('#filename-span');
const typeSpan = document.querySelector('#type-span');
let editor = document.querySelector('#editor');

const updateInfo = (path) => {
	let typeDisplayed = 'Javascript';
	let type = 'javascript';

	if (path) {
		const filename = path.match(/[^/]+$/)[0];
		fileNameSpan.textContent = filename;
		document.title = filename;

		if (path.match(/.html$/)) {
			typeDisplayed = 'HTML';
			type = 'htmlmixed';
		} else if (path.match(/.css$/)) {
			typeDisplayed = 'CSS';
			type = 'css';
		} else if (path.match(/.js$/)) {
			typeDisplayed = 'Javascript';
			type = 'javascript';
		}

		editor.setOption('mode', type);
	} else if (path === null) {
		fileNameSpan.textContent = '';
		document.title = 'Code Editor';
	}
	typeSpan.textContent = typeDisplayed;
};

const handleNewButton = () => {
	editor.setValue('');
	updateInfo(null);
};

const handleSaveButton = () => {
	const editorContent = editor.getValue();
	const filePath = ipcRenderer.sendSync('file-save', editorContent);
	if (!filePath) {
		alert('Error saving the file');
	} else {
		updateInfo(filePath);
	}
};

const handleOpenButton = () => {
	const fileEntry = ipcRenderer.sendSync('file-open');
	if (fileEntry) {
		updateInfo(fileEntry.filePath);
		editor.setValue(fileEntry.content);
	}
};

newButton.addEventListener('click', handleNewButton);
saveButton.addEventListener('click', handleSaveButton);
openButton.addEventListener('click', handleOpenButton);

editor = CodeMirror(editor, {
	mode: { name: 'javascript', json: true },
	lineNumbers: true,
	theme: 'lesser-dark',
});

updateInfo(null);

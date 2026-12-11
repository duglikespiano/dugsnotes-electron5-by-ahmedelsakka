const newButton = document.querySelector('#btn-new');
const openButton = document.querySelector('#btn-open');
const saveButton = document.querySelector('#btn-save');
const saveAsButton = document.querySelector('#btn-save-as');
const fileNameSpan = document.querySelector('#filename-span');
const typeSpan = document.querySelector('#type-span');

const DEFAULT_TITLE = 'Code Editor';
const DEFAULT_TYPE = { label: 'Javascript', mode: 'javascript' };
const TYPES_BY_EXTENSION = {
	html: { label: 'HTML', mode: 'htmlmixed' },
	htm: { label: 'HTML', mode: 'htmlmixed' },
	css: { label: 'CSS', mode: 'css' },
	js: DEFAULT_TYPE,
};

const editor = CodeMirror(document.querySelector('#editor'), {
	mode: DEFAULT_TYPE.mode,
	lineNumbers: true,
	theme: 'lesser-dark',
});

let currentFilePath = null;
let currentFileName = null;
let lastReportedDirty = null;

const getType = (fileName) => {
	const match = fileName && fileName.match(/\.([^.]+)$/);
	return (match && TYPES_BY_EXTENSION[match[1].toLowerCase()]) || DEFAULT_TYPE;
};

const isDirty = () => !editor.isClean();

const reportDirty = () => {
	const dirty = isDirty();
	if (dirty !== lastReportedDirty) {
		lastReportedDirty = dirty;
		window.api.setDirty(dirty);
	}
	refreshTitle();
};

const refreshTitle = () => {
	const name = currentFileName || DEFAULT_TITLE;
	document.title = isDirty() ? `• ${name}` : name;
};

const setFile = (filePath, fileName) => {
	currentFilePath = filePath;
	currentFileName = fileName;
	const type = getType(fileName);
	fileNameSpan.textContent = fileName || '';
	typeSpan.textContent = type.label;
	editor.setOption('mode', type.mode);
};

const markClean = () => {
	editor.markClean();
	reportDirty();
};

const loadDocument = (content, filePath, fileName) => {
	editor.setValue(content);
	editor.clearHistory(); // so Undo can't bring back the previous file
	setFile(filePath, fileName);
	markClean();
};

const confirmDiscard = () => !isDirty() || confirm('You have unsaved changes. Discard them?');

const handleNewButton = () => {
	if (!confirmDiscard()) return;
	loadDocument('', null, null);
};

const handleOpenButton = async () => {
	if (!confirmDiscard()) return;
	const result = await window.api.openFile();
	if (result.canceled) return;
	if (result.error) {
		alert(`Error opening the file: ${result.error}`);
		return;
	}
	loadDocument(result.content, result.filePath, result.fileName);
};

const save = async (saveAs) => {
	const result = await window.api.saveFile(editor.getValue(), currentFilePath, saveAs);
	if (result.canceled) return;
	if (result.error) {
		alert(`Error saving the file: ${result.error}`);
		return;
	}
	setFile(result.filePath, result.fileName);
	markClean();
};

newButton.addEventListener('click', handleNewButton);
openButton.addEventListener('click', handleOpenButton);
saveButton.addEventListener('click', () => save(false));
saveAsButton.addEventListener('click', () => save(true));

editor.on('change', reportDirty);

setFile(null, null);
reportDirty();

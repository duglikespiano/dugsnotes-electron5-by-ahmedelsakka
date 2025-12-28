const newButton = document.querySelector('#btn-new');
const saveButton = document.querySelector('#btn-save');
const openButton = document.querySelector('#btn-open');
const editor = document.querySelector('#editor');

const handleNewButton = async () => {};
const handleSaveButton = async () => {};
const handleOpenButton = async () => {};

newButton.addEventListener('click', handleNewButton);
saveButton.addEventListener('click', handleSaveButton);
openButton.addEventListener('click', handleOpenButton);

editor = CodeMirror(editor, {
	mode: { name: 'javascript', json: true },
	lineNumbers: true,
	theme: 'lesser-dark',
});

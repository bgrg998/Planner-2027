// Baixar arquivos.

export async function saveFile(filename, data) {
  const dl = window.claude?.use && (await window.claude.use('downloads'));
  if (dl) return dl.save({filename, data});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], {type: 'application/json'}));
  a.download = filename;
  a.click();
}

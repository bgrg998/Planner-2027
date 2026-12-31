// Baixar arquivos e reduzir fotos.

export async function saveFile(filename, data) {
  const dl = window.claude?.use && (await window.claude.use('downloads'));
  if (dl) return dl.save({filename, data});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], {type: 'application/json'}));
  a.download = filename;
  a.click();
}
export const reduz = file =>
  new Promise((ok, no) => {
    const r = new FileReader();
    r.onerror = no;
    r.onload = () => {
      const i = new Image();
      i.onerror = no;
      i.onload = () => {
        const k = Math.min(1, 700 / Math.max(i.width, i.height)),
          c = document.createElement('canvas');
        c.width = i.width * k;
        c.height = i.height * k;
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/jpeg', 0.7));
      };
      i.src = r.result;
    };
    r.readAsDataURL(file);
  });

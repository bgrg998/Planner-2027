// Exportar e importar backup.
import {saveFile} from '../base/arquivos.js';
import {html, useState} from '../base/react.js';

export function Backup({s, restore}) {
  const [msg, setMsg] = useState(''),
    [novo, setNovo] = useState(null);
  const ler = async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const o = JSON.parse(await f.text());
      if (!['habits', 'meds', 'ev', 'goals'].every(k => Array.isArray(o[k]))) throw 0;
      setNovo(o);
      setMsg('');
    } catch (x) {
      setNovo(null);
      setMsg('Este arquivo não é um backup do planner.');
    }
  };
  return html`<footer class="mt-8 pt-3 border-t border-[var(--bd)] text-sm"><div class="flex flex-wrap gap-2 items-center"><button class="chip" onClick=${() =>
    saveFile('planner-2027-backup.json', JSON.stringify(s)).then(
      () => setMsg(''),
      () => setMsg('O backup não foi salvo.'),
    )}>Exportar Backup (.json)</button><label class="chip cursor-pointer">Importar Backup (.json)<input type="file" accept=".json,application/json" class="sr-only" onChange=${ler}/></label></div>
  ${
    novo &&
    html`<div class="mt-2">Importar vai substituir todos os dados atuais. <button class="btn" onClick=${() => {
      restore(novo);
      setNovo(null);
      setMsg('Backup restaurado.');
    }}>Substituir</button> <button class="chip" onClick=${() => setNovo(null)}>Cancelar</button></div>`
  }<p role="status">${msg}</p><p class="text-xs">O arquivo contém seus dados de saúde e finanças. Guarde em local privado.</p></footer>`;
}

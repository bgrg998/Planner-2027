// Aba Notas.
import {now} from '../base/datas.js';
import {uid} from '../base/formatos.js';
import {html, useState} from '../base/react.js';
import {Card, Confirma} from '../componentes/basicos.js';

export const CATN = ['Faculdade', 'Saúde', 'Trabalho', 'Pessoal', 'Ideias'];
export const buscaNotas = (s, q) => {
  const p = q
    .toLowerCase()
    .split(/[^\p{L}\d]+/u)
    .filter(w => w.length > 3);
  return (
    s.cadernos
      .filter(c => p.some(w => (c.titulo + ' ' + c.n).toLowerCase().includes(w)))
      .slice(0, 3)
      .map(c => '[' + c.titulo + '] ' + c.n.slice(0, 400))
      .join(' | ') || 'nenhum'
  );
};
export const Captura = ({up}) => {
  const [q, setQ] = useState('');
  const salva = () => {
    if (!q.trim()) return;
    up(x => {
      x.notas.unshift({id: uid(), n: q.trim(), date: now});
    });
    setQ('');
  };
  return html`<div class="flex gap-2"><input class="in flex-1" aria-label="Nota rápida" placeholder="Anote rápido" value=${q} onChange=${e => setQ(e.target.value)} onKeyDown=${e => e.key === 'Enter' && salva()}/><button class="btn" onClick=${salva}>Salvar</button></div>`;
};
export const ordem = l => [...l].sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (b.mod || 0) - (a.mod || 0));
export function NotasCard({s, up, go}) {
  return html`<${Card} t="Notas"><${Captura} up=${up}/>${ordem(s.cadernos)
    .filter(c => c.pin)
    .slice(0, 3)
    .map(
      c => html`<p key=${c.id} class="text-sm mt-2">📌 <b>${c.titulo}</b></p>`,
    )}<p class="text-sm mt-2">${s.notas.length} na caixa de entrada</p><button class="chip mt-2" onClick=${() => go('Notas')}>Abrir caderno</button><//>`;
}
export function Notas({s, up}) {
  const [v, setV] = useState('Rápidas'),
    [q, setQ] = useState(''),
    [cat, setCat] = useState('Todas'),
    [sel, setSel] = useState(null);
  const c = s.cadernos.find(x => x.id === sel),
    set = (k, val) =>
      up(x => {
        const y = x.cadernos.find(z => z.id === sel);
        y[k] = val;
        y.mod = Date.now();
      });
  const nova = (n = '') => {
    const id = uid();
    up(x => {
      x.cadernos.unshift({
        id,
        titulo: n.slice(0, 40) || 'Sem título',
        cat: cat === 'Todas' ? 'Pessoal' : cat,
        pin: false,
        n,
        mod: Date.now(),
      });
    });
    setSel(id);
    setV('Organizadas');
    return id;
  };
  const list = ordem(s.cadernos).filter(
    x =>
      (cat === 'Todas' || x.cat === cat) &&
      (x.titulo + ' ' + x.n + ' ' + x.cat).toLowerCase().includes(q.toLowerCase()),
  );
  return html`<div class="space-y-3"><h2 class="text-4xl">Minhas <i class="text-[#C9184A]">notas</i></h2><div class="flex gap-2">${[
    'Rápidas',
    'Organizadas',
  ].map(
    x =>
      html`<button key=${x} class=${'chip ' + (v === x ? 'on' : '')} onClick=${() => {
        setV(x);
        setSel(null);
      }}>${x}</button>`,
  )}</div>
 ${
   v === 'Rápidas'
     ? html`<${Card}><${Captura} up=${up}/>${s.notas.map(
         x =>
           html`<div key=${x.id} class="flex flex-wrap gap-2 items-center py-2 border-b border-[var(--bd)]"><p class="flex-1 basis-48 whitespace-pre-wrap">${x.n}</p><button class="chip" onClick=${() => {
             nova(x.n || '');
             up(y => {
               y.notas = y.notas.filter(z => z.id !== x.id);
             });
           }}>Organizar</button><${Confirma} texto="Excluir" pergunta="Excluir?" fn=${() =>
             up(y => {
               y.notas = y.notas.filter(z => z.id !== x.id);
             })}/></div>`,
       )}<//>`
     : c
       ? html`<${Card}><div class="flex flex-wrap gap-2 mb-2"><button class="chip" onClick=${() => setSel(null)}>‹ Voltar</button><button class=${'chip ' + (c.pin ? 'on' : '')} aria-pressed=${!!c.pin} onClick=${() => set('pin', !c.pin)}>📌 Fixar</button><select class="in" aria-label="Categoria" value=${c.cat} onChange=${e => set('cat', e.target.value)}>${CATN.map(x => html`<option key=${x}>${x}</option>`)}</select><${Confirma} texto="Excluir" pergunta="Excluir?" fn=${() => {
           setSel(null);
           up(y => {
             y.cadernos = y.cadernos.filter(z => z.id !== c.id);
           });
         }}/></div><input class="in w-full serif !text-2xl mb-2" aria-label="Título" value=${c.titulo} onChange=${e => set('titulo', e.target.value)}/><textarea class="in w-full min-h-[40vh]" aria-label="Texto da nota" value=${c.n} onChange=${e => set('n', e.target.value)}></textarea><p class="text-xs">Salvo automaticamente.</p><//>`
       : html`<div class="space-y-3"><div class="flex gap-2"><input class="in flex-1" type="search" aria-label="Buscar notas" placeholder="Buscar" value=${q} onChange=${e => setQ(e.target.value)}/><button class="btn" onClick=${() => nova()}>+ nota</button></div><div class="flex flex-wrap gap-2">${['Todas', ...CATN].map(x => html`<button key=${x} class=${'chip ' + (cat === x ? 'on' : '')} onClick=${() => setCat(x)}>${x}</button>`)}</div>${!list.length && html`<p>Nenhuma nota encontrada.</p>`}<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">${list.map(x => html`<button key=${x.id} class="card text-left" onClick=${() => setSel(x.id)}><p class="serif text-2xl">${x.pin ? '📌 ' : ''}${x.titulo}</p><p class="text-xs text-[#C9184A]">${x.cat}</p><p class="text-sm line-clamp-3">${x.n}</p></button>`)}</div></div>`
 }</div>`;
}

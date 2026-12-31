// Peças visuais usadas em todas as abas: cartão, barra, campo, lista editável.
import {uid} from '../base/formatos.js';
import {h, html, useEffect, useState} from '../base/react.js';

export const I = ({n, s = 17}) => {
  const x = lucide[n] || [];
  return h(
    'svg',
    {
      width: s,
      height: s,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 2,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    },
    (x[0] === 'svg' ? x[2] : x).map(([t, a], i) => h(t, {...a, key: i})),
  );
};
export const Card = ({t, children, c = ''}) =>
  html`<section class=${'card ' + c}>${t && html`<h3 class="text-lg mb-3">${t}</h3>`}${children}</section>`;
export const Bar = ({l, v, m, u = ''}) =>
  html`<div class="mb-3"><div class="flex justify-between text-sm gap-2"><span>${l}</span><span>${Math.round(v)} / ${m}${u}${u && (v > m ? ` (${Math.round(v - m)} acima)` : ` (restam ${Math.round(m - v)})`)}</span></div><div class="h-2 rounded-full bg-[#FFB3C1]/40 mt-1"><div class="h-2 rounded-full bg-[#FF4D6D]" style=${{width: Math.min(100, m ? (v / m) * 100 : 0) + '%'}}></div></div></div>`;
export const In = ({v, set, type = 'text', ...p}) =>
  html`<input class="in" type=${type} value=${v ?? ''} onChange=${e => set(e.target.value)} ...${p}/>`;
// Lista editável usada em todas as seções. f = [chave, rótulo, tipo, largura]
export const Field = ({v, type, set}) =>
  Array.isArray(type)
    ? html`<select class="in" value=${v ?? ''} onChange=${e => set(e.target.value)}><option value="">Escolher</option>${type.map(
        o => {
          const [val, t] = [].concat(o);
          return html`<option key=${val} value=${val}>${t ?? val}</option>`;
        },
      )}</select>`
    : type === 'area'
      ? html`<textarea class="in" rows="2" value=${v ?? ''} onChange=${e => set(e.target.value)}></textarea>`
      : html`<${In} v=${v} type=${type} set=${set}/>`;
export const isM = () => matchMedia('(max-width:768px)').matches;
export function useMob() {
  const [m, setM] = useState(isM);
  useEffect(() => {
    const q = matchMedia('(max-width:768px)'),
      f = () => setM(q.matches);
    q.addEventListener('change', f);
    return () => q.removeEventListener('change', f);
  }, []);
  return m;
}
export function Rows({list, set, f, lead, tail, base = {}, label = 'Adicionar'}) {
  const mob = useMob(),
    [open, setOpen] = useState({}),
    fold = mob && f.length > 1;
  const txt = (x, [k, l, type]) => {
    const v = x[k];
    if (!v || type === 'color' || type === 'area') return '';
    const o = Array.isArray(type) && type.find(o => [].concat(o)[0] === v);
    return (
      (type === 'number' ? l + ': ' : '') +
      (o ? [].concat(o).slice(-1)[0] : type === 'date' ? v.split('-').reverse().join('/') : v)
    );
  };
  const ch = (id, k, v) => set(list.map(x => (x.id === id ? {...x, [k]: v} : x)));
  return html`<div>${list.map(
    x => html`<div key=${x.id} class="flex flex-wrap items-end gap-2 py-2 border-b border-[var(--bd)]">
  ${lead && lead(x)}${
    fold &&
    html`<button class="flex-1 basis-40 text-left" aria-expanded=${!!open[x.id]} onClick=${() => setOpen({...open, [x.id]: !open[x.id]})}><b>${txt(x, f[0]) || 'Sem preenchimento'}</b> ${open[x.id] ? '▴' : '▾'}<span class="block text-xs">${f
      .slice(1, 4)
      .map(c => txt(x, c))
      .filter(Boolean)
      .join(' · ')}</span></button>`
  }${(!fold || open[x.id]) && f.map(([k, l, type, w]) => html`<label key=${k} class=${'flex flex-col text-[11px] opacity-90 ' + (w || 'flex-1 basis-32')}>${l}<${Field} v=${x[k]} type=${type} set=${v => ch(x.id, k, v)}/></label>`)}
  ${tail && tail(x)}<button aria-label="Excluir" class="p-2 text-[#FF4D6D]" onClick=${() => set(list.filter(y => y.id !== x.id))}><${I} n="Trash2"/></button></div>`,
  )}
  <button class="chip mt-3" onClick=${() => {
    const id = uid();
    setOpen({...open, [id]: true});
    set([...list, {id, ...base}]);
  }}><${I} n="Plus" s=${15}/>${label}</button></div>`;
}
export function Anel({v, size = 88, label}) {
  const p = Math.round(Math.min(100, v || 0));
  return html`<svg width=${size} height=${size} viewBox="0 0 100 100" role="img" aria-label=${(label || 'Progresso') + ': ' + p + '%'} class="flex-none"><circle cx="50" cy="50" r="42" fill="none" stroke="#FFE0E6" strokeWidth="9"/><circle cx="50" cy="50" r="42" fill="none" stroke="#C9184A" strokeWidth="9" strokeLinecap="round" strokeDasharray=${p * 2.639 + ' 264'} transform="rotate(-90 50 50)"/><text x="50" y="59" textAnchor="middle" fill="currentColor" fontSize="27" style=${{fontFamily: 'Instrument Serif,serif'}}>${p}%</text></svg>`;
}
export function Confirma({texto, pergunta, fn}) {
  const [q, setQ] = useState(false);
  useEffect(() => {
    if (!q) return;
    const x = setTimeout(() => setQ(false), 3000);
    return () => clearTimeout(x);
  }, [q]);
  return html`<button class=${'chip ' + (q ? 'on' : '')} onClick=${() => {
    if (q) fn();
    setQ(!q);
  }}>${q ? pergunta : texto}</button>`;
}

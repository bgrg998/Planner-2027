// Peças da aba Metas: áreas da vida, anéis, barras de arrastar, linha do ano e pétalas.
import {HOJE, MES, br_} from '../base/datas.js';
import {html, useEffect, useState} from '../base/react.js';
import {I, useMob} from './basicos.js';

// [nome guardado nos dados, nome na tela, cor]
export const AREAS = [
  ['Saúde', 'Saúde', '#C9184A'],
  ['Carreira/Estudos', 'Carreira', '#FF4D6D'],
  ['Financeiro', 'Dinheiro', '#590D22'],
  ['Amor', 'Amor', '#FF8FA3'],
  ['Pessoal', 'Pessoal', '#A4133C'],
  ['Autocuidado', 'Autocuidado', '#FFB3C1'],
];
export const corDaArea = a => (AREAS.find(x => x[0] === a) || AREAS[4])[2];
export const passosFeitos = g => g.steps.filter(x => x.ok).length;
// Com passos, a porcentagem vem deles. Sem passos, vale a barra de arrastar (pct).
export const pctMeta = g => (g.steps.length ? Math.round((passosFeitos(g) / g.steps.length) * 100) : +g.pct || 0);
export const semAnimacao = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Número que sobe (ou desce) até o valor
export function Conta({v, u = ''}) {
  const [x, setX] = useState(0),
    atual = React.useRef(0);
  useEffect(() => {
    const de = atual.current,
      t0 = performance.now(),
      poe = n => {
        atual.current = n;
        setX(n);
      };
    if (semAnimacao()) return poe(v);
    let q = requestAnimationFrame(function passo(t) {
      const p = Math.min(1, Math.max(0, (t - t0) / 900));
      poe(de + (v - de) * (1 - (1 - p) ** 3));
      if (p < 1) q = requestAnimationFrame(passo);
    });
    return () => cancelAnimationFrame(q);
  }, [v]);
  return Math.round(x) + u;
}
// Começa zerado e cresce logo depois. Vale 2 quando a entrada já terminou.
function useEntrada() {
  const [a, setA] = useState(0);
  useEffect(() => {
    const i = setTimeout(() => setA(1), 60),
      j = setTimeout(() => setA(2), 1300);
    return () => {
      clearTimeout(i);
      clearTimeout(j);
    };
  }, []);
  return a;
}
// Barra de arrastar: só grava quando solta
export function Regua({v, muda, rotulo, c, aoVivo}) {
  const el = React.useRef(),
    fim = React.useRef(),
    [l, setL] = useState(null),
    entrou = useEntrada(),
    x = l ?? v;
  fim.current = () => {
    muda(+el.current.value);
    setL(null);
    aoVivo?.(null);
  };
  useEffect(() => {
    const e = el.current,
      f = () => fim.current();
    e.addEventListener('change', f);
    return () => e.removeEventListener('change', f);
  }, []);
  return html`<input ref=${el} type="range" min="0" max="100" step="5" aria-label=${rotulo} value=${x} class=${'mt-regua ' + (l == null ? 'mt-solta' : '')} style=${{'--p': (entrou ? x : 0) + '%', '--c': c}} onChange=${e => {
    setL(+e.target.value);
    aoVivo?.(+e.target.value);
  }}/>`;
}
export function BarraFixa({v, c}) {
  const entrou = useEntrada();
  return html`<span class="mt-fixa"><i style=${{width: (entrou ? v : 0) + '%', background: c}}></i></span>`;
}
export function AnelMeta({v, c}) {
  const entrou = useEntrada();
  return html`<svg width="64" height="64" viewBox="0 0 100 100" class="flex-none" role="img" aria-label=${v + '%'}><circle cx="50" cy="50" r="42" fill="none" stroke="#FFE3E9" strokeWidth="9"/><circle cx="50" cy="50" r="42" fill="none" stroke=${c} strokeWidth="9" strokeLinecap="round" strokeDasharray=${(entrou ? v : 0) * 2.639 + ' 264'} strokeOpacity=${v ? 1 : 0} transform="rotate(-90 50 50)" class="mt-anel"/>${
    v >= 100
      ? html`<path d="M34 51 L46 63 L67 39" fill="none" stroke=${c} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" class="mt-certo"/>`
      : html`<text x="50" y="58" textAnchor="middle" fontSize="24" fill="currentColor">${v}%</text>`
  }</svg>`;
}
export const Petalas = () =>
  html`<span class="mt-festa" aria-hidden="true">${Array.from({length: 18}, (_, i) => html`<i key=${i} style=${{'--a': i * 20 + 'deg', '--d': 60 + ((i * 37) % 60) + 'px', background: AREAS[i % 6][2]}}></i>`)}</span>`;

// Roda da vida em anéis. Tocar em um anel escolhe a área.
export function Aneis({vals, sel, setSel, vivo}) {
  const a = useEntrada(),
    med = Math.round(AREAS.reduce((t, [k]) => t + vals[k], 0) / AREAS.length),
    valor = k => (vivo?.k === k ? vivo.v : vals[k]),
    foco = vivo?.k || sel;
  return html`<svg viewBox="0 0 260 260" class="w-full block max-w-[300px] mx-auto">${AREAS.map(([k, n, c], i) => {
    const r = 118 - i * 13,
      p = 2 * Math.PI * r,
      troca = () => setSel(sel === k ? null : k);
    return html`<g key=${k} class="mt-volta" role="button" tabIndex="0" aria-label=${n + ', ' + valor(k) + '%'} aria-pressed=${sel === k} style=${{opacity: sel && sel !== k ? 0.28 : 1}} onClick=${troca} onKeyDown=${e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      troca();
    }}><circle cx="130" cy="130" r=${r} fill="none" stroke="#FFE9EE" strokeWidth="9.5"/><circle cx="130" cy="130" r=${r} fill="none" stroke=${c} strokeWidth="9.5" strokeLinecap="round" strokeOpacity=${valor(k) ? 1 : 0} strokeDasharray=${p} strokeDashoffset=${p * (1 - (a ? valor(k) : 0) / 100)} transform="rotate(-90 130 130)" class=${vivo ? '' : 'mt-traco'} style=${{transitionDelay: a < 2 ? i * 110 + 'ms' : '0ms'}}/></g>`;
  })}<text x="130" y="138" textAnchor="middle" fontSize="36" class="serif" fill="#C9184A">${foco ? valor(foco) + '%' : html`<${Conta} v=${med} u="%"/>`}</text><text x="130" y="154" textAnchor="middle" fontSize="11" fill="#4A2A33">${foco ? AREAS.find(x => x[0] === foco)[1] : 'média'}</text></svg>`;
}
// Linha do ano: um coração na data de cada meta. Datas muito próximas dividem o mesmo coração.
export function LinhaDoAno({metas, sel, abrir}) {
  const mob = useMob(),
    [lista, setLista] = useState(null),
    pos = k => ((+k.slice(5, 7) - 1 + (+k.slice(8) - 1) / 31) / 12) * 100,
    grupos = [];
  for (const g of metas.filter(x => x.due?.startsWith('2027')).sort((x, y) => x.due.localeCompare(y.due))) {
    const u = grupos[grupos.length - 1];
    if (u && pos(g.due) - u.p < (mob ? 8 : 3)) u.l.push(g);
    else grupos.push({p: pos(g.due), l: [g]});
  }
  const aberto = grupos.find(x => x.l.length > 1 && x.l[0].id === lista);
  return html`<div><div class="mt-ano"><div class="mt-linha"><i style=${{width: pos(HOJE) + '%'}}></i></div><span class="mt-hoje" style=${{left: pos(HOJE) + '%'}}>hoje</span>${grupos.map(({p, l}, i) => {
    const nome = l.map(g => g.title + ', ' + br_(g.due)).join(' · ');
    return html`<button key=${l[0].id} class="mt-flor" aria-label=${nome} title=${nome} aria-expanded=${l.length > 1 ? aberto?.l === l : undefined} style=${{left: p + '%', color: corDaArea(l[0].cat), animationDelay: 300 + i * 120 + 'ms'}} onClick=${() => {
      if (l.length === 1) abrir(l[0].id);
      setLista(l.length > 1 && lista !== l[0].id ? l[0].id : null);
    }}><span style=${{opacity: sel && !l.some(g => g.cat === sel) ? 0.25 : 1}}><${I} n=${l.every(g => pctMeta(g) === 100) ? 'CircleCheck' : 'Heart'} s=${22}/>${l.length > 1 && html`<b>${l.length}</b>`}</span></button>`;
  })}<div class="mt-meses">${MES.map(m => html`<span key=${m}>${mob ? m[0] : m.slice(0, 3)}</span>`)}</div></div>${
    aberto &&
    html`<div class="mt-abre flex flex-wrap gap-2 mt-3">${aberto.l.map(g => html`<button key=${g.id} class="chip" onClick=${() => abrir(g.id)}><i class="w-2 h-2 rounded-full flex-none" style=${{background: corDaArea(g.cat)}}></i>${br_(g.due).slice(0, 5)} · ${g.title || 'Sem título'}</button>`)}</div>`
  }</div>`;
}

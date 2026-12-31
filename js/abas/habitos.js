// Aba Hábitos.
import {dt, iso, now} from '../base/datas.js';
import {html, useEffect, useState} from '../base/react.js';
import {Card, Rows} from '../componentes/basicos.js';
import {Agua} from '../componentes/hidratacao.js';
import {MonthNav} from '../componentes/mes.js';
import {aguaOk, checks} from '../dados/calculos.js';

export function Grid({s, up, d, setD}) {
  const m = dt(d).getMonth(),
    days = Array.from({length: new Date(2027, m + 1, 0).getDate()}, (_, i) => iso(new Date(2027, m, i + 1)));
  const [pend, setPend] = useState({}),
    [hist, setHist] = useState([]),
    drag = React.useRef(null),
    box = React.useRef(null);
  useEffect(() => {
    box.current.scrollLeft = Math.max(0, (+d.slice(8) - 3) * 42);
  }, [m]);
  const lock = (k, id) => id === 'agua' && aguaOk(s, k);
  const val = (k, id) => lock(k, id) || (pend[k + '|' + id] ?? !!s.chk[k]?.[id]);
  const write = p =>
    up(x => {
      for (const key in p) {
        const [k, id] = key.split('|');
        x.chk[k] = {...x.chk[k], [id]: p[key]};
      }
    });
  const commit = p => {
    const prev = {};
    for (const key in p) {
      const [k, id] = key.split('|');
      if (!!s.chk[k]?.[id] !== p[key]) prev[key] = !p[key];
    }
    setPend({});
    if (Object.keys(prev).length) {
      write(p);
      setHist(h => [...h.slice(-19), prev]);
    }
  };
  const paint = to => {
    const g = drag.current,
      [a, b] = [g.from, to].sort();
    g.on = true;
    g.p = {};
    days.filter(k => k >= a && k <= b && !lock(k, g.id)).forEach(k => (g.p[k + '|' + g.id] = g.v));
    setPend(g.p);
  };
  const down = e => {
    const c = e.target.closest('[data-k]');
    if (!c || c.disabled || !e.isPrimary || e.button > 0) return;
    const {k, id} = c.dataset;
    drag.current = {id, from: k, v: !val(k, id), x: e.clientX, y: e.clientY, p: {}};
    if (e.pointerType === 'mouse') {
      e.currentTarget.setPointerCapture(e.pointerId);
      paint(k);
    }
  };
  const move = e => {
    const g = drag.current;
    if (!g) return;
    const dx = Math.abs(e.clientX - g.x);
    if (!g.on && (dx < 8 || dx < Math.abs(e.clientY - g.y))) return;
    const c = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-k]');
    if (c) paint(c.dataset.k);
  };
  const end = () => {
    const g = drag.current;
    if (!g) return;
    if (!g.on) paint(g.from);
    drag.current = null;
    commit(g.p);
  };
  const cancel = () => {
    drag.current = null;
    setPend({});
  };
  const undo = () => {
    write(hist[hist.length - 1]);
    setHist(hist.slice(0, -1));
  };
  const rows = [...checks(s), {id: 'agua', n: 'Água (meta do dia)'}];
  return html`<${Card} t="Mês completo" c="lg:col-span-2"><${MonthNav} d=${d} setD=${setD}/>
  <div class="flex flex-wrap gap-2 mb-2"><button class="chip" aria-label="Dias anteriores" onClick=${() => box.current.scrollBy({left: -210})}>‹ Dias</button><button class="chip" aria-label="Próximos dias" onClick=${() => box.current.scrollBy({left: 210})}>Dias ›</button><button class="chip ml-auto text-xs" disabled=${!hist.length} style=${{opacity: hist.length ? 1 : 0.4}} onClick=${undo}>Desfazer último clique</button></div>
  <div ref=${box} class="overflow-x-auto"><table class="text-sm" onPointerDown=${down} onPointerMove=${move} onPointerUp=${end} onPointerCancel=${cancel}><thead><tr><th class="sticky left-0 bg-white text-left min-w-[118px]">Hábito</th>${days.map(k => html`<th key=${k} class=${k === now ? 'text-[#C9184A] underline' : k === d ? 'text-[#FF4D6D]' : ''}>${+k.slice(8)}</th>`)}</tr></thead>
  <tbody>${rows.map(c => {
    const n = days.filter(k => val(k, c.id)).length,
      pc = Math.round((n / days.length) * 100);
    return html`<tr key=${c.id}><td class="sticky left-0 bg-white pr-2 max-w-[140px]">${c.n || 'Sem nome'}${s.am.includes(c) ? ' (manhã)' : s.pm.includes(c) ? ' (noite)' : ''}<div class="text-xs font-bold text-[#C9184A]">${n}/${days.length} (${pc}%)</div><div class="h-1 bg-[#FFB3C1]/40"><div class="h-1 bg-[#FF4D6D]" style=${{width: pc + '%'}}></div></div></td>${days.map(
      k => {
        const on = val(k, c.id);
        return html`<td key=${k} class=${'p-[1px] ' + (k === now || k === d ? 'bg-[#FFB3C1]/50' : '')}><button class="q" data-k=${k} data-id=${c.id} disabled=${lock(k, c.id)} aria-pressed=${on} aria-label=${(c.n || 'Hábito') + ', dia ' + +k.slice(8)} onClick=${e => {
          if (e.detail === 0) commit({[k + '|' + c.id]: !on});
        }}>${on ? '✓' : ''}</button></td>`;
      },
    )}</tr>`;
  })}</tbody></table></div>
  <p class="text-xs mt-2">Toque para marcar ou arraste para o lado para pintar vários dias.</p><//>`;
}
export function Habits({s, up, d, setD}) {
  const tick = (k, id) =>
    html`<input type="checkbox" aria-label="Feito" checked=${!!s.chk[k]?.[id]} onChange=${() =>
      up(x => {
        x.chk[k] = {...x.chk[k], [id]: !x.chk[k]?.[id]};
      })}/>`;
  const sec = (t, key, f) =>
    html`<${Card} t=${t}><${Rows} list=${s[key]} set=${v =>
      up(x => {
        x[key] = v;
      })} f=${f} lead=${x => tick(d, x.id)}/><//>`;
  const skin = [
    ['n', 'Passo'],
    ['p', 'Produto'],
  ];
  return html`<div class="grid lg:grid-cols-2 gap-4">${sec('Skincare da manhã', 'am', skin)}${sec('Skincare da noite', 'pm', skin)}${sec(
    'Medicações e suplementos',
    'meds',
    [
      ['n', 'Nome'],
      ['dose', 'Dosagem', 'text', 'w-24'],
      ['hora', 'Horário', 'time', 'w-28'],
    ],
  )}${sec('Hábitos gerais', 'habits', [['n', 'Hábito']])}
  <${Agua} s=${s} up=${up} d=${d}/>
  <${Grid} s=${s} up=${up} d=${d} setD=${setD}/></div>`;
}

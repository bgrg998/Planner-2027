// Aba Treino.
import {SEM, add, dt, segunda} from '../base/datas.js';
import {html, useEffect, useState} from '../base/react.js';
import {Card, I, Rows} from '../componentes/basicos.js';
import {fichaDe} from '../dados/calculos.js';

export function Timer({sec}) {
  const [end, setEnd] = useState(0),
    [, tick] = useState(0);
  useEffect(() => {
    if (!end) return;
    const i = setInterval(() => tick(x => x + 1), 250);
    return () => clearInterval(i);
  }, [end]);
  const left = end ? Math.max(0, Math.ceil((end - Date.now()) / 1000)) : 0;
  return html`<button class=${'chip ' + (left ? 'on' : '')} onClick=${() => setEnd(left ? 0 : Date.now() + (+sec || 60) * 1000)}><${I} n="Timer"/>${left ? left + 's (parar)' : end ? 'Descanso acabou!' : 'Descansar'}</button>`;
}
export function Gym({s, up, d}) {
  const wd = dt(d).getDay(),
    [pick, setPick] = useState(null),
    w = pick || fichaDe(s, d),
    seg = segunda(d);
  useEffect(() => setPick(null), [d]);
  const last = id =>
    Object.keys(s.done)
      .filter(k => k < d && s.done[k][id])
      .sort()
      .map(k => s.done[k][id].kg)
      .pop();
  return html`<div class="space-y-4"><${Card} t="Semana de treino"><div class="grid grid-cols-4 sm:grid-cols-7 gap-2 text-center">${[
    0, 1, 2, 3, 4, 5, 6,
  ].map(i => {
    const k = add(seg, i),
      f = fichaDe(s, k);
    return html`<div key=${k} class=${'rounded-xl border border-[var(--bd)] py-2 text-sm ' + (k === d ? 'on' : '')}>${SEM[dt(k).getDay()]} ${k.slice(8)}<br/><b>${f}</b></div>`;
  })}</div><button class="chip mt-3" onClick=${() => {
    setPick(null);
    up(x => {
      x.inv = {...x.inv, [seg]: !x.inv?.[seg]};
    });
  }}>Alternar / Inverter semana</button><//>
  <div class="flex gap-2 flex-wrap">${['A', 'B'].map(k => html`<button key=${k} class=${'chip ' + (w === k ? 'on' : '')} onClick=${() => setPick(k)}>Treino ${k}</button>`)}</div>
  <${Card} t=${w === 'Descanso' ? 'Descanso e recuperação' : 'Ficha ' + w}>${
    w === 'Descanso'
      ? html`<p>Hidrate-se, alongue e durma bem.</p>`
      : html`<${Rows} key=${w + d} list=${s.plans[w]} label="Adicionar exercício" set=${v =>
          up(x => {
            x.plans[w] = v;
          })} f=${[
          ['n', 'Exercício'],
          ['s', 'Séries', 'number', 'w-16'],
          ['r', 'Reps', 'text', 'w-16'],
          ['kg', 'Carga (kg)', 'number', 'w-20'],
          ['t', 'Descanso (s)', 'number', 'w-20'],
        ]}
   lead=${e =>
     html`<input type="checkbox" aria-label="Concluído" checked=${!!s.done[d]?.[e.id]} onChange=${() =>
       up(x => {
         const o = {...x.done[d]};
         o[e.id] ? delete o[e.id] : (o[e.id] = {kg: e.kg});
         x.done[d] = o;
       })}/>`}
   tail=${e => html`<${Timer} sec=${e.t}/>${last(e.id) != null && html`<small>Última carga: ${last(e.id)} kg</small>`}`}/>`
  }<//></div>`;
}

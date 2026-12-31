// Grade de um mês do planner.
import {MES, SEM, dt, iso} from '../base/datas.js';
import {html} from '../base/react.js';

export function Month({m, cell, mini}) {
  const first = new Date(2027, m, 1).getDay(),
    n = new Date(2027, m + 1, 0).getDate();
  return html`<div class="grid grid-cols-7 gap-1 text-center">${SEM.map(x => html`<b key=${x} class="text-[11px]">${mini ? x[0] : x}</b>`)}${Array.from({length: first}, (_, i) => html`<i key=${'v' + i}></i>`)}${Array.from({length: n}, (_, i) => cell(iso(new Date(2027, m, i + 1)), i + 1))}</div>`;
}
export const MonthNav = ({d, setD}) => {
  const m = dt(d).getMonth(),
    go = x => setD(iso(new Date(2027, (m + x + 12) % 12, 1)));
  return html`<div class="flex items-center gap-3 mb-3"><button class="chip" onClick=${() => go(-1)}>Anterior</button><h3 class="text-xl flex-1 text-center">${MES[m]} 2027</h3><button class="chip" onClick=${() => go(1)}>Próximo</button></div>`;
};

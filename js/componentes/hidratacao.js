// Cartão de água.
import {html} from '../base/react.js';
import {Bar, Card, In} from './basicos.js';
import {ml} from '../dados/calculos.js';

export function Agua({s, up, d}) {
  const horas = s.hidr.horas
      .split(',')
      .map(x => x.trim())
      .filter(Boolean),
    q = Math.ceil((+s.hidr.meta || 0) / (horas.length || 1)),
    b = s.blk[d] || {};
  return html`<${Card} t="Hidratação fracionada"><${Bar} l="Água (ml)" v=${ml(s, d)} m=${+s.hidr.meta}/><div class="grid grid-cols-3 sm:grid-cols-5 gap-2">${horas.map(
    hr =>
      html`<button key=${hr} aria-pressed=${!!b[hr]} class=${'rounded-xl border border-[var(--bd)] py-2 text-sm ' + (b[hr] ? 'on' : '')} onClick=${() =>
        up(x => {
          const o = {...x.blk[d]};
          o[hr] ? delete o[hr] : (o[hr] = q);
          x.blk[d] = o;
        })}><b>${hr}</b><br/>${b[hr] || q} ml</button>`,
  )}</div>
  <p class="text-sm mt-3 rounded-xl bg-[#FFF5F7] p-2">Intervalo das refeições: não beba junto com a comida. Siga o intervalo antes e depois indicado pela sua equipe.</p>
  <details class="mt-2 text-sm"><summary>Ajustar meta e horários</summary><label class="flex flex-col mt-2">Meta diária (ml)<${In} type="number" v=${s.hidr.meta} set=${v =>
    up(x => {
      x.hidr.meta = v;
    })}/></label><label class="flex flex-col mt-2">Horários, separados por vírgula<${In} v=${s.hidr.horas} set=${v =>
    up(x => {
      x.hidr.horas = v;
    })}/></label></details><//>`;
}

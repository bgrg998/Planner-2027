// Aba Exames.
import {byDate} from '../base/datas.js';
import {html, useState} from '../base/react.js';
import {Card, Field, Rows} from '../componentes/basicos.js';
import {Chart, points} from '../componentes/graficos.js';

export function Exams({s, up}) {
  const [sub, setSub] = useState('Bioimpedância'),
    [on, setOn] = useState(['peso', 'musc', 'gord']),
    [mk, setMk] = useState('ferr');
  const B = [
    ['peso', 'Peso (kg)'],
    ['musc', 'Massa muscular (kg)'],
    ['gord', 'Gordura (%)'],
  ];
  const marks = [
    ['fer', 'Ferro'],
    ['ferr', 'Ferritina'],
    ['vitd', 'Vitamina D'],
    ['b12', 'Vitamina B12'],
    ['col', 'Colesterol total'],
    ['ldl', 'LDL'],
    ['hdl', 'HDL'],
    ['li', 'Lítio'],
    ...s.markers.map(x => [x.id, x.n || 'Novo marcador']),
  ];
  const cur = marks.some(x => x[0] === mk) ? mk : 'ferr',
    name = marks.find(x => x[0] === cur)[1],
    hist = byDate(s.blood).filter(x => x[cur] !== '' && x[cur] != null);
  const num = (k, l) => [k, l, 'number', 'w-24'];
  return html`<div class="space-y-4"><div class="flex gap-2">${['Bioimpedância', 'Exames de sangue'].map(x => html`<button key=${x} class=${'chip ' + (sub === x ? 'on' : '')} onClick=${() => setSub(x)}>${x}</button>`)}</div>
 ${
   sub === 'Bioimpedância'
     ? html`<${Card} t="Evolução"><div class="flex flex-wrap gap-2 mb-3">${B.map(([k, l]) => html`<button key=${k} class=${'chip ' + (on.includes(k) ? 'on' : '')} onClick=${() => setOn(on.includes(k) ? on.filter(y => y !== k) : [...on, k])}>${l}</button>`)}</div><${Chart} data=${points(s.bio, on)} series=${B.filter(x => on.includes(x[0]))}/><//><${Card} t="Histórico"><${Rows} list=${s.bio} set=${v =>
         up(x => {
           x.bio = v;
         })} label="Novo registro" f=${[['date', 'Data', 'date'], num('peso', 'Peso (kg)'), num('gord', 'Gordura (%)'), num('musc', 'Músculo (kg)'), num('visc', 'G. visceral'), num('tmb', 'TMB (kcal)'), num('agua', 'Água (%)')]}/><//>`
     : html`<${Card} t="Evolução por marcador"><div class="mb-3"><${Field} v=${cur} type=${marks} set=${v => setMk(v || 'ferr')}/></div><${Chart} data=${points(hist, [cur])} series=${[[cur, name]]}/><table class="w-full text-sm mt-3"><tbody>${hist.map(
         (x, i) => {
           const dif = i ? +x[cur] - +hist[i - 1][cur] : null;
           return html`<tr key=${x.id} class="border-b border-[var(--bd)]"><td class="py-1">${x.date.split('-').reverse().join('/')}</td><td>${x[cur]}</td><td>${dif === null ? 'Primeiro exame' : dif > 0 ? '▲ subiu ' + +dif.toFixed(2) : dif < 0 ? '▼ caiu ' + +(-dif).toFixed(2) : 'Sem mudança'}</td></tr>`;
         },
       )}</tbody></table>${!hist.length && html`<p>Sem valores para este marcador. Preencha em um exame abaixo.</p>`}<//>
 <${Card} t="Exames (todos os marcadores são opcionais)"><${Rows} list=${s.blood} set=${v =>
   up(x => {
     x.blood = v;
   })} label="Novo exame" f=${[['date', 'Coleta', 'date'], ...marks.map(([k, l]) => num(k, l)), ['liobs', 'Lítio: janela terapêutica e observações', 'area', 'basis-full']]}/><//>
 <${Card} t="Outros marcadores"><${Rows} list=${s.markers} set=${v =>
   up(x => {
     x.markers = v;
   })} label="Adicionar outro marcador" f=${[['n', 'Nome (ex.: TSH, Glicemia)']]}/><//>`
 }</div>`;
}

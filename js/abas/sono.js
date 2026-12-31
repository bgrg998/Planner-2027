// Aba Sono.
import {add} from '../base/datas.js';
import {html, useState} from '../base/react.js';
import {Card, In, isM} from '../componentes/basicos.js';
import {horas, media} from '../dados/calculos.js';

export function SonoForm({s, up, d}) {
  const r = s.sono[d] || {},
    set = (k, v) =>
      up(x => {
        x.sono[d] = {...x.sono[d], [k]: v, ex: false};
      });
  return html`<div class="space-y-2"><p class="text-xs">Noite que terminou em ${d.split('-').reverse().join('/')}</p><div class="flex flex-wrap gap-2 items-end">${[
    ['deitou', 'Deitei'],
    ['acordou', 'Acordei'],
  ].map(
    ([k, l]) =>
      html`<label key=${k} class="flex flex-col text-xs">${l}<${In} type="time" v=${r[k]} set=${v => set(k, v)}/></label>`,
  )}<p class="serif text-3xl text-[#C9184A]">${horas(r) != null ? horas(r) + ' h' : '-- h'}</p></div>
 <div class="flex gap-1 items-center flex-wrap"><span class="text-xs">Qualidade</span>${[1, 2, 3, 4, 5].map(n => html`<button key=${n} class=${'chip ' + (r.q === n ? 'on' : '')} aria-pressed=${r.q === n} onClick=${() => set('q', n)}>${n}</button>`)}</div>
 <div class="flex gap-1 flex-wrap">${['acordei à noite', 'sonhos intensos', 'descansada', 'lítio/medicação'].map(g => {
   const on = r.tags?.includes(g);
   return html`<button key=${g} class=${'chip text-xs ' + (on ? 'on' : '')} aria-pressed=${!!on} onClick=${() => set('tags', on ? r.tags.filter(y => y !== g) : [...(r.tags || []), g])}>${g}</button>`;
 })}</div></div>`;
}
export function SonoCard({s, up, d, go}) {
  return html`<${Card} t="Sono"><${SonoForm} s=${s} up=${up} d=${d}/><p class="text-sm mt-2">Média de 7 dias: ${media(s, d, 7)}</p><button class="chip mt-2" onClick=${() => go('Sono')}>Ver evolução</button><//>`;
}
export function Sono({s, up, d, setD}) {
  const [n, setN] = useState(7),
    R_ = Recharts,
    data = Array.from({length: n}, (_, i) => {
      const k = add(d, i - n + 1);
      return {dia: k.slice(8) + '/' + k.slice(5, 7), horas: horas(s.sono[k])};
    });
  return html`<div class="space-y-4"><h2 class="text-4xl">Meu <i class="text-[#C9184A]">sono</i></h2><div class="grid lg:grid-cols-2 gap-4 items-start"><${Card} t="Registro"><${SonoForm} s=${s} up=${up} d=${d}/>${
    Object.values(s.sono).some(x => x.ex) &&
    html`<button class="chip mt-3" onClick=${() =>
      up(x => {
        for (const k in x.sono) if (x.sono[k].ex) delete x.sono[k];
      })}>Apagar noites de exemplo</button>`
  }<//>
 <${Card} t="Evolução"><div class="flex gap-2 mb-2">${[7, 30].map(v => html`<button key=${v} class=${'chip ' + (n === v ? 'on' : '')} onClick=${() => setN(v)}>${v} dias</button>`)}</div><${R_.ResponsiveContainer} width="100%" height=${240}><${R_.ComposedChart} data=${data}><${R_.XAxis} dataKey="dia" tick=${{fontSize: 11}}/><${R_.YAxis} width=${28} domain=${[0, 12]}/><${R_.ReferenceArea} y1=${+s.metaSono.min} y2=${+s.metaSono.max} fill="#FFB3C1" fillOpacity=${0.4}/><${R_.Tooltip} trigger=${isM() ? 'click' : 'hover'}/><${R_.Line} dataKey="horas" name="Horas" stroke="#C9184A" strokeWidth=${3} connectNulls=${false} dot=${true}/><//><//>
 <p class="text-sm">Média semanal: ${media(s, d, 7)}. Faixa rosa: sua meta.</p><div class="flex gap-2 mt-2">${[
   ['min', 'Meta mínima (h)'],
   ['max', 'Meta máxima (h)'],
 ].map(
   ([k, l]) =>
     html`<label key=${k} class="flex flex-col text-xs">${l}<${In} type="number" v=${s.metaSono[k]} set=${v =>
       up(x => {
         x.metaSono[k] = v;
       })}/></label>`,
 )}</div><//></div></div>`;
}

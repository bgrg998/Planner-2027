// Aba Sono.
import {add} from '../base/datas.js';
import {html, useState} from '../base/react.js';
import {Card, In, isM} from '../componentes/basicos.js';
import {MedidorSono} from '../componentes/medidor-sono.js';
import {horas, media} from '../dados/calculos.js';

const MARCAS = ['acordei à noite', 'sonhos intensos', 'descansada', 'Clonazepam'];
export function SonoForm({s, up, d}) {
  const r = s.sono[d] || {},
    tags = r.tags || [],
    grava = o =>
      up(x => {
        x.sono[d] = {...x.sono[d], ...o, ex: false};
      }),
    metaMin = (+s.metaSono.min || 7) * 60,
    metaMax = Math.max(metaMin, (+s.metaSono.max || 8) * 60);
  return html`<div class="space-y-3"><p class="text-xs">Noite que terminou em ${d.split('-').reverse().join('/')}</p>
 <${MedidorSono} key=${d} deitou=${r.deitou} acordou=${r.acordou} metaMin=${metaMin} metaMax=${metaMax} grava=${grava}/>
 <div class="grid grid-cols-2 gap-3">${[
   ['deitou', 'Deitei'],
   ['acordou', 'Acordei'],
 ].map(
   ([k, l]) =>
     html`<label key=${k} class="flex flex-col text-sm gap-1">${l}<${In} type="time" v=${r[k]} set=${v => grava({[k]: v})}/></label>`,
 )}</div>
 <div class="flex gap-1 items-center flex-wrap"><span class="text-sm mr-1">Qualidade</span>${[1, 2, 3, 4, 5].map(n => html`<button key=${n} class=${'chip ' + (r.q === n ? 'on' : '')} aria-pressed=${r.q === n} onClick=${() => grava({q: n})}>${n}</button>`)}</div>
 <div class="flex gap-1 flex-wrap">${MARCAS.map(g => {
   const on = tags.includes(g);
   return html`<button key=${g} class=${'chip text-xs ' + (on ? 'on' : '')} aria-pressed=${on} onClick=${() => grava({tags: on ? tags.filter(y => y !== g) : [...tags, g]})}>${g}</button>`;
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
 <p class="text-sm">Média semanal: ${media(s, d, 7)}. Faixa rosa: sua meta.</p><div class="grid grid-cols-2 gap-2 mt-2">${[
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

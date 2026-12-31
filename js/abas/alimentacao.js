// Aba Alimentação.
import {SEM, add, dt, segunda} from '../base/datas.js';
import {sum} from '../base/formatos.js';
import {h, html, useState} from '../base/react.js';
import {Bar, Card, Confirma, In, Rows} from '../componentes/basicos.js';

export const MAC = [
  ['kcal', 'Calorias', ' kcal'],
  ['p', 'Proteínas', ' g'],
  ['c', 'Carboidratos', ' g'],
  ['f', 'Gorduras', ' g'],
];
export function Food({s, up, d}) {
  const food = s.food[d] || [];
  return html`<div class="space-y-4"><div class="grid md:grid-cols-2 gap-4"><${Card} t="Consumido hoje">${MAC.map(([k, l, u]) => html`<${Bar} key=${k} l=${l} v=${sum(food, k)} m=${+s.meta[k]} u=${u}/>`)}<//><${Card} t="Metas diárias"><div class="grid grid-cols-2 gap-2">${MAC.map(
    ([k, l, u]) =>
      html`<label key=${k} class="text-sm flex flex-col">${l} (${u.trim()})<${In} type="number" v=${s.meta[k]} set=${v =>
        up(x => {
          x.meta[k] = v;
        })}/></label>`,
  )}</div><//></div>
 ${['Café da manhã', 'Almoço', 'Lanche', 'Jantar', 'Ceia'].map(meal => {
   const l = food.filter(x => x.meal === meal);
   return html`<${Card} key=${meal} t=${meal + ': ' + Math.round(sum(l, 'kcal')) + ' kcal'}><div class="flex flex-wrap gap-3 items-center"><label class="flex gap-2 items-center text-sm"><input type="checkbox" checked=${!!s.ref[d]?.[meal]?.pf} onChange=${e =>
     up(x => {
       x.ref[d] = {...x.ref[d], [meal]: {...x.ref[d]?.[meal], pf: e.target.checked}};
     })}/>Proteína primeiro</label><input class="in flex-1" aria-label="Tolerância ou desconforto" placeholder="Tolerância / desconforto (opcional)" value=${s.ref[d]?.[meal]?.tol || ''} onChange=${e =>
     up(x => {
       x.ref[d] = {...x.ref[d], [meal]: {...x.ref[d]?.[meal], tol: e.target.value}};
     })}/></div><${Rows} list=${l} base=${{meal}} label="Adicionar alimento" set=${v =>
     up(x => {
       x.food[d] = [...(x.food[d] || []).filter(y => y.meal !== meal), ...v];
     })} f=${[
     ['n', 'Nome'],
     ['g', 'g ou ml', 'number', 'w-20'],
     ['kcal', 'kcal', 'number', 'w-20'],
     ['p', 'Prot. (g)', 'number', 'w-20'],
     ['c', 'Carbo (g)', 'number', 'w-20'],
     ['f', 'Gord. (g)', 'number', 'w-20'],
   ]}/><//>`;
 })}</div>`;
}
export function Semana({s, up, d, setD}) {
  const seg = segunda(d),
    dias = [0, 1, 2, 3, 4, 5, 6].map(i => add(seg, i));
  return html`<div class="space-y-3"><h2 class="text-4xl">Minhas <i class="text-[#C9184A]">refeições</i></h2><div class="flex flex-wrap gap-2"><button class="chip" aria-label="Semana anterior" onClick=${() => setD(add(d, -7))}>‹</button><button class="chip" aria-label="Próxima semana" onClick=${() => setD(add(d, 7))}>›</button><${Confirma} texto="Limpar semana" pergunta="Toque de novo para limpar" fn=${() =>
    up(x => {
      dias.forEach(k => delete x.plano[k]);
    })}/></div>
 <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">${dias.map(
   k =>
     html`<${Card} key=${k} t=${SEM[dt(k).getDay()] + ' ' + k.slice(8) + '/' + k.slice(5, 7)}>${[
       'Café da manhã',
       'Almoço',
       'Lanche',
       'Jantar',
       'Ceia',
     ].map(
       m =>
         html`<label key=${m} class="flex flex-col text-xs mb-2">${m}<input class="in" placeholder="+ prato" value=${s.plano[k]?.[m] || ''} onChange=${e =>
           up(x => {
             x.plano[k] = {...x.plano[k], [m]: e.target.value};
           })}/></label>`,
     )}<//>`,
 )}</div></div>`;
}
export function Refeicoes(p) {
  const [v, setV] = useState('Registro do dia');
  return html`<div><div class="flex gap-2 mb-4">${['Registro do dia', 'Semana'].map(x => html`<button key=${x} class=${'chip ' + (v === x ? 'on' : '')} onClick=${() => setV(x)}>${x}</button>`)}</div>${h(v === 'Semana' ? Semana : Food, p)}</div>`;
}

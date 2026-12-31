// Aba Metas.
import {HOJE, prazo} from '../base/datas.js';
import {uid} from '../base/formatos.js';
import {html} from '../base/react.js';
import {Anel, Card, I, In, Rows} from '../componentes/basicos.js';

export function Goals({s, up}) {
  const cats = ['Saúde', 'Carreira/Estudos', 'Financeiro', 'Pessoal', 'Autocuidado'];
  const ed = (id, k, v) =>
    up(x => {
      x.goals.find(g => g.id === id)[k] = v;
    });
  return html`<div class="space-y-4"><div class="flex flex-wrap gap-2">${cats.map(
    c =>
      html`<button key=${c} class="chip" onClick=${() =>
        up(x => {
          x.goals.push({id: uid(), cat: c, title: 'Nova meta', due: '2027-12-31', steps: []});
        })}><${I} n="Plus" s=${14}/>${c}</button>`,
  )}</div>
 <div class="grid lg:grid-cols-2 gap-4 items-start">${s.goals.map(
   g =>
     html`<${Card} key=${g.id}><div class="flex flex-wrap gap-2 mb-3"><input class="in flex-1 basis-full font-bold" aria-label="Título" value=${g.title} onChange=${e => ed(g.id, 'title', e.target.value)}/><select class="in" value=${g.cat} onChange=${e => ed(g.id, 'cat', e.target.value)}>${cats.map(c => html`<option key=${c}>${c}</option>`)}</select><${In} type="date" v=${g.due} set=${v => ed(g.id, 'due', v)}/><button class="chip ml-auto" onClick=${() =>
       up(x => {
         x.goals = x.goals.filter(y => y.id !== g.id);
       })}>Excluir meta</button></div><div class="flex gap-3 items-center mb-2"><${Anel} v=${g.steps.length ? (g.steps.filter(x => x.ok).length / g.steps.length) * 100 : 0}/><p class="serif text-xl">${g.due ? prazo(HOJE, g.due) : 'Sem prazo'}</p></div><${Rows} list=${g.steps} label="Adicionar passo" set=${v => ed(g.id, 'steps', v)} f=${[['n', 'Micro-passo']]} lead=${t =>
       html`<input type="checkbox" checked=${!!t.ok} onChange=${() =>
         ed(
           g.id,
           'steps',
           g.steps.map(y => (y.id === t.id ? {...y, ok: !y.ok} : y)),
         )}/>`}/><//>`,
 )}</div></div>`;
}

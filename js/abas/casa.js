// Aba Casa.
import {html} from '../base/react.js';
import {Card, Rows} from '../componentes/basicos.js';

export function Casa({s, up}) {
  const set = v =>
    up(x => {
      x.casa = v;
    });
  return html`<div class="grid lg:grid-cols-3 gap-4 items-start">${[
    ['Diário rápido', 'Resetar dia'],
    ['Semanal', 'Resetar semana'],
    ['Mensal / Pesado', 'Resetar mês'],
  ].map(([f, r]) => {
    const l = s.casa.filter(x => x.freq === f),
      others = s.casa.filter(x => x.freq !== f);
    return html`<${Card} key=${f} t=${f + ' (' + l.filter(x => x.ok).length + '/' + l.length + ')'}><button class="chip" onClick=${() => set(s.casa.map(x => (x.freq === f ? {...x, ok: false} : x)))}>${r}</button><${Rows} list=${l} set=${v => set([...others, ...v])} base=${{freq: f, quem: 'Eu'}} label="Adicionar tarefa" lead=${i => html`<input type="checkbox" aria-label="Feita" checked=${!!i.ok} onChange=${() => set(s.casa.map(y => (y.id === i.id ? {...y, ok: !y.ok} : y)))}/>`} f=${[
      ['n', 'Tarefa'],
      ['quem', 'Responsável', ['Eu', 'Namorado', 'Juntos'], 'w-28'],
    ]}/><//>`;
  })}</div>`;
}

// Aba Viagem.
import {HOJE, prazo} from '../base/datas.js';
import {uid} from '../base/formatos.js';
import {html, useState} from '../base/react.js';
import {Bar, Card, Confirma, In, Rows} from '../componentes/basicos.js';

export function Viagem({s, up}) {
  const [sel, setSel] = useState(null),
    v = s.viagens.find(x => x.id === sel) || s.viagens[0];
  const set = (k, val) =>
    up(x => {
      x.viagens.find(y => y.id === v.id)[k] = val;
    });
  return html`<div class="space-y-4"><h2 class="text-4xl">Minhas <i class="text-[#C9184A]">viagens</i></h2><div class="flex flex-wrap gap-2">${s.viagens.map(x => html`<button key=${x.id} class=${'chip ' + (v?.id === x.id ? 'on' : '')} onClick=${() => setSel(x.id)}>${x.dest || 'Sem destino'}</button>`)}<button class="btn" onClick=${() => {
    const id = uid();
    up(x => {
      x.viagens.push({id, dest: 'Nova viagem', ini: '', fim: '', orc: '', guardado: '', mala: [], roteiro: []});
    });
    setSel(id);
  }}>+ viagem</button></div>
 ${
   v &&
   html`<div key=${v.id} class="grid lg:grid-cols-2 gap-4 items-start"><${Card} t="Planejamento" c="lg:col-span-2">${v.ini && html`<p class="serif text-4xl text-[#C9184A]">${prazo(HOJE, v.ini)}</p>`}<div class="grid grid-cols-2 sm:grid-cols-5 gap-2 my-2">${[
     ['dest', 'Destino', 'text'],
     ['ini', 'Ida', 'date'],
     ['fim', 'Volta', 'date'],
     ['orc', 'Orçamento (R$)', 'number'],
     ['guardado', 'Guardado (R$)', 'number'],
   ].map(
     ([k, l, type]) =>
       html`<label key=${k} class="flex flex-col text-xs">${l}<${In} type=${type} v=${v[k]} set=${val => set(k, val)}/></label>`,
   )}</div><${Bar} l="Guardado para a viagem (R$)" v=${+v.guardado || 0} m=${+v.orc || 0}/><${Confirma} texto="Excluir viagem" pergunta="Toque de novo para excluir" fn=${() =>
     up(x => {
       x.viagens = x.viagens.filter(y => y.id !== v.id);
     })}/><//>
 <${Card} t="Mala e pendências"><${Rows} list=${v.mala} set=${l => set('mala', l)} f=${[['n', 'Item']]} lead=${i =>
   html`<input type="checkbox" aria-label="Pronto" checked=${!!i.ok} onChange=${() =>
     set(
       'mala',
       v.mala.map(y => (y.id === i.id ? {...y, ok: !y.ok} : y)),
     )}/>`}/><//>
 <${Card} t="Roteiro"><${Rows} list=${v.roteiro} set=${l => set('roteiro', l)} f=${[
   ['n', 'Passeio ou reserva'],
   ['date', 'Dia', 'date'],
   ['time', 'Hora', 'time', 'w-28'],
 ]}/><//></div>`
 }</div>`;
}

// Aba Ciclo.
import {br, dt, iso, now, tempo} from '../base/datas.js';
import {gcal} from '../base/exportar-agenda.js';
import {html} from '../base/react.js';
import {Card, In, Rows} from '../componentes/basicos.js';
import {Month, MonthNav} from '../componentes/mes.js';
import {phase} from '../dados/calculos.js';

export const COR = {
  Menstrual: 'bg-[#C9184A] text-white',
  Ovulação: 'bg-[#590D22] text-white ring-2 ring-[#FF4D6D]',
  Fértil: 'bg-[#FFB3C1] text-[#590D22]',
};
export function Diu({s, up}) {
  const u = s.diu || {},
    set = (k, v) =>
      up(x => {
        x.diu = {...x.diu, [k]: v};
      });
  let fim = '';
  if (u.date && +u.anos > 0) {
    const x = dt(u.date);
    x.setMonth(x.getMonth() + Math.round(u.anos * 12));
    if (!isNaN(x)) fim = iso(x);
  }
  const futuro = u.date > now,
    venceu = fim && fim <= now,
    pct = fim ? Math.max(0, Math.min(100, ((dt(now) - dt(u.date)) / (dt(fim) - dt(u.date))) * 100)) : 0;
  const rev = u.prox && u.prox >= now && (!fim || u.prox < fim),
    alvo = rev ? u.prox : fim;
  const campo = (k, l, type, p = {}) =>
    html`<label class="text-xs flex flex-col">${l}<${In} type=${type} v=${u[k]} set=${v => set(k, v)} ...${p}/></label>`;
  return html`<${Card} t="Meu DIU" c="lg:col-span-2"><div class="grid sm:grid-cols-3 gap-2">${campo('tipo', 'Tipo do DIU', 'text', {list: 'tipos-diu', placeholder: 'Escolha ou digite'})}${campo('date', 'Data de implantação', 'date')}${campo('anos', 'Validade (anos)', 'number', {min: 1})}${campo('us', 'Último ultrassom / revisão', 'date')}${campo('prox', 'Próxima revisão (opcional)', 'date')}</div><datalist id="tipos-diu">${['Cobre', 'Cobre com prata', 'Hormonal (Mirena)', 'Kyleena'].map(x => html`<option key=${x} value=${x}/>`)}</datalist>
 <textarea class="in w-full my-3" rows="2" placeholder="Observações médicas" value=${u.nota || ''} onChange=${e => set('nota', e.target.value)}></textarea>
 ${fim ? html`<p class="mb-2">${venceu ? 'Vencido desde ' : 'Troca prevista para '}<b>${br(fim)}</b></p><div class="h-3 rounded-full bg-[#FFB3C1]/40" role="progressbar" aria-label="Tempo de uso do DIU" aria-valuenow=${Math.round(pct)}><div class="h-3 rounded-full bg-[#C9184A]" style=${{width: pct + '%'}}></div></div><p class="text-sm mt-2">${futuro ? 'A data de implantação está no futuro.' : venceu ? 'Fale com sua ginecologista sobre a troca.' : 'Em uso há ' + tempo(u.date, now) + ' (' + Math.round(pct) + '%). Faltam ' + tempo(now, fim) + '.'}</p>` : html`<p class="text-sm">Preencha a data de implantação e a validade para ver o prazo.</p>`}
 ${alvo && html`<a class="btn mt-3" target="_blank" rel="noopener" href=${gcal({date: alvo, time: '09:00', title: (rev ? 'Revisão do DIU' : 'Troca do DIU') + (u.tipo ? ' (' + u.tipo + ')' : ''), desc: u.nota})}>Agendar revisão/troca no Google Agenda</a>`}<p class="text-xs mt-3">Confirme a validade do seu modelo com sua ginecologista. Com DIU hormonal, as previsões do calendário abaixo podem não corresponder ao seu ciclo.</p><//>`;
}
export function Cycle({s, up, d, setD}) {
  const L = s.log[d] || {},
    set = (k, v) =>
      up(x => {
        x.log[d] = {...x.log[d], [k]: v};
      });
  const opt = (k, list) =>
    html`<div class="flex flex-wrap gap-2 mb-3">${list.map(v => html`<button key=${v} class=${'chip ' + (L[k] === v ? 'on' : '')} onClick=${() => set(k, L[k] === v ? '' : v)}>${v}</button>`)}</div>`;
  return html`<div class="grid lg:grid-cols-2 gap-4 items-start"><${Diu} s=${s} up=${up}/><${Card}><${MonthNav} d=${d} setD=${setD}/><${Month} m=${dt(d).getMonth()} cell=${(k, n) => html`<button key=${k} onClick=${() => setD(k)} class=${'rounded-full aspect-square ' + (s.log[k]?.fluxo ? COR.Menstrual : COR[phase(s, k).nome] || '') + (k === d ? ' outline outline-2 outline-[#FF4D6D]' : '')}>${n}${s.log[k] ? '•' : ''}</button>`}/>
   <div class="flex gap-2 flex-wrap mt-3 text-xs">${Object.entries(COR).map(([k, c]) => html`<span key=${k} class=${'rounded-full px-2 py-1 ' + c}>${k}</span>`)}<span>• dia com registro</span></div>
   <div class="grid grid-cols-3 gap-2 mt-4">${[
     ['start', 'Início da última menstruação', 'date'],
     ['len', 'Duração do ciclo', 'number'],
     ['per', 'Dias de fluxo', 'number'],
   ].map(
     ([k, l, t]) =>
       html`<label key=${k} class="text-xs flex flex-col justify-end">${l}<${In} type=${t} v=${s.cyc[k]} set=${v =>
         up(x => {
           x.cyc[k] = v;
         })}/></label>`,
   )}</div><p class="text-xs mt-3">Datas férteis e ovulação são estimativas e não servem como método contraceptivo.</p><//>
  <${Card} t=${'Registro de ' + d.split('-').reverse().join('/')}><p class="mb-1">Fluxo</p>${opt('fluxo', ['Leve', 'Moderado', 'Intenso'])}<p>Sintomas e sinais (lista editável)</p><${Rows} list=${s.syms} set=${v =>
    up(x => {
      x.syms = v;
    })} f=${[['n', 'Sintoma']]} lead=${x => html`<input type="checkbox" checked=${!!L['s' + x.id]} onChange=${e => set('s' + x.id, e.target.checked)}/>`}/>
   <textarea class="in w-full my-3" rows="3" placeholder="Anotações livres" value=${L.nota || ''} onChange=${e => set('nota', e.target.value)}></textarea><p class="mb-1">Relação sexual</p>${opt('sexo', ['Protegido', 'Desprotegido'])}<textarea class="in w-full" placeholder="Observações da relação" value=${L.obs || ''} onChange=${e => set('obs', e.target.value)}></textarea><//></div>`;
}

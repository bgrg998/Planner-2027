// Aba Saúde.
import {gcal} from '../base/exportar-agenda.js';
import {html} from '../base/react.js';
import {Card, Rows} from '../componentes/basicos.js';

export function Health({s, up}) {
  return html`<${Card} t="Consultas"><label class="flex gap-2 items-center mb-2"><input type="checkbox" checked=${s.sync} onChange=${() =>
    up(x => {
      x.sync = !x.sync;
    })}/>Mostrar no Calendário 2027</label><${Rows} list=${s.cons} set=${v =>
    up(x => {
      x.cons = v;
    })} base=${{status: 'Agendado'}} label="Adicionar consulta" f=${[
    [
      'esp',
      'Especialidade',
      ['Psiquiatra', 'Psicóloga', 'Ginecologista', 'Endocrinologista', 'Dentista', 'Clínico geral', 'Outra'],
    ],
    ['nome', 'Profissional'],
    ['date', 'Data', 'date'],
    ['time', 'Horário', 'time', 'w-28'],
    ['local', 'Local ou link'],
    ['status', 'Status', ['Agendado', 'Realizado', 'Remarcar']],
    ['nota', 'Anotações / pauta', 'area', 'basis-full'],
  ]} tail=${c => c.date && html`<a class="btn" target="_blank" rel="noopener" href=${gcal({date: c.date, time: c.time, title: (c.esp || 'Consulta') + ' - ' + (c.nome || ''), desc: [c.local, c.nota].filter(Boolean).join('. ')})}>Adicionar ao Google Agenda</a>`}/><//>`;
}

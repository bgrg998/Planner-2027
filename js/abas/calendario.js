// Aba Calendário: escolhe entre Google, Agenda do dia e Calendário do planner.
import {AgendaDia} from './agenda-do-dia.js';
import {Agenda} from './calendario-do-planner.js';
import {h, html, useState} from '../base/react.js';
import {GoogleCal} from '../google/tela.js';

export function AgendaTab(p) {
  const [v, setV] = useState('Google Calendar');
  return html`<div><div class="flex gap-2 mb-4">${['Google Calendar', 'Agenda do dia', 'Calendário do planner'].map(x => html`<button key=${x} class=${'chip ' + (v === x ? 'on' : '')} onClick=${() => setV(x)}>${x}</button>`)}</div>${h(v === 'Google Calendar' ? GoogleCal : v === 'Calendário do planner' ? Agenda : AgendaDia, p)}</div>`;
}

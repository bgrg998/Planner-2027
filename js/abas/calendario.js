// Aba Calendário: semana ou mês do Google, com a rotina do planner e o dia escolhido ao lado.
import {h} from '../base/react.js';
import {GoogleCal} from '../google/tela.js';

export function AgendaTab(p) {
  return h(GoogleCal, p);
}

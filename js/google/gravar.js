// Google Calendar: criar, alterar e excluir eventos.
import {add, dt, hm} from '../base/datas.js';
import {G_TZ, gPedir} from './ler.js';

export const gCaminho = (agenda, id) =>
  '/calendars/' + encodeURIComponent(agenda) + '/events' + (id ? '/' + encodeURIComponent(id) : '');
export const gInstante = (dia, m) => ({
  dateTime: add(dia, Math.floor(m / 1440)) + 'T' + hm(m % 1440) + ':00',
  timeZone: G_TZ,
});
// Ao editar (patch), os campos do outro formato vão como null, para trocar entre "dia todo" e "com hora"
export function gHorario(e, patch) {
  if (e.diaTodo) {
    const n = patch ? {dateTime: null, timeZone: null} : {};
    return {start: {date: e.dia, ...n}, end: {date: add(e.ate, 1), ...n}};
  }
  const n = patch ? {date: null} : {};
  return {start: {...gInstante(e.dia, e.ini), ...n}, end: {...gInstante(e.dia, e.ini + e.dur), ...n}};
}
export const G_REP = [
  ['nao', 'Não repete'],
  ['dia', 'Todo dia'],
  ['semana', 'Toda semana'],
  ['mes', 'Todo mês'],
  ['uteis', 'Dias úteis (seg a sex)'],
];
export const gRegra = (rep, dia) => [
  'RRULE:' +
    {
      dia: 'FREQ=DAILY',
      semana: 'FREQ=WEEKLY;BYDAY=' + ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][dt(dia).getDay()],
      mes: 'FREQ=MONTHLY;BYMONTHDAY=' + +dia.slice(8),
      uteis: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR',
    }[rep],
];
export const gCriar = (agenda, corpo) => gPedir(gCaminho(agenda), {}, 'POST', corpo);
export const gAlterar = (agenda, id, corpo) => gPedir(gCaminho(agenda, id), {}, 'PATCH', corpo);
export const gExcluir = (agenda, id) => gPedir(gCaminho(agenda, id), {}, 'DELETE');
export const gMudarAgenda = (de, id, para) => gPedir(gCaminho(de, id) + '/move', {destination: para}, 'POST');

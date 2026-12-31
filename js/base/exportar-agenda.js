// Links do Google Agenda.
import {iso} from './datas.js';

export const stamp = (date, time, plus = 0) => {
  const x = new Date(date + 'T' + (time || '09:00'));
  x.setMinutes(x.getMinutes() + Math.round(plus * 60));
  return iso(x).replace(/-/g, '') + 'T' + x.toTimeString().slice(0, 8).replace(/:/g, '');
};
export const gcal = e =>
  'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' +
  encodeURIComponent(e.title) +
  '&dates=' +
  stamp(e.date, e.time) +
  '/' +
  stamp(e.date, e.time, (+e.dur || 60) / 60) +
  '&details=' +
  encodeURIComponent(e.desc || '');

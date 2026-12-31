// Links do Google Agenda e arquivo .ICS.
import {iso, now} from './datas.js';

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
export const esc = t =>
  String(t || '')
    .replace(/([\\;,])/g, '\\$1')
    .replace(/\r?\n/g, '\\n');
export async function ics(ev, msg) {
  const data = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Planner2027//PT',
    ...ev.flatMap(e => [
      'BEGIN:VEVENT',
      'UID:' + e.id + '@planner2027',
      'DTSTAMP:' + stamp(now, '00:00') + 'Z',
      'DTSTART:' + stamp(e.date, e.time),
      'DTEND:' + stamp(e.date, e.time, (+e.dur || 60) / 60),
      'SUMMARY:' + esc(e.title),
      'DESCRIPTION:' + esc(e.desc),
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ].join('\r\n');
  try {
    const dl = window.claude?.use && (await window.claude.use('downloads'));
    if (dl) await dl.save({filename: 'planner-2027.ics', data});
    else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([data], {type: 'text/calendar'}));
      a.download = 'planner-2027.ics';
      a.click();
    }
    msg('');
  } catch (e) {
    msg('O arquivo não foi salvo. Tente novamente.');
  }
}

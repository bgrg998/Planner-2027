// Google Calendar: buscar agendas e eventos.
import {add} from '../base/datas.js';
import {gErro, gLer, gSalvar, gToken} from './conectar.js';

export const G_API = 'https://www.googleapis.com/calendar/v3',
  G_TZ = 'America/Sao_Paulo';
export async function gPedir(caminho, params = {}, metodo = 'GET', corpo) {
  const token = gToken();
  if (!token) throw gErro('A conexão com o Google venceu.', true);
  let r;
  try {
    r = await fetch(G_API + caminho + '?' + new URLSearchParams(params), {
      method: metodo,
      headers: {Authorization: 'Bearer ' + token, ...(corpo ? {'Content-Type': 'application/json'} : {})},
      ...(corpo ? {body: JSON.stringify(corpo)} : {}),
    });
  } catch (e) {
    throw gErro('Sem conexão com o Google. Verifique a internet.');
  }
  if (r.status === 401) {
    const g = gLer();
    if (g.token === token) gSalvar({email: g.email});
    throw gErro('A conexão com o Google venceu.', true);
  }
  if (metodo === 'DELETE' && (r.status === 404 || r.status === 410)) return null; // já estava apagado
  if (!r.ok) {
    const e = await r.json().catch(() => ({}));
    throw gErro(
      (r.status === 403 && metodo !== 'GET'
        ? 'O Google não permitiu essa alteração'
        : 'O Google respondeu com erro ' + r.status) + (e.error?.message ? ': ' + e.error.message : '.'),
    );
  }
  return r.status === 204 ? null : r.json();
}
export async function gTudo(caminho, params) {
  const itens = [];
  let pageToken;
  do {
    const r = await gPedir(caminho, pageToken ? {...params, pageToken} : params);
    itens.push(...(r.items || []));
    pageToken = r.nextPageToken;
  } while (pageToken);
  return itens;
}
export const gAgendas = async () =>
  (await gTudo('/users/me/calendarList', {maxResults: 250}))
    .map(a => ({
      id: a.id,
      nome: a.primary ? 'Minha agenda' : a.summaryOverride || a.summary || 'Sem nome',
      cor: a.backgroundColor || '#C9184A',
      principal: !!a.primary,
      edita: ['owner', 'writer'].includes(a.accessRole),
    }))
    .sort((a, b) => b.principal - a.principal || b.edita - a.edita || a.nome.localeCompare(b.nome));
// Data e hora sempre no horário de Brasília, seja qual for o fuso do evento
export const gFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: G_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
export const gLocal = x => {
  const p = Object.fromEntries(gFmt.formatToParts(new Date(x)).map(y => [y.type, y.value]));
  return {dia: p.year + '-' + p.month + '-' + p.day, min: p.hour * 60 + +p.minute};
};
export const gPuro = t =>
  t ? (new DOMParser().parseFromString(t, 'text/html').body.textContent || '').slice(0, 400) : '';
// Formato usado na tela: dia inteiro = dia até "ate"; com hora = "ini" (minutos do dia) e "dur" (minutos)
export function gEvento(e, agenda) {
  const base = {
    id: e.id,
    agenda,
    serie: e.recurringEventId || '',
    titulo: e.summary || '(Sem título)',
    desc: gPuro(e.description),
    local: e.location || '',
    link: String(e.htmlLink || '').startsWith('https://') ? e.htmlLink : '',
  };
  if (e.start.date) return {...base, diaTodo: true, dia: e.start.date, ate: add(e.end.date, -1), ini: 0, dur: 0}; // o Google manda o dia seguinte ao último
  const i = gLocal(e.start.dateTime);
  return {
    ...base,
    diaTodo: false,
    dia: i.dia,
    ini: i.min,
    dur: Math.max(0, Math.round((new Date(e.end.dateTime) - new Date(e.start.dateTime)) / 6e4)),
  };
}
// Eventos de "de" (incluído) até "ate" (não incluído)
export async function gCarregar(de, ate) {
  const agendas = await gAgendas();
  const r = await Promise.allSettled(
    agendas.map(a =>
      gTudo('/calendars/' + encodeURIComponent(a.id) + '/events', {
        singleEvents: true,
        orderBy: 'startTime',
        maxResults: 2500,
        timeMin: de + 'T00:00:00-03:00',
        timeMax: ate + 'T00:00:00-03:00',
      }),
    ),
  );
  const falhas = r.filter(x => x.status === 'rejected').map(x => x.reason),
    venceu = falhas.find(x => x.reconectar);
  if (venceu) throw venceu;
  if (falhas.length && falhas.length === agendas.length) throw falhas[0];
  return {
    agendas,
    falhas: agendas.filter((_, i) => r[i].status === 'rejected'),
    eventos: r.flatMap((x, i) =>
      x.status === 'fulfilled'
        ? x.value.filter(e => e.status !== 'cancelled' && e.start && e.end).map(e => gEvento(e, agendas[i].id))
        : [],
    ),
  };
}

// Calendário: semana + dia, rotina do planner e envio de compromissos (com um Google de mentira)
import {HOJE, add} from '/js/base/datas.js';
import {SEED} from '/js/dados/dados-iniciais.js';
import {gApagaDoPlanner, gMudados, gPendente, gPendentes} from '/js/google/compromissos.js';

rodar(async () => {
  let cont = 0,
    reqs = [];
  const db = [{id: 'dt', summary: 'Entrega', start: {date: HOJE}, end: {date: add(HOJE, 1)}}];
  Object.defineProperty(window, 'google', {
    configurable: true,
    value: {accounts: {oauth2: {initTokenClient: c => ({requestAccessToken: () => setTimeout(() => c.callback({access_token: 'T', expires_in: 3600}), 10)}), hasGrantedAllScopes: () => true, revoke() {}}}},
  });
  const of = window.fetch,
    J = (x, s = 200) => new Response(s === 204 ? null : JSON.stringify(x), {status: s}),
    fix = x => (x.dateTime ? {dateTime: x.dateTime + '-03:00'} : {date: x.date});
  window.fetch = async (u, i = {}) => {
    u = String(u);
    if (!u.includes('googleapis.com/calendar')) return of(u, i);
    const m = i.method || 'GET',
      body = i.body && JSON.parse(i.body),
      id = new URL(u).pathname.split('/events/')[1];
    reqs.push({m, id, body});
    if (u.includes('calendarList')) return J({items: [{id: 'eu', summary: 'eu', primary: true, accessRole: 'owner', backgroundColor: '#9a9cff'}]});
    if (m === 'GET') return J({items: db});
    if (m === 'POST') {
      const e = {id: 'n' + cont++, ...body, start: fix(body.start), end: fix(body.end)};
      db.push(e);
      return J(e);
    }
    const n = db.findIndex(x => x.id === id);
    if (m === 'DELETE') {
      db.splice(n, 1);
      return J(null, 204);
    }
    Object.assign(db[n], body, body.start ? {start: fix(body.start), end: fix(body.end)} : {});
    return J(db[n]);
  };
  const q = s => document.querySelector(s),
    qq = s => [...document.querySelectorAll(s)],
    salvo = () => JSON.parse(localStorage.getItem('planner2027_v1')),
    painel = () => q('[data-painel]').innerText,
    itemNo = t => qq('[data-painel] [data-item]').find(x => x.innerText.includes(t));
  document.querySelectorAll('.topnav button')[1].click();
  await W(200);
  ok('só uma tela de calendário', !B('Agenda do dia') && !B('Calendário do planner'));
  ok('mostra o planner sem o Google', !!q('[data-pend]') && !!q('[data-cab]'));
  B('Conectar Google Calendar').click();
  await W(500);
  const cab = q('[data-cab]');
  ok('dias em uma linha só', cab.getBoundingClientRect().height <= 38, cab.getBoundingClientRect().height);
  ok(
    'dias alinhados com as colunas',
    qq('[data-dia]').every((c, i) => Math.abs(c.getBoundingClientRect().left - qq('[data-cabdia]')[i].getBoundingClientRect().left) < 1.5),
  );
  q('[data-cabdia="' + HOJE + '"]').click();
  await W(100);
  ok('clicar no dia troca o painel', q('[data-painel]').dataset.painel === HOJE);
  ok('dia todo vira bolinha e aparece no painel', !!q('[data-cabdia="' + HOJE + '"] i') && itemNo('Entrega').innerText.includes('dia todo'));
  ok('compromisso do planner aparece', painel().includes('Planejar o ano') && painel().includes('Só no planner'));

  // Folga esconde o trabalho do dia (se o dia tiver trabalho)
  const tinha = painel().includes('Trabalho');
  B('Marcar folga').click();
  await W(80);
  ok('folga esconde o trabalho', salvo().folga[HOJE] === true && !painel().includes('Trabalho'));
  B('Dia de folga').click();
  await W(80);
  ok('tirar a folga volta', painel().includes('Trabalho') === tinha);

  // Enviar um compromisso
  const id = salvo().ev.find(e => e.title === 'Planejar o ano').id;
  [...itemNo('Planejar o ano').querySelectorAll('button')].pop().click();
  await W(250);
  const post = reqs.find(r => r.m === 'POST');
  ok('envia para o Google', post.body.summary === 'Planejar o ano' && post.body.start.dateTime === HOJE + 'T09:00:00');
  ok('não duplica na tela', qq('[data-painel] [data-item]').filter(x => x.innerText.includes('Planejar o ano')).length === 1 && itemNo('Planejar o ano').innerText.includes('Minha agenda'));
  ok('continua salvo no planner', salvo().ev.some(e => e.id === id) && salvo().noGoogle[id].g === 'n0');

  // Mudou no Google: o planner acompanha
  Object.assign(db.find(e => e.id === 'n0'), {summary: 'Planejar 2027', start: {dateTime: HOJE + 'T11:00:00-03:00'}, end: {dateTime: HOJE + 'T12:30:00-03:00'}});
  document.dispatchEvent(new Event('visibilitychange'));
  await W(300);
  const ev = salvo().ev.find(e => e.id === id);
  ok('mudança no Google chega ao planner', ev.title === 'Planejar 2027' && ev.time === '11:00' && ev.dur === 90, JSON.stringify(ev));
  ok('e não volta a ficar pendente', !gPendentes(salvo(), HOJE).some(e => e.id === id));

  // Sem conexão, o enviado continua visível
  q('[aria-expanded]').click();
  await W(60);
  B('Desconectar').click();
  await W(100);
  ok('desconectado ainda mostra', itemNo('Planejar 2027')?.innerText.includes('Já no Google'));
  B('Conectar Google Calendar').click();
  await W(500);

  // Excluir pela tela tira dos dois
  itemNo('Planejar 2027').querySelector('[role=button]').click();
  await W(60);
  B('Excluir').click();
  await W(40);
  B('Confirmar exclusão?').click();
  await W(250);
  ok('excluir tira do Google e do planner', !db.some(e => e.id === 'n0') && !salvo().ev.some(e => e.id === id) && !salvo().noGoogle[id]);

  B('Ajustar rotina').click();
  await W(80);
  const rot = q('main [role=dialog]').innerText;
  ok('ajustar rotina tem horários, unha e sobrancelha', rot.includes('Entrada no trabalho') && rot.includes('Unha') && rot.includes('Sobrancelha'));
  B('Fechar').click();
  await W(60);
  B('Mês').click();
  await W(100);
  q('[data-mes="' + add(HOJE, 1) + '"]').click();
  await W(80);
  ok('clicar no mês troca o painel', q('[data-painel]').dataset.painel === add(HOJE, 1));

  // Contas sem tela
  const s = JSON.parse(JSON.stringify(SEED)),
    c = {...s.cons[0], date: '2027-05-10', time: '10:00'};
  s.cons = [c];
  s.ev = [];
  s.noGoogle[c.id] = {a: 'eu', g: 'x', q: '2027-05-10 10:00'};
  ok('consulta enviada não fica pendente', !gPendentes(s, '2027-05-01').length);
  c.time = '11:00';
  ok('consulta remarcada volta a ficar pendente', gPendentes(s, '2027-05-01').length === 1 && gPendente(s, {id: c.id, date: c.date, time: c.time}));
  gApagaDoPlanner(s, 'eu', 'x');
  ok('excluir no Google não apaga a consulta', s.cons.length === 1 && !!s.noGoogle[c.id]);
  s.cons = [];
  s.est.unha.date = '2027-05-03';
  ok('unha: só os próximos 30 dias', gPendentes(s, '2027-05-01').length === 5, gPendentes(s, '2027-05-01').length);
  ok('evento sumido do Google não apaga nada', gMudados({...s, ev: [{id: 'k', title: 'A', date: HOJE, time: '09:00'}], noGoogle: {k: {a: 'eu', g: 'z'}}}, []).length === 0);
});

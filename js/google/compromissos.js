// O que vem do planner para o calendário: rotina, feriados e compromissos que podem ir para o Google.
// s.noGoogle guarda o que já foi enviado: {id do planner: {a: agenda, g: id no Google, q: 'data hora' enviada}}
import {FER, add, hm, min} from '../base/datas.js';
import {consEv, dia, estEv} from '../dados/calculos.js';

export const CAMADAS = [
  {id: 'pl-rotina', nome: 'Rotina', cor: '#FFB3C1', edita: false, planner: true},
  {id: 'pl-so', nome: 'Só no planner', cor: '#C9184A', edita: false, planner: true},
];
const quandoEra = e => e.date + ' ' + e.time;
// Consulta remarcada na aba Saúde volta a ficar pendente, para atualizar o Google
export const gPendente = (s, e) => s.noGoogle[e.id]?.q !== quandoEra(e);

// Um dia do planner no mesmo formato dos eventos do Google. O que já foi enviado some, porque vem de lá.
export function gDoPlanner(s, k, temGoogle) {
  if (!k.startsWith('2027')) return [];
  const base = {serie: '', desc: '', local: '', link: '', dia: k, ate: k},
    l = dia(s, k).map(x => {
      const rotina = ['Trabalho', 'Faculdade', 'Treino', 'Respiro'].includes(x.cat);
      return {
        ...base,
        id: x.id,
        agenda: rotina ? 'pl-rotina' : 'pl-so',
        cat: x.cat,
        titulo: x.title,
        desc: x.desc || '',
        diaTodo: false,
        ini: x.a,
        dur: x.b - x.a,
        date: x.date,
        time: x.time,
        enviado: !rotina && !gPendente(s, x),
      };
    });
  const f = FER[k.slice(5)];
  if (f) l.push({...base, id: 'fer' + k, agenda: 'pl-rotina', cat: 'Feriado', titulo: f, diaTodo: true, ini: 0, dur: 0});
  return l.filter(e => !(e.enviado && temGoogle));
}
// Compromissos de hoje em diante que ainda não estão no Google. Unha e sobrancelha: só os próximos 30 dias.
export function gPendentes(s, hoje) {
  const est = new Set(estEv(s).map(e => e.id)),
    limite = add(hoje, 30);
  return [...s.ev, ...consEv(s)]
    .filter(e => e.date >= hoje && gPendente(s, e) && (!est.has(e.id) || e.date <= limite))
    .map(e => ({
      id: e.id,
      titulo: e.title,
      desc: e.desc || '',
      dia: e.date,
      ini: min(e.time),
      dur: +e.dur || 60,
      diaTodo: false,
      date: e.date,
      time: e.time,
    }))
    .sort((a, b) => (a.dia + hm(a.ini)).localeCompare(b.dia + hm(b.ini)));
}
export const gMarcaEnviado = (x, e, agenda, id) => {
  x.noGoogle[e.id] = {a: agenda, g: id, q: quandoEra(e)};
};
// Eventos criados no planner acompanham o que mudou no Google. Devolve só os que mudaram.
export function gMudados(s, eventos) {
  return s.ev.flatMap(e => {
    const l = s.noGoogle[e.id];
    if (!l) return [];
    const iguais = eventos.filter(x => x.id === l.g),
      x = iguais.find(y => y.agenda === l.a) || iguais[0];
    if (!x) return [];
    const novo = {
      ...e,
      title: x.titulo,
      date: x.dia,
      ...(x.diaTodo ? {} : {time: hm(x.ini), ...(x.dur !== (+e.dur || 60) ? {dur: x.dur} : {})}),
    };
    const mudou = ['title', 'date', 'time', 'dur'].some(k => novo[k] !== e[k]) || x.agenda !== l.a;
    return mudou ? [{novo, agenda: x.agenda, g: l.g}] : [];
  });
}
// Excluído no Google pelo planner: o evento sai do planner. Consulta fica na aba Saúde, sem voltar a aparecer aqui.
export function gApagaDoPlanner(x, agenda, g) {
  const id = Object.keys(x.noGoogle).find(k => x.noGoogle[k].g === g && x.noGoogle[k].a === agenda);
  if (!id || !x.ev.some(e => e.id === id)) return;
  x.ev = x.ev.filter(e => e.id !== id);
  delete x.noGoogle[id];
}

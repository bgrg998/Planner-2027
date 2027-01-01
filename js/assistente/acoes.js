// O que o assistente pode registrar, e como desfazer.
import {ESTADOS, GAT, SINT} from '../abas/bipolaridade.js';
import {CATN} from '../abas/notas.js';
import {isData, now} from '../base/datas.js';
import {brl, num, txt, uid, um} from '../base/formatos.js';
import {checks, semDe} from '../dados/calculos.js';

export const NOMES = {
  nota: 'Anotação',
  evento: 'Evento',
  tarefa_casa: 'Tarefa de casa',
  tarefa_estudo: 'Tarefa da faculdade',
  despesa: 'Despesa',
  receita: 'Receita',
  consulta: 'Consulta',
  alimento: 'Alimento',
  agua: 'Água',
  habito: 'Marcar hábito',
  meta: 'Meta',
  livro: 'Leitura',
  curso: 'Curso',
  humor: 'Registro de humor',
  nota_org: 'Nota organizada',
  anexar: 'Anexar à nota',
};
export function valida(a) {
  if (!a || !NOMES[a.tipo]) return false;
  if (a.tipo === 'agua') return isData(a.date) && +a.ml > 0 && +a.ml <= 1000;
  if (a.tipo === 'humor')
    return (
      isData(a.date) &&
      (ESTADOS.includes(a.estado) || +a.energia > 0 || +a.irrit > 0 || Object.keys(a.sintomas || {}).some(k => SINT[k]))
    );
  if (!txt(a.titulo).trim()) return false;
  if (a.tipo === 'anexar') return !!txt(a.detalhe).trim();
  if (['evento', 'consulta', 'alimento', 'habito', 'despesa', 'receita', 'tarefa_estudo'].includes(a.tipo))
    return isData(a.date) && a.date.startsWith('2027');
  return true;
}
export const resumo = a =>
  [
    NOMES[a.tipo],
    a.titulo,
    a.estado,
    a.tipo === 'humor' &&
      [
        a.energia && 'energia ' + a.energia,
        a.irrit && 'irritabilidade ' + a.irrit,
        ...Object.entries(a.sintomas || {})
          .filter(([k]) => SINT[k])
          .map(([k, v]) => SINT[k] + ' ' + v),
        ...(a.gatilhos || []),
      ]
        .filter(Boolean)
        .join(', '),
    a.ml && a.ml + ' ml',
    isData(a.date) && a.date.split('-').reverse().join('/'),
    a.time,
    a.valor && brl(+a.valor),
    a.refeicao,
    ['nota_org', 'anexar'].includes(a.tipo) && txt(a.detalhe),
  ]
    .filter(Boolean)
    .join(' · ');
// aplica uma ação no rascunho e devolve como desfazê-la
export function aplica(x, a) {
  const id = uid(),
    n = txt(a.titulo),
    date = a.date,
    time = /^\d\d:\d\d$/.test(a.time) ? a.time : '09:00';
  const em = (k, o) => {
    x[k].push({id, ...o});
    return {k, id};
  };
  if (a.tipo === 'humor') {
    const prev = x.bip[date] || null,
      o = prev && !prev.ex ? prev : {},
      n5 = v => (+v >= 1 && +v <= 5 ? Math.round(+v) : undefined),
      sint = {...o.sint};
    for (const [k, v] of Object.entries(a.sintomas || {}))
      if (SINT[k]) sint[k] = Math.max(0, Math.min(3, Math.round(+v) || 0));
    x.bip[date] = {
      ...o,
      estado: ESTADOS.includes(a.estado) ? a.estado : o.estado,
      energia: n5(a.energia) ?? o.energia,
      irrit: n5(a.irrit) ?? o.irrit,
      sint,
      gat: [
        ...new Set([...(o.gat || []), ...(Array.isArray(a.gatilhos) ? a.gatilhos.filter(g => GAT.includes(g)) : [])]),
      ],
    };
    return {k: 'bip', date, prev};
  }
  if (a.tipo === 'nota_org')
    return em('cadernos', {
      titulo: n,
      cat: um(a.categoria, CATN),
      pin: false,
      n: String(a.detalhe || '').slice(0, 4000),
      mod: Date.now(),
    });
  if (a.tipo === 'anexar') {
    const c = x.cadernos.find(y => y.titulo.trim().toLowerCase() === n.trim().toLowerCase());
    if (!c) return null;
    const trecho = '\n' + String(a.detalhe).slice(0, 4000);
    c.n += trecho;
    c.mod = Date.now();
    return {k: 'anexo', id: c.id, trecho};
  }
  if (a.tipo === 'nota') return em('notas', {n, date: isData(date) ? date : now});
  if (a.tipo === 'evento') return em('ev', {date, time, title: n, desc: txt(a.detalhe), dur: num(a.dur) || 60});
  if (a.tipo === 'tarefa_casa')
    return em('casa', {
      n,
      freq: um(a.freq, ['Diário rápido', 'Semanal', 'Mensal / Pesado']),
      quem: um(a.quem, ['Eu', 'Namorado', 'Juntos']),
      ok: false,
    });
  if (a.tipo === 'consulta')
    return em('cons', {
      esp: um(a.especialidade, [
        'Outra',
        'Psiquiatra',
        'Psicóloga',
        'Ginecologista',
        'Endocrinologista',
        'Dentista',
        'Clínico geral',
      ]),
      nome: n,
      date,
      time,
      local: '',
      status: 'Agendado',
      nota: txt(a.detalhe),
    });
  if (a.tipo === 'meta')
    return em('goals', {
      cat: um(a.categoria, ['Pessoal', 'Saúde', 'Carreira/Estudos', 'Financeiro', 'Amor', 'Autocuidado']),
      title: n,
      due: isData(date) ? date : '2027-12-31',
      steps: [],
    });
  if (a.tipo === 'livro')
    return em('livros', {n, fmt: 'Físico', pag: '', micro: txt(a.detalhe) || '5 páginas por dia'});
  if (a.tipo === 'curso') return em('cursos', {n, plat: '', ch: '', pri: 'Média', status: 'Na fila'});
  if (a.tipo === 'tarefa_estudo') {
    const sem = semDe(date),
      m = x.sem[sem].subs.find(y => y.n.toLowerCase() === txt(a.materia).toLowerCase());
    x.sem[sem].tasks.push({id, n, mat: m?.id || '', tipo: um(a.categoria, ['Trabalho', 'Prova', 'Revisão']), date});
    return {k: 'task', sem, id};
  }
  if (a.tipo === 'despesa' || a.tipo === 'receita') {
    const m = date.slice(5, 7),
      f = x.fin[m] || {meta: 0, guardado: 0, items: []},
      desp = a.tipo === 'despesa';
    f.items.push({
      id,
      tipo: desp ? 'Despesa' : 'Receita',
      n,
      cat: um(
        a.categoria,
        desp
          ? ['Outros', 'Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Faculdade', 'Lazer', 'Beleza']
          : ['Extra', 'Salário'],
      ),
      v: num(a.valor),
      venc: desp ? date : '',
      pago: false,
    });
    x.fin[m] = f;
    return {k: 'fin', m, id};
  }
  if (a.tipo === 'alimento') {
    (x.food[date] = x.food[date] || []).push({
      id,
      meal: um(a.refeicao, ['Lanche', 'Café da manhã', 'Almoço', 'Jantar', 'Ceia']),
      n,
      g: num(a.g),
      kcal: num(a.kcal),
      p: num(a.p),
      c: num(a.c),
      f: num(a.f),
    });
    return {k: 'food', date, id};
  }
  if (a.tipo === 'agua') {
    x.blk[date] = {...x.blk[date], [id]: +a.ml};
    return {k: 'blk', date, id};
  }
  if (a.tipo === 'habito') {
    const h = checks(x).find(y => (y.n || '').toLowerCase() === n.toLowerCase());
    if (!h || x.chk[date]?.[h.id]) return null;
    x.chk[date] = {...x.chk[date], [h.id]: true};
    return {k: 'chk', date, id: h.id};
  }
  return null;
}
export function desfaz(x, u) {
  const sem = l => (l || []).filter(y => y.id !== u.id);
  if (u.k === 'bip') {
    if (u.prev) x.bip[u.date] = u.prev;
    else delete x.bip[u.date];
  } else if (u.k === 'anexo') {
    const c = x.cadernos.find(y => y.id === u.id);
    if (c) c.n = c.n.replace(u.trecho, '');
  } else if (u.k === 'task') x.sem[u.sem].tasks = sem(x.sem[u.sem].tasks);
  else if (u.k === 'fin') x.fin[u.m].items = sem(x.fin[u.m].items);
  else if (u.k === 'food') x.food[u.date] = sem(x.food[u.date]);
  else if (u.k === 'blk') delete x.blk[u.date]?.[u.id];
  else if (u.k === 'chk') delete x.chk[u.date]?.[u.id];
  else x[u.k] = sem(x[u.k]);
}

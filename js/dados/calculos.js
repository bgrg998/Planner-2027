// Contas feitas com os dados: ciclo, treino, água, sono e compromissos do dia.
import {add, dt, hm, min, segunda} from '../base/datas.js';

export const checks = s => [...s.am, ...s.pm, ...s.meds, ...s.habits];
// Cada hábito pode valer só em alguns dias da semana (0 = segunda). Sem escolha, vale todos os dias.
export const valeNoDia = (x, k) => !x.dias || x.dias.includes((dt(k).getDay() + 6) % 7);
export function phase(s, d) {
  const {start, len, per} = s.cyc,
    L = +len || 28,
    n = (((Math.round((dt(d) - dt(start || d)) / 864e5) % L) + L) % L) + 1,
    ov = L - 14;
  return {
    n,
    nome:
      n <= +per
        ? 'Menstrual'
        : n === ov
          ? 'Ovulação'
          : n >= ov - 5 && n <= ov + 1
            ? 'Fértil'
            : n < ov
              ? 'Folicular'
              : 'Lútea',
  };
}
export function fichaDe(s, d) {
  const wd = dt(d).getDay();
  if (!wd) return 'Descanso';
  const seg = segunda(d),
    w = Math.round((dt(seg) - dt('2027-01-04')) / 6048e5);
  return 'AB'[Math.abs(wd - 1 + w + (s.inv?.[seg] ? 1 : 0)) % 2];
}
export const EST = [
  ['unha', 'Unha', 7],
  ['sob', 'Sobrancelha', 15],
];
export const estEv = s =>
  EST.flatMap(([id, nome, n]) => {
    const e = s.est[id],
      o = [];
    if (e.date >= '2026-01-01')
      for (let k = e.date; k <= '2027-12-31'; k = add(k, n))
        if (k >= '2027')
          o.push({
            id: id + k,
            date: k,
            time: e.time || '09:00',
            title: nome,
            desc: [e.prof, e.val && 'R$ ' + e.val].filter(Boolean).join(', '),
            ro: true,
          });
    return o;
  });
export const consEv = s => [
  ...estEv(s),
  ...(s.sync
    ? s.cons
        .filter(c => c.date)
        .map(c => ({
          id: c.id,
          date: c.date,
          time: c.time || '09:00',
          title: (c.esp || 'Consulta') + ' (' + (c.status || 'Agendado') + ')',
          desc: [c.nome, c.local, c.nota].filter(Boolean).join('. '),
          ro: true,
        }))
    : []),
];
export const ml = (s, k) => (s.water[k] || 0) * 250 + Object.values(s.blk[k] || {}).reduce((a, b) => a + b, 0);
export const aguaOk = (s, k) => +s.hidr.meta > 0 && ml(s, k) >= +s.hidr.meta;
export function dia(s, d) {
  const wd = dt(d).getDay(),
    r = s.rot,
    out = [];
  const push = (cat, id, title, a, b, desc = '') => {
    a = Math.max(0, a);
    b = Math.min(1439, b);
    if (b > a) out.push({cat, id: id + d, title, date: d, time: hm(a), a, b, dur: b - a, desc});
  };
  if (!s.folga[d]) {
    if (r.dias.includes(wd) && r.ini && r.fim) push('Trabalho', 'trab', 'Trabalho', min(r.ini), min(r.fim));
    const sem = s.sem[d.slice(5, 7) <= '06' ? '2027.1' : '2027.2'];
    let last;
    [18, 19, 20, 21, 22].forEach(hr => {
      const m = sem.subs.find(y => y.id === sem.grid[wd + '-' + hr]);
      if (!m) {
        last = null;
        return;
      }
      if (last && last.mid === m.id) {
        last.b += 60;
        last.dur += 60;
      } else {
        push('Faculdade', 'fac' + hr, 'Faculdade: ' + m.n, hr * 60, hr * 60 + 60);
        last = out[out.length - 1];
        last.mid = m.id;
      }
    });
  }
  const f = fichaDe(s, d);
  if (f !== 'Descanso' && r.treino)
    push('Treino', 'treino', 'Treino ' + f, min(r.treino), min(r.treino) + (+r.tdur || 60));
  consEv(s)
    .filter(e => e.date === d)
    .forEach(e => out.push({...e, cat: 'Saúde e estética', a: min(e.time), b: min(e.time) + 60}));
  s.ev
    .filter(e => e.date === d)
    .forEach(e => out.push({...e, cat: 'Eventos', a: min(e.time), b: min(e.time) + (+e.dur || 60)}));
  if (s.buf.on) {
    const n = +s.buf.min || 15;
    ['Trabalho', 'Faculdade'].forEach(c => {
      const l = out.filter(x => x.cat === c);
      if (!l.length) return;
      const a = Math.min(...l.map(x => x.a)),
        b = Math.max(...l.map(x => x.b));
      push('Respiro', 'pre' + c, 'Respiro antes: ' + c, a - n, a);
      push('Respiro', 'pos' + c, 'Respiro depois: ' + c, b, b + n);
    });
  }
  return out
    .sort((x, y) => x.a - y.a)
    .map(x => ({
      ...x,
      conf: out
        .filter(y => y !== x && x.a < y.b && y.a < x.b && !(x.cat === 'Respiro' && y.cat === 'Respiro'))
        .map(y => y.title),
    }));
}
export const semDe = date => (date.slice(5, 7) <= '06' ? '2027.1' : '2027.2');
export const horas = r =>
  r?.deitou && r?.acordou ? Math.round(((min(r.acordou) - min(r.deitou) + 1440) % 1440) / 6) / 10 : null;
export const media = (s, d, n) => {
  const v = Array.from({length: n}, (_, i) => horas(s.sono[add(d, -i)])).filter(x => x != null);
  return v.length
    ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1).replace('.', ',') + ' h (' + v.length + ' noites)'
    : 'sem registros';
};

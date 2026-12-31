// Google Calendar: contas de posição e duração na tela.
import {add, dt} from '../base/datas.js';

export const G_ALT = 48; // altura de 1 hora em pixels
export const gK = e => e.agenda + '|' + e.id;
export const gDif = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
export const gDur = n => {
  const a = Math.floor(n / 60),
    m = n % 60;
  return (a ? a + 'h' : '') + (m ? m + 'm' : '') || '0m';
};
export const gLerDur = t => {
  const m = String(t)
      .toLowerCase()
      .replace(/\s/g, '')
      .match(/^(?:(\d{1,3})h)?(?:(\d{1,4})(?:m|min)?)?$/),
    n = m ? (+m[1] || 0) * 60 + (+m[2] || 0) : 0;
  return n > 0 && n <= 20160 ? n : null;
};
export const gFaixa = e => e.diaTodo || e.dur >= 1440; // vai para a faixa "dia todo"
export const gUltimo = e => (e.diaTodo ? e.ate : add(e.dia, Math.floor((e.ini + Math.max(e.dur, 1) - 1) / 1440)));
export const gNoDia = (e, k) => e.dia <= k && gUltimo(e) >= k;
export const gTexto = cor => {
  const n = parseInt(cor.slice(1), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150 ? '#3b1f27' : '#fff';
};
// Eventos no mesmo horário dividem a largura da coluna
export function gColunas(eventos, k) {
  const l = eventos
    .map(e => {
      const o = gDif(e.dia, k) * 1440,
        fim = e.ini + e.dur - o;
      return {e, a: Math.max(0, e.ini - o), b: Math.min(1440, fim), ultimo: fim <= 1440};
    })
    .sort((x, y) => x.a - y.a || y.b - x.b);
  let grupo = [],
    fimG = -1;
  const fecha = () => {
    const n = Math.max(0, ...grupo.map(x => x.col + 1));
    grupo.forEach(x => (x.n = n));
    grupo = [];
    fimG = -1;
  };
  l.forEach(x => {
    const v = Math.max(x.b, x.a + 25);
    if (grupo.length && x.a >= fimG) fecha();
    const usadas = grupo.filter(y => Math.max(y.b, y.a + 25) > x.a).map(y => y.col);
    x.col = 0;
    while (usadas.includes(x.col)) x.col++;
    grupo.push(x);
    fimG = Math.max(fimG, v);
  });
  fecha();
  return l;
}

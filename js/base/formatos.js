// Números, dinheiro e textos.

export const uid = () => Math.random().toString(36).slice(2, 9);
export const sum = (a, k) => a.reduce((t, x) => t + (+x[k] || 0), 0);
export const brl = v => v.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'});
export const txt = v => String(v ?? '').slice(0, 500),
  num = v => (v === '' || v == null || !isFinite(+v) || +v < 0 ? '' : +v);
export const um = (v, l) => (l.includes(v) ? v : l[0]);
export const um1 = v =>
  v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1).replace('.', ',') : 'sem dado';

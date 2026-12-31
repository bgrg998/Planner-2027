// Contas e textos de datas e horas.

export const iso = d =>
  d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const dt = s => new Date(s + 'T12:00');
export const add = (s, n) => {
  const d = dt(s);
  d.setDate(d.getDate() + n);
  return iso(d);
};
export const MES = 'Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro Outubro Novembro Dezembro'.split(
  ' ',
);
export const SEM = 'Dom Seg Ter Qua Qui Sex Sáb'.split(' ');
export const FER = {
  '06-15': '🎂 Meu aniversário: 28 anos',
  '01-01': 'Confraternização Universal',
  '02-08': 'Carnaval',
  '02-09': 'Carnaval',
  '03-08': 'Dia da Mulher',
  '03-26': 'Sexta-feira Santa',
  '03-28': 'Páscoa',
  '04-21': 'Tiradentes',
  '05-01': 'Dia do Trabalho',
  '05-09': 'Dia das Mães',
  '05-27': 'Corpus Christi',
  '06-12': 'Dia dos Namorados',
  '08-08': 'Dia dos Pais',
  '09-07': 'Independência',
  '10-12': 'N. Sra. Aparecida',
  '11-02': 'Finados',
  '11-15': 'Proclamação da República',
  '11-20': 'Consciência Negra',
  '12-25': 'Natal',
};
export const now = iso(new Date()),
  HOJE = now.startsWith('2027') ? now : '2027-01-01';
export const br = k => k.split('-').reverse().join('/');
export const tempo = (a, b) => {
  const x = dt(a),
    y = dt(b);
  let m = (y.getFullYear() - x.getFullYear()) * 12 + y.getMonth() - x.getMonth();
  if (y.getDate() < x.getDate()) m--;
  if (m < 1) {
    const n = Math.round((y - x) / 864e5);
    return n + (n === 1 ? ' dia' : ' dias');
  }
  const a2 = Math.floor(m / 12),
    r = m % 12;
  return [a2 && a2 + (a2 > 1 ? ' anos' : ' ano'), r && r + (r > 1 ? ' meses' : ' mês')].filter(Boolean).join(' e ');
};
export const segunda = d => add(d, -((dt(d).getDay() + 6) % 7));
export const byDate = a => a.filter(x => x.date).sort((a, b) => a.date.localeCompare(b.date));
export const min = t => {
  const [a, b] = String(t || '09:00').split(':');
  return a * 60 + +b;
};
export const hm = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
export const isData = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '') && !isNaN(dt(v));
export const prazo = (a, b) => {
  const n = Math.round((dt(b) - dt(a)) / 864e5);
  return n > 1 ? 'faltam ' + n + ' dias' : n === 1 ? 'falta 1 dia' : n === 0 ? 'é hoje' : 'prazo passou';
};
export const br_ = k => k.split('-').reverse().join('/');
export const periodo = (d, p) =>
  p === '2027'
    ? Array.from({length: 365}, (_, i) => add('2027-01-01', i))
    : Array.from({length: p}, (_, i) => add(d, i - p + 1));

// Aba Financeiro.
import {MES} from '../base/datas.js';
import {brl, sum} from '../base/formatos.js';
import {h, html} from '../base/react.js';
import {Bar, Card, In, Rows, isM} from '../componentes/basicos.js';
import {CORES} from '../componentes/graficos.js';
import {MonthNav} from '../componentes/mes.js';

export function Finance({s, up, d, setD}) {
  const key = d.slice(5, 7),
    m = s.fin[key] || {meta: 0, guardado: 0, items: []},
    save = o =>
      up(x => {
        x.fin[key] = {...m, ...o};
      });
  const of = t => m.items.filter(i => i.tipo === t),
    rec = sum(of('Receita'), 'v'),
    des = sum(of('Despesa'), 'v'),
    g = +m.guardado || 0;
  const cats = {};
  of('Despesa').forEach(i => {
    const c = i.cat || 'Sem categoria';
    cats[c] = (cats[c] || 0) + (+i.v || 0);
  });
  const data = [...Object.entries(cats), ['Caixinha', g]].map(([name, valor]) => ({name, valor}));
  const sec = (t, f) =>
    html`<${Card} t=${t + 's'}><${Rows} key=${key + t} list=${of(t)} base=${{tipo: t}} label=${'Adicionar ' + t.toLowerCase()} set=${v => save({items: [...m.items.filter(i => i.tipo !== t), ...v]})} f=${f} lead=${i => t === 'Despesa' && html`<label class="text-xs flex gap-1 items-center"><input type="checkbox" checked=${!!i.pago} onChange=${() => save({items: m.items.map(y => (y.id === i.id ? {...y, pago: !y.pago} : y))})}/>${i.pago ? 'Pago' : 'Pendente'}</label>`}/><//>`;
  return html`<div class="space-y-4"><${MonthNav} d=${d} setD=${setD}/><div class="grid grid-cols-2 lg:grid-cols-4 gap-3">${[
    ['Total recebido', rec],
    ['Total de despesas', des],
    ['Saldo disponível', rec - des - g],
    ['Guardado na caixinha', g],
  ].map(
    ([t, v]) =>
      html`<div key=${t} class=${'rounded-3xl p-4 ' + {'Total recebido': 'bg-[#C9184A] text-white', 'Total de despesas': 'bg-[#FFB3C1] text-[#590D22]', 'Saldo disponível': 'bg-[#FFF0F3]', 'Guardado na caixinha': 'bg-[#590D22] text-white'}[t]}><p class="text-sm">${t}</p><p class="serif text-3xl">${brl(v)}</p></div>`,
  )}</div>
 <${Card} t="Caixinha"><p class="mb-2">Quanto consigo guardar (receitas menos despesas): <b>${brl(rec - des)}</b></p><div class="flex gap-3 mb-3">${[
   ['guardado', 'Valor guardado'],
   ['meta', 'Meta do mês'],
 ].map(
   ([k, l]) =>
     html`<label key=${k} class="text-xs flex flex-col">${l}<${In} type="number" v=${m[k]} set=${v => save({[k]: v})}/></label>`,
 )}</div><${Bar} l="Meta da caixinha (R$)" v=${g} m=${+m.meta || 0}/><//>
 <${Card} t="Gastos e caixinha por categoria"><${Recharts.ResponsiveContainer} width="100%" height=${260}><${Recharts.BarChart} data=${data}><${Recharts.XAxis} dataKey="name" stroke="#FF4D6D"/><${Recharts.YAxis} stroke="#FF4D6D"/><${Recharts.Tooltip} trigger=${isM() ? 'click' : 'hover'} formatter=${brl}/><${Recharts.Bar} dataKey="valor" radius=${[8, 8, 0, 0]}>${data.map((x, i) => h(Recharts.Cell, {key: i, fill: CORES[i % 6]}))}<//><//><//><//>
 <${Orcamento} s=${s} up=${up} d=${d}/>
 <div class="grid lg:grid-cols-2 gap-4 items-start">${sec('Receita', [
   ['n', 'Descrição'],
   ['cat', 'Categoria', ['Salário', 'Extra']],
   ['v', 'Valor (R$)', 'number', 'w-24'],
 ])}${sec('Despesa', [
   ['n', 'Descrição'],
   ['cat', 'Categoria', ['Moradia', 'Alimentação', 'Transporte', 'Saúde', 'Faculdade', 'Lazer', 'Beleza', 'Outros']],
   ['v', 'Valor (R$)', 'number', 'w-24'],
   ['venc', 'Vencimento', 'date'],
 ])}</div></div>`;
}
export function Orcamento({s, up, d}) {
  const R_ = Recharts,
    m = +d.slice(5, 7),
    meses = Array.from({length: 6}, (_, i) => Math.max(1, m - 5) + i);
  const data = meses.map(x => {
    const it = s.fin[String(x).padStart(2, '0')]?.items || [];
    return {
      name: MES[x - 1].slice(0, 3),
      Entradas: sum(
        it.filter(i => i.tipo === 'Receita'),
        'v',
      ),
      Gastos: sum(
        it.filter(i => i.tipo === 'Despesa'),
        'v',
      ),
    };
  });
  const gastos = (s.fin[d.slice(5, 7)]?.items || []).filter(i => i.tipo === 'Despesa');
  return html`<div class="grid lg:grid-cols-2 gap-4 items-start"><${Card} t="6 meses"><${R_.ResponsiveContainer} width="100%" height=${220}><${R_.BarChart} data=${data}><${R_.XAxis} dataKey="name" stroke="#590D22"/><${R_.Tooltip} trigger=${isM() ? 'click' : 'hover'} formatter=${brl}/><${R_.Legend}/><${R_.Bar} dataKey="Entradas" fill="#C9184A" radius=${8}/><${R_.Bar} dataKey="Gastos" fill="#FFB3C1" radius=${8}/><//><//><//>
 <${Card} t="Orçamento do mês">${[
   'Moradia',
   'Alimentação',
   'Transporte',
   'Saúde',
   'Faculdade',
   'Lazer',
   'Beleza',
   'Outros',
 ].map(c => {
   const v = sum(
       gastos.filter(i => i.cat === c),
       'v',
     ),
     l = +s.lim[c] || 0;
   return html`<div key=${c} class="py-1"><div class="flex justify-between items-center gap-2 text-sm"><span class="flex-1">${c}</span><span>${brl(v)} de</span><input class="in w-24" type="number" aria-label=${'Limite de ' + c} placeholder="limite" value=${s.lim[c] || ''} onChange=${e =>
     up(x => {
       x.lim[c] = e.target.value;
     })}/></div>${l > 0 && html`<div class="h-2 rounded-full bg-[#FFE0E6] mt-1"><div class="h-2 rounded-full bg-[#C9184A]" style=${{width: Math.min(100, (v / l) * 100) + '%'}}></div></div>${v > l && html`<p class="text-xs">${brl(v - l)} acima do limite</p>`}`}</div>`;
 })}<//></div>`;
}

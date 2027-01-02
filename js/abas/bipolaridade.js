// Aba Bipolaridade.
import {HOJE, add, br_, byDate, now, periodo} from '../base/datas.js';
import {um1} from '../base/formatos.js';
import {h, html, useState} from '../base/react.js';
import {Card, isM} from '../componentes/basicos.js';
import {CheckIn} from '../componentes/check-in.js';
import {HUMORES} from '../componentes/polvo.js';
import {horas, phase} from '../dados/calculos.js';

export const ESTADOS = ['Depressão', 'Misto', 'Estável', 'Hipomania', 'Mania'],
  NIVEL = {Depressão: -2, Estável: 0, Hipomania: 1, Mania: 2};
export const MENTAIS = {
  lentidao: 'Lentidão cognitiva',
  ruminacao: 'Ruminação',
  tristeza: 'Tristeza / anedonia',
  ansiedade: 'Ansiedade',
  acelerado: 'Pensamento acelerado',
  impulso: 'Impulsividade',
  sono_menos: 'Menos necessidade de sono',
  concentracao: 'Dificuldade de concentração',
};
export const FISICOS = {
  fadiga: 'Fadiga pesada',
  insonia: 'Insônia / despertar precoce',
  hipersonia: 'Hipersonia',
  tremor: 'Tremor fino',
  sede: 'Sede excessiva',
  boca: 'Boca seca',
  tensao: 'Tensão muscular',
  cabeca: 'Dor de cabeça',
  apetite: 'Alteração de apetite',
};
export const SINT = {...MENTAIS, ...FISICOS},
  GAT = ['trabalho', 'faculdade', 'atraso de medicação/lítio', 'ciclo/TPM', 'noite mal dormida'];
export const ranking = (regs, grupo) =>
  Object.entries(grupo)
    .map(([k, n]) => {
      const v = regs.map(r => r.sint?.[k] || 0).filter(x => x > 0);
      return {k, n, dias: v.length, int: v.length ? +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : 0};
    })
    .filter(x => x.dias)
    .sort((a, b) => b.dias - a.dias || b.int - a.int);
export function alertas(s, d) {
  const ult = n =>
      Array.from({length: n}, (_, i) => add(d, -i))
        .map(k => s.bip[k])
        .filter(r => r && !r.ex),
    a = [];
  if (ult(4).filter(r => ['Hipomania', 'Mania', 'Misto'].includes(r.estado)).length >= 3)
    a.push('Hipomania, mania ou estado misto em 3 dos últimos 4 dias. Avise seu psiquiatra.');
  if (ult(7).filter(r => r.estado === 'Depressão').length >= 4)
    a.push('Depressão em vários dias desta semana. Avise seu psiquiatra ou psicóloga.');
  if (
    [0, 1].every(i => {
      const n = s.sono[add(d, -i)];
      return n && !n.ex && horas(n) < 6;
    })
  )
    a.push('Duas noites seguidas com menos de 6 h de sono. Vale comunicar quem acompanha você.');
  if (d === HOJE || d <= now) {
    const f = s.meds.filter(m => !s.chk[d]?.[m.id]);
    if (f.length) a.push('Sem marcação de dose em ' + br_(d) + ': ' + f.map(m => m.n).join(', ') + '.');
  }
  return a;
}
export const Estados = ({s, up, d}) => {
  const r = s.bip[d] || {};
  return html`<div class="flex flex-wrap gap-2">${ESTADOS.map(
    e =>
      html`<button key=${e} class=${'chip ' + (r.estado === e ? 'on' : '')} aria-pressed=${r.estado === e} onClick=${() =>
        up(x => {
          const o = x.bip[d]?.ex ? {} : x.bip[d];
          x.bip[d] = {...o, estado: e};
        })}>${e}</button>`,
  )}</div>`;
};
export function BipCard({s, up, d, go}) {
  const r = s.bip[d];
  return html`<${Card} t="Humor de hoje"><${Estados} s=${s} up=${up} d=${d}/>${r?.ex && html`<p class="text-xs mt-1">Registro de exemplo.</p>`}${alertas(
    s,
    d,
  )
    .slice(0, 1)
    .map(
      a => html`<p key=${a} class="text-sm mt-2 rounded-xl bg-[#FFF0F3] p-2">${a}</p>`,
    )}<button class="chip mt-2" onClick=${() => go('Bipolaridade')}>Abrir monitor</button><//>`;
}
export function Monitor({s, up, d, setD}) {
  const [p, setP] = useState(30),
    [texto, setTexto] = useState(''),
    [msg, setMsg] = useState(''),
    R_ = Recharts,
    r = s.bip[d] || {};
  const set = (k, v) =>
    up(x => {
      const o = x.bip[d]?.ex ? {} : x.bip[d];
      x.bip[d] = {...o, [k]: v};
    });
  const sint = (k, v) => set('sint', {...(r.ex ? {} : r.sint), [k]: v});
  const dias = periodo(d, p),
    regs = dias.map(k => s.bip[k]).filter(Boolean);
  const data = dias.map(k => {
    const x = s.bip[k];
    return {
      dia: k.slice(8) + '/' + k.slice(5, 7),
      humor: x ? (NIVEL[x.estado] ?? null) : null,
      misto: x?.estado === 'Misto' ? 0 : null,
      energia: x?.energia ?? null,
      irrit: x?.irrit ?? null,
      sono: horas(s.sono[k]),
    };
  });
  const grupos = [
      ['Mentais', ranking(regs, MENTAIS)],
      ['Físicos', ranking(regs, FISICOS)],
    ],
    comp = grupos.map(([name, l]) => ({
      name,
      ocorrencias: l.reduce((a, x) => a + x.dias, 0),
      intensidade: l.length
        ? +(l.reduce((a, x) => a + x.int * x.dias, 0) / l.reduce((a, x) => a + x.dias, 0)).toFixed(1)
        : 0,
    }));
  const top = ranking(regs, SINT).slice(0, 6),
    li = byDate(s.blood)
      .filter(x => x.li !== '' && x.li != null)
      .slice(-1)[0];
  const eixo = {tick: {fontSize: 11}},
    dicaT = isM() ? 'click' : 'hover';
  const copiar = async () => {
    const reais = dias.filter(k => s.bip[k] && !s.bip[k].ex),
      R = reais.map(k => s.bip[k]);
    const contagem = l => {
      const o = {};
      l.filter(Boolean).forEach(x => (o[x] = (o[x] || 0) + 1));
      return (
        Object.entries(o)
          .map(([k, v]) => k + ' (' + v + ')')
          .join('; ') || 'nenhum'
      );
    };
    const t = !R.length
      ? 'Sem registros reais neste período (os exemplos não entram no resumo).'
      : [
          'Resumo de humor: ' + br_(dias[0]) + ' a ' + br_(dias[dias.length - 1]),
          'Dias registrados: ' + R.length,
          'Estados: ' + ESTADOS.map(e => e + ' ' + R.filter(x => x.estado === e).length).join(', '),
          'Sentimentos: ' +
            (HUMORES.map(h => [h.n, R.filter(x => x.sentir === h.k).length])
              .filter(x => x[1])
              .map(([n, q]) => n + ' ' + q)
              .join(', ') || 'sem dado'),
          'Pensamentos: ' + contagem(R.flatMap(x => [x.vel, x.pens])),
          'Atividades físicas: ' + contagem(R.flatMap(x => x.ativ || [])),
          'Energia média (1 a 5): ' + um1(R.map(x => x.energia).filter(Boolean)),
          'Irritabilidade média (1 a 5): ' + um1(R.map(x => x.irrit).filter(Boolean)),
          'Sono médio (h): ' +
            um1(
              dias
                .map(k => s.sono[k])
                .filter(n => n && !n.ex)
                .map(horas)
                .filter(x => x != null),
            ),
          'Sintomas mais frequentes: ' +
            (ranking(R, SINT)
              .slice(0, 6)
              .map(x => x.n + ' (' + x.dias + ' dias, intensidade ' + x.int + ')')
              .join('; ') || 'nenhum'),
          'Gatilhos: ' + contagem(R.flatMap(x => x.gat || [])),
          'Dias com fluxo menstrual registrado: ' + dias.filter(k => s.log[k]?.fluxo).length,
          'Último lítio nos exames: ' +
            (li ? li.li + ' em ' + br_(li.date) + (li.liobs ? ' (' + li.liobs + ')' : '') : 'não informado'),
          ...reais.filter(k => s.bip[k].nota).map(k => br_(k) + ': ' + s.bip[k].nota),
        ].join('\n');
    setTexto(t);
    try {
      await navigator.clipboard.writeText(t);
      setMsg('Resumo copiado.');
    } catch (e) {
      setMsg('Selecione o texto abaixo e copie.');
    }
  };
  const nivel = (k, l) =>
    html`<div class="flex flex-wrap gap-1 items-center"><span class="text-sm w-28">${l}</span>${[1, 2, 3, 4, 5].map(n => html`<button key=${n} class=${'chip ' + (r[k] === n ? 'on' : '')} aria-pressed=${r[k] === n} onClick=${() => set(k, n)}>${n}</button>`)}</div>`;
  return html`<div class="space-y-4"><h2 class="text-4xl">Monitor de <i class="text-[#C9184A]">bipolaridade</i></h2>
 <p class="text-sm card">Este registro não dá diagnóstico nem muda remédio. Em risco ou vontade de se machucar: CVV 188 ou SAMU 192. Tremor forte, vômito, diarreia, confusão ou falta de equilíbrio podem ser excesso de lítio: procure urgência.</p>
 ${alertas(s, d).map(a => html`<p key=${a} role="status" class="text-sm rounded-2xl bg-[#FFF0F3] p-3">${a}</p>`)}
 <${CheckIn} key=${d} s=${s} up=${up} d=${d}/>
 <${Card} t=${'Estado e sintomas de ' + br_(d)}>${r.ex && html`<p class="text-xs mb-2">Este dia é um exemplo. Ao marcar algo, ele é substituído pelo seu registro.</p>`}<${Estados} s=${s} up=${up} d=${d}/><div class="space-y-2 my-3">${nivel('irrit', 'Irritabilidade')}</div>
  ${[
    ['Sintomas mentais', MENTAIS],
    ['Sintomas físicos', FISICOS],
  ].map(
    ([tit, g]) =>
      html`<details key=${tit} class="border-t border-[var(--bd)] py-2"><summary class="cursor-pointer font-bold">${tit} (${Object.keys(g).filter(k => r.sint?.[k] > 0).length})</summary>${Object.entries(
        g,
      ).map(([k, n]) => {
        const v = r.sint?.[k] || 0;
        return html`<div key=${k} class="flex flex-wrap gap-2 items-center py-1"><label class="flex gap-2 items-center flex-1 basis-48 text-sm"><input type="checkbox" checked=${v > 0} onChange=${() => sint(k, v ? 0 : 1)}/>${n}</label>${v > 0 && [1, 2, 3].map(i => html`<button key=${i} class=${'chip ' + (v === i ? 'on' : '')} aria-label=${n + ' intensidade ' + i} onClick=${() => sint(k, i)}>${i}</button>`)}</div>`;
      })}</details>`,
  )}
  <p class="text-sm my-1">Gatilhos e contexto</p><div class="flex flex-wrap gap-2">${GAT.map(g => {
    const on = r.gat?.includes(g);
    return html`<button key=${g} class=${'chip text-sm ' + (on ? 'on' : '')} aria-pressed=${!!on} onClick=${() => set('gat', on ? r.gat.filter(y => y !== g) : [...(r.ex ? [] : r.gat || []), g])}>${g}</button>`;
  })}</div><//>
 <div class="flex flex-wrap gap-2">${[7, 30, 90, '2027'].map(
   v =>
     html`<button key=${v} class=${'chip ' + (p === v ? 'on' : '')} onClick=${() => {
       setP(v);
       setTexto('');
     }}>${v === '2027' ? v : v + ' dias'}</button>`,
 )}${
   Object.values(s.bip).some(x => x.ex) &&
   html`<button class="chip ml-auto" onClick=${() =>
     up(x => {
       for (const k in x.bip) if (x.bip[k].ex) delete x.bip[k];
     })}>Apagar exemplos</button>`
 }</div>
 <${Card} t="Humor, energia e irritabilidade"><${R_.ResponsiveContainer} width="100%" height=${260}><${R_.LineChart} data=${data}><${R_.XAxis} dataKey="dia" ...${eixo}/><${R_.YAxis} width=${28} domain=${[-2, 5]} ...${eixo}/><${R_.ReferenceLine} y=${0} stroke="#FFB3C1"/><${R_.Tooltip} trigger=${dicaT}/><${R_.Legend} iconSize=${10} wrapperStyle=${{fontSize: 12}}/>${[
   ['humor', 'Humor', '#C9184A'],
   ['misto', 'Misto', '#590D22'],
   ['energia', 'Energia', '#FF4D6D'],
   ['irrit', 'Irritabilidade', '#FFB3C1'],
 ].map(([k, n, c]) =>
   h(R_.Line, {key: k, dataKey: k, name: n, stroke: c, strokeWidth: 2.5, dot: {r: 3}}),
 )}<//><//><p class="text-xs">Humor: -2 depressão, 0 estável, 1 hipomania, 2 mania. Misto aparece à parte.</p><//>
 <div class="grid lg:grid-cols-2 gap-4 items-start"><${Card} t="Mentais × físicos"><${R_.ResponsiveContainer} width="100%" height=${220}><${R_.BarChart} data=${comp}><${R_.XAxis} dataKey="name"/><${R_.YAxis} width=${28}/><${R_.Tooltip} trigger=${dicaT}/><${R_.Legend}/><${R_.Bar} dataKey="ocorrencias" name="Ocorrências" fill="#C9184A" radius=${8}/><${R_.Bar} dataKey="intensidade" name="Intensidade média" fill="#FFB3C1" radius=${8}/><//><//><//>
  <${Card} t="Principais sintomas">${!top.length && html`<p>Sem sintomas no período.</p>`}${top.map(x => html`<div key=${x.k} class="mb-2"><p class="flex justify-between text-sm"><span>${x.n}</span><span>${x.dias} dias · ${x.int}</span></p><div class="h-2 rounded-full bg-[#C9184A]" style=${{width: (x.dias / top[0].dias) * 100 + '%'}}></div></div>`)}<//>
  <${Card} t="Sono no período"><${R_.ResponsiveContainer} width="100%" height=${200}><${R_.BarChart} data=${data}><${R_.XAxis} dataKey="dia" ...${eixo}/><${R_.YAxis} width=${28} domain=${[0, 12]}/><${R_.Tooltip} trigger=${dicaT}/><${R_.Bar} dataKey="sono" name="Horas" fill="#FF4D6D" radius=${6}/><//><//>${ESTADOS.map(
    e => {
      const v = dias
        .filter(k => s.bip[k]?.estado === e)
        .map(k => horas(s.sono[k]))
        .filter(x => x != null);
      return v.length > 0 && html`<p key=${e} class="text-sm">${e}: ${um1(v)} h</p>`;
    },
  )}<//>
  <${Card} t="Ciclo e lítio"><p class="text-sm">Dia ${phase(s, d).n} do ciclo, fase estimada: ${phase(s, d).nome}.</p><p class="text-sm">Dias com fluxo registrado no período: ${dias.filter(k => s.log[k]?.fluxo).length}.</p><p class="text-sm mt-2">Último lítio: ${li ? li.li + ' em ' + br_(li.date) : 'nenhum valor nos exames'}.</p>${li?.liobs && html`<p class="text-sm">${li.liobs}</p>`}<//></div>
 <${Card} t="Resumo para consulta"><button class="btn" onClick=${copiar}>Copiar resumo para o psiquiatra</button><p role="status" class="text-sm">${msg}</p>${texto && html`<textarea class="in w-full mt-2" rows="10" readOnly value=${texto}></textarea>`}<//></div>`;
}

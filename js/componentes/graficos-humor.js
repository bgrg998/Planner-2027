// Gráficos do check-in: humor, energia, sono e atividades.
import {add} from '../base/datas.js';
import {html, useEffect, useState} from '../base/react.js';
import {horas} from '../dados/calculos.js';
import {HUMORES, Polvo, humorDe} from './polvo.js';

export const ENERGIAS = ['Muito baixa', 'Baixa', 'Normal', 'Ativa', 'Muito ativa'];
const diaMes = k => k.slice(8) + '/' + k.slice(5, 7),
  emHoras = x => x.toFixed(1).replace('.', ',') + ' h';

// eixo = [[valor, texto ou desenho]]. dica(dia) = linhas da caixinha que aparece ao passar o mouse ou tocar.
function GrafDias({dias, val, min, max, h = 190, barra, cor = '#C9184A', eixo, dica, faixa, marca, nome}) {
  const ref = React.useRef(null),
    [W, setW] = useState(600),
    [visto, setVisto] = useState(null);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setW(Math.max(220, e.contentRect.width)));
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  const L = 42,
    T = 14,
    B = 34,
    n = dias.length,
    at = visto != null && visto < n ? visto : null,
    passo = (W - L - 10) / n,
    x = i => L + (i + 0.5) * passo,
    y = v => T + (1 - (v - min) / (max - min)) * (h - T - B),
    pts = dias.map((k, i) => [i, val(k)]).filter(p => p[1] != null),
    cada = Math.max(1, Math.ceil(n / (W < 420 ? 4 : 7)));
  const linha = pts
    .map(([i, v], j) => {
      if (!j) return `M${x(i)} ${y(v)}`;
      const [a, b] = pts[j - 1],
        meio = (x(a) + x(i)) / 2;
      return `C${meio} ${y(b)} ${meio} ${y(v)} ${x(i)} ${y(v)}`;
    })
    .join(' ');
  const acha = e => {
    const i = Math.floor((e.clientX - ref.current.getBoundingClientRect().left - L) / passo);
    setVisto(i >= 0 && i < n ? i : null);
  };
  const coluna = ([i, v]) => {
    const l = Math.min(20, passo - 2),
      a = h - B - y(Math.min(v, max)),
      r = Math.min(4, l / 2, a);
    return html`<path key=${dias[i]} class="ck-coluna" style=${{'--i': i % 31, opacity: at == null || at === i ? 1 : 0.45}} d=${`M${x(i) - l / 2} ${h - B} v${r - a} q0 ${-r} ${r} ${-r} h${l - 2 * r} q${r} 0 ${r} ${r} v${a - r} Z`} fill=${cor}/>`;
  };
  return html`<div class="ck-graf" ref=${ref} onPointerMove=${acha} onPointerDown=${acha} onPointerLeave=${() => setVisto(null)}><svg width=${W} height=${h} role="img" aria-label=${nome}>
  ${faixa && html`<rect x=${L} y=${y(faixa[1])} width=${W - L - 10} height=${Math.max(0, y(faixa[0]) - y(faixa[1]))} fill="#FFE3E9"/>`}
  ${eixo.map(([v, el]) => html`<g key=${v}><line x1=${L} x2=${W - 10} y1=${y(v)} y2=${y(v)} stroke="#F6E3E8"/>${typeof el === 'string' ? html`<text x=${L - 8} y=${y(v) + 4} textAnchor="end">${el}</text>` : html`<g transform=${`translate(${L - 38} ${y(v) - 15})`}>${el}</g>`}</g>`)}
  ${at != null && html`<line x1=${x(at)} x2=${x(at)} y1=${T - 6} y2=${h - B} stroke="#B56576" strokeDasharray="3 3"/>`}
  ${barra ? pts.map(coluna) : html`<path key=${n + '-' + pts.length} class="ck-linha" pathLength="1" d=${linha} stroke=${cor}/>${pts.length < 32 && pts.map(([i, v], j) => html`<circle key=${dias[i]} class="ck-ponto" style=${{'--i': j}} cx=${x(i)} cy=${y(v)} r=${at === i ? 6 : 4} fill=${cor} stroke="#fff" strokeWidth="2"/>`)}`}
  ${marca && dias.map((k, i) => marca(k) && html`<path key=${k} d=${`M${x(i)} ${T - 8} l5 6 l-5 6 l-5 -6 Z`} fill="#4A2A33"/>`)}
  ${dias.map((k, i) => i % cada === 0 && html`<text key=${k} x=${x(i)} y=${h - 6} textAnchor="middle">${diaMes(k)}</text>`)}</svg>
  ${!pts.length && html`<p class="ck-vazio">Ainda sem registros neste período.</p>`}${at != null && html`<div class="ck-dica" style=${{left: Math.min(W - 170, Math.max(0, x(at) - 85)) + 'px'}}><b>${diaMes(dias[at])}</b>${dica(dias[at]).map(t => html`<span key=${t}>${t}</span>`)}</div>`}</div>`;
}
export function GraficosHumor({s, d}) {
  const [n, setN] = useState(30),
    dias = Array.from({length: n}, (_, i) => add(d, i - n + 1)),
    reg = k => (s.bip[k] && !s.bip[k].ex ? s.bip[k] : {}),
    humor = k => humorDe(reg(k).sentir)?.v ?? null,
    energia = k => reg(k).energia ?? null,
    sono = k => (s.sono[k]?.ex ? null : horas(s.sono[k])),
    raiva = k => reg(k).sentir === 'raiva';
  const dica = k =>
    [
      humorDe(reg(k).sentir) ? 'Humor: ' + humorDe(reg(k).sentir).n : 'Sem humor registrado',
      energia(k) && 'Energia: ' + ENERGIAS[energia(k) - 1],
      sono(k) != null && 'Sono: ' + emHoras(sono(k)),
      reg(k).ativ?.join(', '),
    ].filter(Boolean);
  const conta = {};
  dias.forEach(k => (reg(k).ativ || []).forEach(a => (conta[a] = (conta[a] || 0) + 1)));
  const ativ = Object.entries(conta).sort((a, b) => b[1] - a[1]),
    cheios = [...dias].reverse().filter(k => reg(k).sentir || energia(k) || sono(k) != null || reg(k).ativ?.length);
  return html`<div class="ck-graficos"><div class="ck-filtro"><h3>Seus gráficos</h3><div class="cal-seg">${[7, 30, 90].map(v => html`<button key=${v} aria-pressed=${n === v} onClick=${() => setN(v)}>${v} dias</button>`)}</div></div>
  <section class="card ck-largo"><h4>Humor</h4><${GrafDias} nome="Humor por dia" dias=${dias} val=${humor} min=${1} max=${5} h=${240} eixo=${HUMORES.filter(x => x.v).map(x => [x.v, html`<${Polvo} k=${x.k} tam=${30}/>`])} dica=${dica} marca=${raiva}/>${dias.some(raiva) && html`<p class="ck-leg">◆ dia com raiva</p>`}</section>
  <section class="card"><h4>Energia</h4><${GrafDias} nome="Energia por dia" dias=${dias} val=${energia} min=${1} max=${5} cor="#FF4D6D" eixo=${[[1, 'baixa'], [3, 'normal'], [5, 'alta']]} dica=${dica}/></section>
  <section class="card"><h4>Sono</h4><${GrafDias} nome="Horas de sono por dia" dias=${dias} val=${sono} min=${0} max=${12} barra=${true} cor="#A4133C" eixo=${[[0, '0 h'], [4, '4 h'], [8, '8 h'], [12, '12 h']]} faixa=${[+s.metaSono.min || 7, +s.metaSono.max || 8]} dica=${dica}/><p class="ck-leg">Faixa rosa: sua meta de sono</p></section>
  <section class="card ck-largo"><h4>Atividades físicas</h4>${!ativ.length && html`<p class="text-sm">Ainda sem registros neste período.</p>`}${ativ.map(([a, v], i) => html`<div key=${a} class="ck-barra"><span>${a}</span><div><i style=${{width: (v / ativ[0][1]) * 100 + '%', '--i': i}}></i></div><b>${v} ${v === 1 ? 'dia' : 'dias'}</b></div>`)}
  <details class="ck-tabela"><summary>Ver em tabela</summary><div><table><thead><tr>${['Dia', 'Humor', 'Energia', 'Sono', 'Atividades'].map(t => html`<th key=${t}>${t}</th>`)}</tr></thead><tbody>${cheios.map(k => html`<tr key=${k}><td>${diaMes(k)}</td><td>${humorDe(reg(k).sentir)?.n || '–'}</td><td>${ENERGIAS[energia(k) - 1] || '–'}</td><td>${sono(k) != null ? emHoras(sono(k)) : '–'}</td><td>${reg(k).ativ?.join(', ') || '–'}</td></tr>`)}</tbody></table></div></details></section></div>`;
}

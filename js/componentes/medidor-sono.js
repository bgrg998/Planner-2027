// Medidor de sono: a noite das 18h às 12h, com a lua (deitei) e o sol (acordei) para arrastar.
import {hm, min} from '../base/datas.js';
import {html, useEffect, useState} from '../base/react.js';
import {I} from './basicos.js';

const NOITE = 1080, // minutos entre 18h e 12h
  PASSO = 15,
  MEIO_X = 160,
  MEIO_Y = 162;
export const sonoMin = (deitou, acordou) =>
  deitou && acordou ? (min(acordou) - min(deitou) + 1440) % 1440 : null;
export const sonoTexto = m => Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0');
const sonoFrase = (m, a, b) => {
  const meta = a / 60 + ' a ' + b / 60 + 'h';
  if (m >= a && m <= b) return 'Na meta: ' + meta;
  return (m < a - 60 ? 'Noite curta' : m < a ? 'Quase lá' : 'Acima da meta') + ' · meta ' + meta;
};
// Lugar no arco, de 0 (18h) a 1080 (12h). Hora fora da faixa, à tarde, fica na ponta mais perto.
const sonoLugar = h => {
  const p = (min(h) + 360) % 1440;
  return p <= NOITE ? p : p > 1260 ? 0 : NOITE;
};
const sonoHora = p => hm((Math.round(p / PASSO) * PASSO + NOITE) % 1440);
const sonoPonto = (p, r) => {
  const ang = (Math.PI * p) / NOITE;
  return [MEIO_X - r * Math.cos(ang), MEIO_Y - r * Math.sin(ang)];
};
// Desliza até o lugar novo; durante o arrasto acompanha a mão
function useDesliza(alvo, direto) {
  const [v, setV] = useState(0),
    atual = React.useRef(0);
  useEffect(() => {
    const poe = x => {
      atual.current = x;
      setV(x);
    };
    if (direto || matchMedia('(prefers-reduced-motion: reduce)').matches) return poe(alvo);
    const de = atual.current,
      dist = alvo - de,
      t0 = performance.now(),
      tempo = Math.min(1100, 260 + Math.abs(dist) * 2);
    if (!dist) return;
    let q = requestAnimationFrame(function passo(t) {
      const x = Math.min(1, Math.max(0, (t - t0) / tempo));
      poe(x === 1 ? alvo : de + dist * (1 + 1.9 * (x - 1) ** 3 + 0.9 * (x - 1) ** 2));
      if (x < 1) q = requestAnimationFrame(passo);
    });
    return () => cancelAnimationFrame(q);
  }, [alvo, direto]);
  return v;
}

// metaMin e metaMax em minutos. grava recebe {deitou, acordou}.
export function MedidorSono({deitou, acordou, metaMin, metaMax, grava}) {
  const svg = React.useRef(null),
    solta = React.useRef(null),
    [mao, setMao] = useState(null);
  const ini = deitou || '23:00', // dia vazio: a lua começa nas 23h e o sol nas 7h
    fim = acordou || '07:00',
    lua = sonoLugar(ini),
    sol = sonoLugar(fim);
  // No celular, tocar na lua ou no sol arrasta em vez de rolar a página
  useEffect(() => {
    const el = svg.current,
      f = e => e.target.closest('.sono-alca') && e.cancelable && e.preventDefault();
    el.addEventListener('touchstart', f, {passive: false});
    return () => {
      el.removeEventListener('touchstart', f);
      solta.current?.();
    };
  }, []);
  const muda = (quem, p) => grava({deitou: ini, acordou: fim, [quem]: sonoHora(p)});
  const pega = (ev, quem) => {
    if (ev.button) return;
    ev.preventDefault();
    solta.current?.();
    let p = null;
    const move = e => {
      const c = svg.current.getBoundingClientRect(),
        x = ((e.clientX - c.left) / c.width) * 320 - MEIO_X,
        y = MEIO_Y - ((e.clientY - c.top) / c.height) * 178,
        novo = y <= 0 ? (x < 0 ? 0 : NOITE) : NOITE * (1 - Math.atan2(y, x) / Math.PI);
      p = quem === 'deitou' ? Math.max(0, Math.min(novo, sol - PASSO)) : Math.min(NOITE, Math.max(novo, lua + PASSO));
      setMao({quem, p});
    };
    const limpa = () => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', larga);
      removeEventListener('pointercancel', cancela);
      solta.current = null;
    };
    const cancela = () => {
      limpa();
      setMao(null);
    };
    const larga = () => {
      cancela();
      if (p != null) muda(quem, p); // só um toque, sem arrastar, não muda nada
    };
    addEventListener('pointermove', move);
    addEventListener('pointerup', larga);
    addEventListener('pointercancel', cancela);
    solta.current = limpa;
  };
  const tecla = (ev, quem) => {
    const n = {ArrowRight: PASSO, ArrowUp: PASSO, ArrowLeft: -PASSO, ArrowDown: -PASSO}[ev.key];
    if (!n) return;
    ev.preventDefault();
    const p = (quem === 'deitou' ? lua : sol) + n;
    if (p >= 0 && p <= NOITE && (quem === 'deitou' ? p < sol : p > lua)) muda(quem, p);
  };
  const na = quem => mao?.quem === quem,
    pl = useDesliza(na('deitou') ? mao.p : lua, !!mao),
    ps = useDesliza(na('acordou') ? mao.p : sol, !!mao),
    m = sonoMin(
      na('deitou') ? sonoHora(mao.p) : mao ? ini : deitou,
      na('acordou') ? sonoHora(mao.p) : mao ? fim : acordou,
    );
  const alca = (quem, p, icone, nome, valor) => {
    const [x, y] = sonoPonto(p, 124);
    return html`<g class="sono-alca" role="slider" tabIndex="0" aria-label=${nome} aria-valuemin="0" aria-valuemax=${NOITE} aria-valuenow=${Math.round(p)} aria-valuetext=${valor || 'sem registro'} onPointerDown=${ev => pega(ev, quem)} onKeyDown=${ev => tecla(ev, quem)}><circle cx=${x} cy=${y} r="26" fill="transparent"/><circle class="sono-bola" cx=${x} cy=${y} r="17" fill="#fff"/><g transform=${`translate(${x - 9} ${y - 9})`} color="#C9184A" pointerEvents="none"><${I} n=${icone} s=${18}/></g></g>`;
  };
  return html`<div class="sono-noite">${[
    [12, 20],
    [22, 9],
    [38, 16],
    [55, 8],
    [70, 18],
    [30, 38],
    [86, 12],
  ].map(([x, y], i) => html`<i key=${i} class="sono-estrela" style=${{left: x + '%', top: y + '%', animationDelay: i * 0.45 + 's'}}></i>`)}<div class="relative"><svg ref=${svg} viewBox="0 0 320 178" class=${'block w-full ' + (mao ? 'sono-pegou' : '')}>
  ${Array.from({length: 73}, (_, i) => {
    const p = i * 15,
      on = m != null && p >= pl - 1 && p <= ps + 1,
      [x1, y1] = sonoPonto(p, 112),
      [x2, y2] = sonoPonto(p, i % 24 ? 136 : 140);
    return html`<line key=${i} x1=${x1} y1=${y1} x2=${x2} y2=${y2} stroke="#fff" strokeOpacity=${on ? 1 : 0.28} strokeWidth="3" strokeLinecap="round"/>`;
  })}
  ${['18h', '0h', '6h', '12h'].map((t, i) => {
    const [x, y] = sonoPonto(i * 360, 95);
    return html`<text key=${t} x=${x} y=${y + 4} textAnchor="middle" fontSize="11" fill="#fff">${t}</text>`;
  })}
  ${alca('deitou', pl, 'Moon', 'Hora de deitar', deitou)}${alca('acordou', ps, 'Sun', 'Hora de acordar', acordou)}</svg>
  <p data-sono-total class="sono-total serif">${m == null ? '–h––' : sonoTexto(m)}</p></div><p class="text-sm text-center">${m == null ? 'Arraste a lua e o sol' : sonoFrase(m, metaMin, metaMax)}</p></div>`;
}

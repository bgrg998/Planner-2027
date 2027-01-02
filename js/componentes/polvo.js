// Polvinho do check-in: muda de rosto, de postura e de movimento conforme o humor e a energia.
import {html} from '../base/react.js';

// v = nível no gráfico, de 1 a 5 (raiva fica fora da linha). c = cor do humor nos gráficos.
export const HUMORES = [
  {k: 'raiva', n: 'Com raiva', v: null, c: '#4A2A33'},
  {k: 'mtriste', n: 'Muito triste', v: 1, c: '#590D22'},
  {k: 'triste', n: 'Triste', v: 2, c: '#911238'},
  {k: 'normal', n: 'Normal', v: 3, c: '#C9184A'},
  {k: 'feliz', n: 'Feliz', v: 4, c: '#F4557A'},
  {k: 'mfeliz', n: 'Muito feliz', v: 5, c: '#FF97AA'},
];
export const humorDe = k => HUMORES.find(x => x.k === k);
const TINTA_ROSTO = '#3B0A1A';
// Só o lado esquerdo é desenhado; o direito é o mesmo desenho, espelhado.
const LADOS = [1, -1];
const espelha = l => (l < 0 ? 'scale(-1 1)' : undefined);

function RostoPolvo({k, dorme, sono}) {
  const st = {stroke: TINTA_ROSTO, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none'};
  const olho = l => {
    if (dorme || k === 'mfeliz') return html`<path d=${dorme ? 'M-7 0 Q0 7 7 0' : 'M-7 3 Q0 -7 7 3'} style=${{...st, strokeWidth: 3}}/>`;
    const d = k === 'raiva' ? 'M-7 -6 L7 1 C7 7 4 9 0 9 C-5 9 -7 3 -7 -6 Z' : k === 'triste' || sono ? (k === 'triste' || k === 'mtriste' ? 'M-7 2 L5 -7 C8 -3 7 9 0 9 C-5 9 -7 6 -7 2 Z' : 'M-7 0 H7 C7 6 4 9 0 9 C-4 9 -7 6 -7 0 Z') : 'M0 -9 C4 -9 7 -5 7 0 C7 5 4 9 0 9 C-4 9 -7 5 -7 0 C-7 -5 -4 -9 0 -9 Z';
    const baixo = k === 'raiva' || k === 'triste' || sono;
    return html`<path d=${d} fill=${TINTA_ROSTO}/><circle cx=${2 * l} cy=${baixo ? 2.5 : -3} r="2.6" fill="#fff"/><circle cx=${-2.4 * l} cy=${baixo ? 5.8 : 3.6} r="1.3" fill="#FF9DB0"/>${k === 'mtriste' && html`<path d="M-6 6 Q0 11 6 6" stroke="#FFE3EA" strokeWidth="2.2" fill="none" strokeLinecap="round"/>`}`;
  };
  const boca = {raiva: html`<path d="M-7 3 Q0 -4 7 3" style=${st}/>`, mtriste: html`<path d="M-7 4 Q-3.5 -3 0 0 Q3.5 -3 7 4" style=${st}/>`, triste: html`<path d="M-5 3 Q0 -2 5 3" style=${st}/>`, normal: html`<path d="M-4.5 1 H4.5" style=${st}/>`, feliz: html`<path d="M-6 0 Q0 6.5 6 0" style=${st}/>`, mfeliz: html`<path d="M-10 -2 Q0 0 10 -2 Q9 12 0 12 Q-9 12 -10 -2 Z" fill=${TINTA_ROSTO}/><path d="M-6 8 Q0 3 6 8 Q3 12 0 12 Q-3 12 -6 8 Z" fill="#FF6B88"/>`}[k];
  const testa = {raiva: 'M-9 -13 L6 -6', triste: 'M-8 -8 L4 -15', mtriste: 'M-9 -10 L4 -17'}[k];
  return html`<g transform="translate(0 -14)">${LADOS.map(l => html`<g key=${l} transform=${espelha(l)}><g transform="translate(-17 0)"><g class="pv-pisca">${olho(l)}</g>${testa && !dorme && html`<path d=${testa} style=${st}/>`}</g><ellipse cx="-24" cy="11" rx="5" ry="3" fill="#FF2F5B" opacity=${k === 'raiva' ? 0.75 : 0.42}/>${k === 'mtriste' && !dorme && html`<path class="pv-lagrima" style=${{'--i': l + 1}} d="M-18 9 q6 8 0 12 q-6 -4 0 -12" fill="#fff" stroke="#F9B5C3" strokeWidth="1"/>`}</g>`)}<g transform="translate(0 13)">${boca}</g></g>`;
}
const bracoAlto = g => html`<path d="M-24 4 C-36 10 -44 2 -43 -9 C-42 -19 -56 -20 -58 -9 C-61 12 -46 32 -18 32 Z" fill=${g}/><path d="M-57 -8 C-59 10 -46 28 -28 30" stroke="#FFD0DA" strokeWidth="5" strokeDasharray="0 5.2" strokeLinecap="round" fill="none"/>`;
const bracoSolto = g => html`<path d="M-22 12 C-29 30 -42 31 -44 18 C-45 9 -56 10 -56 21 C-56 39 -40 48 -18 45 Z" fill=${g}/><path d="M-55 20 C-55 37 -40 46 -22 44" stroke="#FFD0DA" strokeWidth="5" strokeDasharray="0 5.2" strokeLinecap="round" fill="none"/>`;
const corpoPolvo = g => html`<path d="M0 -56 C23 -56 39 -40 39 -16 C39 0 30 8 29 20 C32 34 28 47 14 47 C5 47 0 41 0 34 C0 41 -5 47 -14 47 C-28 47 -32 34 -29 20 C-30 8 -39 0 -39 -16 C-39 -40 -23 -56 0 -56 Z" fill=${g}/>${LADOS.map(l => html`<g key=${l} transform=${espelha(l)}><path d="M-21 15 C-29 14 -30 30 -26 38 C-22 46 -11 48 -4 44 C-14 40 -17 33 -15 23 C-15 18 -17 15 -21 15 Z" fill="#FFE0E7"/>${[[-22, 22], [-23, 30], [-19, 37], [-12, 42]].map(([x, y]) => html`<circle key=${x + y} cx=${x} cy=${y} r="1.8" fill="#FF8AA3"/>`)}</g>`)}`;
const maoPolvo = ([x, y]) => LADOS.map(l => html`<g key=${l} transform=${espelha(l)}><circle cx=${-x} cy=${y} r="7" fill="#F65F84" stroke="#FFE0E7" strokeWidth="2"/></g>`);

// pose: 'treina', 'dorme' ou 'le'. energia: 1 a 5. Com energia baixa os olhos pesam; com a máxima, ele brilha.
export function Polvo({k, pose, energia, tam = 60}) {
  const hm = humorDe(k) ? k : 'normal',
    id = 'pv' + React.useId().replace(/:/g, ''),
    tinta = `url(#${id})`,
    dorme = pose === 'dorme',
    alto = !pose && (hm === 'mfeliz' || (hm === 'feliz' && energia >= 4)),
    caido = !pose && (hm === 'triste' || hm === 'mtriste');
  return html`<svg class=${`pv pv-${hm}${pose ? ' pv-' + pose : ''}${energia ? ' pv-e' + energia : ''}`} width=${tam} height=${tam} viewBox="-62 -62 124 116" aria-hidden="true"><defs><linearGradient id=${id} gradientUnits="userSpaceOnUse" x1="-14" y1="-56" x2="12" y2="48"><stop offset="0" stopColor="#FF8AA3"/><stop offset=".55" stopColor="#F43F6B"/><stop offset="1" stopColor="#C9184A"/></linearGradient></defs>
  ${dorme && html`<g><rect x="-52" y="-46" width="104" height="72" rx="18" fill="#FFF0F3" stroke="#F3C6D0" strokeWidth="2" transform="rotate(-4)"/>${[[-50, -40], [52, -46], [-48, 29], [53, 22]].map(([x, y]) => html`<circle key=${x + y} cx=${x} cy=${y} r="4.5" fill="#F3C6D0"/>`)}</g>`}
  <g class="pv-corpo">${LADOS.map(l => html`<g key=${l} transform=${espelha(l)}><g transform=${caido ? 'rotate(-16 -36 16)' : undefined}><g class="pv-braco">${(alto ? bracoAlto : bracoSolto)(tinta)}</g></g></g>`)}${corpoPolvo(tinta)}<ellipse cx="-19" cy="-39" rx="9" ry="4.6" transform="rotate(-38 -19 -39)" fill="#fff" opacity=".6"/><circle cx="-7" cy="-48" r="2.4" fill="#fff" opacity=".6"/><${RostoPolvo} k=${hm} dorme=${dorme} sono=${energia > 0 && energia <= 2}/>
  ${pose === 'le' && html`<g class="pv-livro"><path d="M0 24 L-25 18 V41 L0 47 L25 41 V18 Z" fill="#7D1230"/><path d="M0 26 L-21 21 V38 L0 43 L21 38 V21 Z" fill="#FFF5F7"/>${[26, 31, 36].map(y => html`<path key=${y} d=${`M-16 ${y - 1} L-5 ${y + 1.5} M16 ${y - 1} L5 ${y + 1.5}`} stroke="#F3C6D0" strokeWidth="1.5"/>`)}<path class="pv-folha" d="M0 26 L21 21 V38 L0 43 Z" fill="#FFD6DE"/>${maoPolvo([26, 32])}</g>`}
  ${pose === 'treina' && html`<g class="pv-peso"><path d="M-30 31 H30" stroke="#8A5563" strokeWidth="4.5"/>${LADOS.map(l => html`<g key=${l} transform=${espelha(l)}><rect x="-38" y="19" width="9" height="24" rx="3.5" fill="#3B0A1A"/><rect x="-44" y="23" width="7" height="16" rx="3" fill="#590D22"/></g>`)}${maoPolvo([15, 31])}</g>`}</g>
  ${hm === 'raiva' && !pose && LADOS.map(l => html`<g key=${l} transform=${espelha(l)}><path class="pv-fumaca" d="M-34 -46 q-8 -4 -3 -11" stroke="#B56576" strokeWidth="3" strokeLinecap="round" fill="none"/></g>`)}
  ${(hm === 'mfeliz' || energia === 5) && !dorme && [[-52, -38], [50, -44], [-54, -6]].map(([x, y], i) => html`<path key=${x} class="pv-brilho" style=${{'--i': i}} d=${`M${x} ${y - 7} q1 6 7 7 q-6 1 -7 7 q-1 -6 -7 -7 q6 -1 7 -7`} fill="#FF4D6D"/>`)}
  ${dorme && [0, 1, 2].map(i => html`<text key=${i} class="pv-z" style=${{'--i': i}} x=${34 + i * 7} y=${-38 - i * 7} fontSize=${11 + i * 4} fontWeight="700" fill="#590D22">z</text>`)}</svg>`;
}

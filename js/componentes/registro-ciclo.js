// Registro do dia na aba Ciclo: menstruação, sintomas, emoções e saúde. Cada toque já fica salvo.
import {dt} from '../base/datas.js';
import {html, useEffect, useState} from '../base/react.js';
import {CC_EMOCOES, CC_SINTOMAS} from '../dados/listas-ciclo.js';
import {I} from './basicos.js';

const CC_DE = {sin: CC_SINTOMAS, emo: CC_EMOCOES},
  CC_PRE = {sin: ['Ansiedade', 'Inchaço', 'Cólica', 'Dor no pescoço'], emo: ['Ansiosa', 'Alegre', 'Inspirada', 'Satisfeita']},
  ccFig = (c, n) => CC_DE[c].flatMap(g => g[1]).find(x => x[0] === n)?.[1] || '•';
const CcGota = ({x, y, k, i}) => html`<g transform=${`translate(${x} ${y}) scale(${k})`}><path class="cc-gota" style=${{'--i': i}} d="M0 -10 C5 -3 8 1 8 5 A8 8 0 0 1 -8 5 C-8 1 -5 -3 0 -10Z" fill="#E5335F"/></g>`;
const CcFluxo = ({n}) => html`<svg width="30" height="30" viewBox="-20 -20 40 40" aria-hidden="true">${[[0, 0, 1], [11, -9, 0.5], [-11, -8, 0.5], [9, 11, 0.45]].slice(0, n).map((g, i) => html`<${CcGota} key=${i} i=${i} x=${g[0]} y=${g[1]} k=${g[2]}/>`)}</svg>`;
const CcPilha = ({n}) => html`<svg class="cc-pilha" width="32" height="20" viewBox="0 0 32 20" aria-hidden="true"><rect x="1.5" y="2" width="25" height="16" rx="5" fill="#fff" stroke="#E5A9B8" strokeWidth="2"/><rect x="28" y="7" width="3" height="6" rx="1.5" fill="#E5A9B8"/><rect class="carga" x="4.5" y="5" width=${[5, 10, 19, 19][n]} height="10" rx="2.5" fill=${['#590D22', '#F4557A', '#C9184A', '#C9184A'][n]}/>${n === 3 && html`<path d="M16 3 L10 11 H14 L12 17 L19 9 H15Z" fill="#fff"/>`}</svg>`;
const CcTeste = ({n}) => html`<svg width="34" height="20" viewBox="0 0 34 20" aria-hidden="true"><rect x="1" y="1" width="32" height="18" rx="6" fill="#fff" stroke="#E5A9B8" strokeWidth="2"/>${(n > 1 ? [13, 21] : [21]).map((x, i) => html`<rect key=${x} class="cc-risco" style=${{'--i': i}} x=${x - 1.5} y="4" width="3" height="12" rx="1.5" fill="#C9184A"/>`)}</svg>`;
// Desenho simples para o autoexame: um círculo e a marca de cada sinal
const CC_MAMA = [['Está tudo bem', ''], ['Inchaço', 'M0 -17V-11M0 17V11M-17 0H-11M17 0H11'], ['Caroço', 'M7 -8h.1'], ['Ondulação', 'M4 9q3 -4 5 0t4 -2'], ['Vermelhidão da pele', 'cor'], ['Mamilo com rachaduras', 'M-4 -4L4 4M4 -4L-4 4'], ['Dor', 'M-14 -12l5 4M14 -12l-5 4M-14 12l5 -4M14 12l-5 -4'], ['Secreção no mamilo', 'M0 6v7']];
const CcMama = ({m}) => html`<svg width="30" height="30" viewBox="-20 -20 40 40" aria-hidden="true"><circle r="15" fill=${m === 'cor' ? '#FF7D97' : '#FFD9E1'} stroke="#fff" strokeWidth="2"/><circle r="3.2" fill="#F4557A"/>${m && m !== 'cor' && html`<path d=${m} stroke="#A4133C" strokeWidth=${m === 'M7 -8h.1' ? 8 : 2.6} strokeLinecap="round" fill="none"/>`}</svg>`;
const CcPil = ({on, fn, fig, n}) => html`<button class="cc-pil" aria-pressed=${!!on} onClick=${fn}><i>${fig}</i>${n}</button>`;
const CcFigura = ({on, fn, fig, n}) => html`<button class="cc-fig" aria-pressed=${!!on} onClick=${fn}><span>${fig}</span><small>${n}</small></button>`;
const CcBloco = ({t, children}) => html`<section class="cc-bloco"><h4>${t}</h4>${children}</section>`;

function useRegistro({s, up, d}) {
  const L = s.log[d] || {},
    poe = (k, v) => up(x => { x.log[d] = {...x.log[d], [k]: v}; }),
    um = (k, v) => poe(k, L[k] === v ? '' : v),
    liga = (k, n) => poe(k, (L[k] || []).includes(n) ? L[k].filter(y => y !== n) : [...(L[k] || []), n]),
    tem = (k, n) => (L[k] || []).includes(n);
  return {L, poe, um, liga, tem};
}
function CcCatalogo({s, up, d, c}) {
  const {L, liga, tem, poe} = useRegistro({s, up, d});
  return html`${c === 'sin' && s.syms.length > 0 && html`<div class="cc-grupo"><h5>Minha lista</h5><div class="cc-pils">${s.syms.filter(x => x.n).map(x => html`<${CcPil} key=${x.id} n=${x.n} fig="♥" on=${L['s' + x.id]} fn=${() => poe('s' + x.id, !L['s' + x.id])}/>`)}</div></div>`}${CC_DE[c].map(([g, l]) => html`<div key=${g} class="cc-grupo">${g && html`<h5>${g}</h5>`}<div class="cc-figs">${l.map(([n, f]) => html`<${CcFigura} key=${n} n=${n} fig=${f} on=${tem(c, n)} fn=${() => liga(c, n)}/>`)}</div></div>`)}`;
}
// Mostra os usados por último, e sempre os que já estão marcados no dia
function CcRecentes({s, up, d, c, mais}) {
  const {L, poe, liga, tem} = useRegistro({s, up, d}),
    meus = c === 'sin' ? s.syms.filter(x => x.n && L['s' + x.id]) : [],
    [base] = useState(() => [...new Set([...Object.keys(s.log).sort().reverse().flatMap(k => s.log[k][c] || []), ...CC_PRE[c]])].slice(0, 8)),
    l = [...base, ...(L[c] || []).filter(n => !base.includes(n))];
  return html`<div class="cc-figs">${l.map(n => html`<${CcFigura} key=${n} n=${n} fig=${ccFig(c, n)} on=${tem(c, n)} fn=${() => liga(c, n)}/>`)}</div>${meus.length > 0 && html`<div class="cc-pils cc-meus">${meus.map(x => html`<${CcPil} key=${x.id} n=${x.n} fig="♥" on=${true} fn=${() => poe('s' + x.id, false)}/>`)}</div>`}<button class="cc-mais" onClick=${() => mais(c)}>Ver todos</button>`;
}
export function RegistroCiclo({s, up, d, grupo, mais}) {
  const {L, poe, um, liga, tem} = useRegistro({s, up, d}), v = +L.vezes || 0;
  // Começo muda a data de início do ciclo; Final muda os dias de fluxo. Desmarcar volta ao valor anterior.
  const marcados = (x, ate) => Object.keys(x.log).filter(k => x.log[k].ini && k <= ate).sort();
  const comeco = () =>
    up(x => {
      const on = !x.log[d]?.ini,
        c = x.cyc;
      x.log[d] = {...x.log[d], ini: on};
      if (on) {
        // Anotar um ciclo antigo não troca o início do ciclo atual
        if (d < c.start && x.log[c.start]?.ini) return;
        c.antes = c.start;
        c.start = d;
      } else if (c.start === d) c.start = marcados(x, '9').pop() || c.antes || d;
    });
  const final = () =>
    up(x => {
      const on = !x.log[d]?.fim,
        c = x.cyc,
        de = marcados(x, d).pop() || c.start,
        n = Math.round((dt(d) - dt(de || d)) / 864e5) + 1;
      x.log[d] = {...x.log[d], fim: on};
      if (de !== c.start || n < 1 || n > 15) return;
      if (on) {
        c.perAntes = c.per;
        c.per = n;
      } else if (+c.per === n && c.perAntes) c.per = c.perAntes;
    });
  const lista = c => html`<${CcRecentes} key=${d + c} s=${s} up=${up} d=${d} c=${c} mais=${mais}/>`;
  return html`${grupo === 'ciclo' && html`<${CcBloco} t="Menstruação"><div class="cc-dois"><button class="cc-marco" aria-pressed=${!!L.ini} onClick=${comeco}><${I} n="Play" s=${16}/>Começo</button><button class="cc-marco fim" aria-pressed=${!!L.fim} onClick=${final}><${I} n="Square" s=${15}/>Final</button></div><//>
  <${CcBloco} t="Fluxo"><div class="cc-pils">${[['Leve'], ['Moderado', 'Médio'], ['Intenso'], ['Muito intenso']].map(([k, n], i) => html`<${CcPil} key=${k} n=${n || k} fig=${html`<${CcFluxo} n=${i + 1}/>`} on=${L.fluxo === k} fn=${() => um('fluxo', k)}/>`)}</div><//>
  <${CcBloco} t="Relação sexual"><div class="cc-figs">${[['Não pratiquei', '🚫'], ['Protegido', '🛡️', 'Com preservativo'], ['Desprotegido', '🤍', 'Sem preservativo']].map(([k, f, n]) => html`<${CcFigura} key=${k} n=${n || k} fig=${f} on=${L.sexo === k} fn=${() => um('sexo', k)}/>`)}<${CcFigura} n="Orgasmo" fig="💖" on=${L.org} fn=${() => poe('org', !L.org)}/></div><div class="cc-vezes"><span>Quantas vezes</span><button aria-label="Menos uma vez" disabled=${!v} onClick=${() => poe('vezes', v - 1)}>−</button><b key=${v}>${v}</b><button aria-label="Mais uma vez" onClick=${() => poe('vezes', v + 1)}>+</button></div><input class="in w-full mt-3" aria-label="Observações da relação" placeholder="Observações da relação" value=${L.obs || ''} onChange=${e => poe('obs', e.target.value)}/><//>`}
  ${grupo === 'corpo' && html`<${CcBloco} t="Sintomas">${lista('sin')}<//><${CcBloco} t="Energia"><div class="cc-pils">${['Baixa', 'Média', 'Alta', 'Muita energia'].map((n, i) => html`<${CcPil} key=${n} n=${n} fig=${html`<${CcPilha} n=${i}/>`} on=${L.energia === n} fn=${() => um('energia', n)}/>`)}</div><//>`}
  ${grupo === 'emo' && html`<${CcBloco} t="Emoções">${lista('emo')}<//>`}
  ${grupo === 'emo' && html`<${CcBloco} t="Nota"><textarea class="in w-full" rows="3" aria-label="Nota" placeholder="Escreva algo" value=${L.nota || ''} onChange=${e => poe('nota', e.target.value)}></textarea><//>`}
  ${grupo === 'saude' && html`<${CcBloco} t="Medicamentos">${s.meds.length ? html`<div class="cc-pils">${s.meds.map(m => html`<${CcPil} key=${m.id} n=${m.n} fig="💊" on=${s.chk[d]?.[m.id]} fn=${() => up(x => { x.chk[d] = {...x.chk[d], [m.id]: !x.chk[d]?.[m.id]}; })}/>`)}</div><p class="cc-obs">É a mesma lista da aba Hábitos.</p>` : html`<p class="cc-obs">Cadastre seus remédios na aba Hábitos.</p>`}<//>
  <${CcBloco} t="Autoexame de mama"><div class="cc-pils">${CC_MAMA.map(([n, m]) => html`<${CcPil} key=${n} n=${n} fig=${html`<${CcMama} m=${m}/>`} on=${tem('mama', n)} fn=${() => poe('mama', tem('mama', n) ? L.mama.filter(y => y !== n) : n === CC_MAMA[0][0] ? [n] : [...(L.mama || []).filter(y => y !== CC_MAMA[0][0]), n])}/>`)}</div>${(L.mama || []).some(n => n !== CC_MAMA[0][0]) && html`<p class="cc-aviso">Notou algo diferente? Mostre para sua ginecologista.</p>`}<//>
  ${[['ovu', 'Teste de ovulação'], ['grav', 'Teste de gravidez']].map(([k, t]) => html`<${CcBloco} key=${k} t=${t}><div class="cc-dois">${['Positivo', 'Negativo'].map((n, i) => html`<button key=${n} class="cc-marco claro" aria-pressed=${L[k] === n} onClick=${() => um(k, n)}><${CcTeste} n=${2 - i}/>${n}</button>`)}</div><//>`)}`}`;
}
// Lista completa de sintomas ('sin') ou emoções ('emo')
export function ListaCiclo({s, up, d, c, fechar}) {
  const caixa = React.useRef(null);
  useEffect(() => {
    const antes = document.activeElement,
      tecla = e => e.key === 'Escape' && fechar();
    addEventListener('keydown', tecla);
    caixa.current.focus();
    return () => {
      removeEventListener('keydown', tecla);
      antes?.focus?.();
    };
  }, []);
  const nome = c === 'sin' ? 'Sintomas' : 'Emoções';
  return ReactDOM.createPortal(
    html`<div class="ck-fundo cc" onClick=${fechar}><div ref=${caixa} tabIndex="-1" role="dialog" aria-modal="true" aria-label=${nome} class="ck-janela cc-janela" onClick=${e => e.stopPropagation()}>
  <div class="cc-topo"><h3>${nome}</h3><button class="cal-seta cal-cheia" aria-label="Fechar" onClick=${fechar}><${I} n="X"/></button></div>
  <div class="cc-miolo"><${CcCatalogo} s=${s} up=${up} d=${d} c=${c}/></div><div class="ck-pe"><button class="btn" onClick=${fechar}>Pronto</button></div></div></div>`,
    document.body,
  );
}

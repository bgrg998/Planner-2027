// Check-in do dia com o polvinho: 4 passos em uma janela. Usado na aba Bipolaridade.
import {dt} from '../base/datas.js';
import {html, useEffect, useState} from '../base/react.js';
import {I, In} from './basicos.js';
import {horas} from '../dados/calculos.js';
import {ENERGIAS, GraficosHumor} from './graficos-humor.js';
import {HUMORES, Polvo, humorDe} from './polvo.js';

const CK_VELOCIDADE = ['Muito lentos', 'Lentos', 'Normais', 'Rápidos', 'Muito rápidos'],
  CK_PENSAMENTOS = ['Claros', 'Positivos', 'Negativos', 'Confusos', 'Repetitivos'],
  CK_ATIVIDADES = [
    ['Caminhada', 'Footprints'],
    ['Musculação', 'Dumbbell'],
    ['Corrida', 'Timer'],
    ['Bicicleta', 'Bike'],
    ['Dança', 'Music'],
    ['Yoga', 'Flower2'],
    ['Natação', 'Waves'],
    ['Alongamento', 'PersonStanding'],
  ],
  CK_SONO = ['Péssimo', 'Ruim', 'Regular', 'Bom', 'Excelente'];
// título, explicação, pose do polvinho e campos de cada passo
const CK_PASSOS = [
  ['Como você está se sentindo hoje?', 'Escolha o que mais combina com o seu dia', '', []],
  ['Você se mexeu hoje?', 'Marque uma ou mais atividades', 'treina', ['ativ']],
  ['Dormiu bem?', 'Conte a que horas deitou e acordou e avalie o sono', 'dorme', ['deitou', 'acordou', 'q']],
  ['O que fez você se sentir assim?', 'Se quiser, escreva do seu jeito', 'le', ['nota']],
];
// O sono vai para o mesmo registro da aba Sono; o resto, para o registro do dia em Bipolaridade.
const ckLe = (s, d) => {
  const b = s.bip[d]?.ex ? {} : s.bip[d] || {},
    n = s.sono[d]?.ex ? {} : s.sono[d] || {};
  return {sentir: b.sentir, energia: b.energia, vel: b.vel || '', pens: b.pens || '', ativ: b.ativ || [], nota: b.nota || '', deitou: n.deitou || '', acordou: n.acordou || '', q: n.q};
};
const ckGrava = (up, d, o) =>
  up(x => {
    for (const k in o) {
      const onde = CK_PASSOS[2][3].includes(k) ? 'sono' : 'bip',
        dia = x[onde][d];
      x[onde][d] = {...(dia?.ex ? {} : dia), [k]: o[k], ...(onde === 'sono' && {ex: false})};
    }
  });
const ckHoras = r => {
  const h = horas(r);
  return h == null ? '' : String(h).replace('.', ',') + ' h';
};
const CkBateria = ({n, liga}) => html`<svg class=${'ck-bateria' + (liga ? ' liga' : '')} width="26" height="42" viewBox="0 0 30 48" aria-hidden="true"><rect x="10" y="0" width="10" height="5" rx="2" fill="#E5B3BE"/><rect x="2" y="4" width="26" height="42" rx="6" fill="#FFD6DE"/><rect class="carga" x="5" y=${43 - n * 7.2} width="20" height=${n * 7.2} rx="3.5" fill=${['#590D22', '#911238', '#C9184A', '#FF4D6D', '#C9184A'][n - 1]}/>${n === 5 && html`<path class="raio" d="M17 12 L9 27 H14 L12 38 L21 22 H16 Z" fill="#fff"/>`}</svg>`;
const CkEscolha = ({nome, itens, v, set}) => html`<div class="ck-escolha" role="group" aria-label=${nome}>${itens.map(([k, n, fig]) => html`<button key=${k} aria-pressed=${v === k} onClick=${() => set(k)}><span>${fig}</span><small>${n}</small></button>`)}</div>`;
const CkLista = ({t, l, v, set}) => html`<label>${t}<select class="in" value=${v} onChange=${e => set(e.target.value)}><option value="">Selecione</option>${l.map(x => html`<option key=${x}>${x}</option>`)}</select></label>`;

function CkPasso({p, r, poe}) {
  if (p === 0)
    return html`<${CkEscolha} nome="Sentimento" v=${r.sentir} set=${sentir => poe({sentir})} itens=${HUMORES.map(x => [x.k, x.n, html`<${Polvo} k=${x.k} tam=${52}/>`])}/>
  <h4>Nível de energia</h4><${CkEscolha} nome="Energia" v=${r.energia} set=${energia => poe({energia})} itens=${ENERGIAS.map((n, i) => [i + 1, n, html`<${CkBateria} n=${i + 1} liga=${r.energia === i + 1}/>`])}/>
  <h4>Pensamentos</h4><div class="ck-dois"><${CkLista} t="Velocidade" l=${CK_VELOCIDADE} v=${r.vel} set=${vel => poe({vel})}/><${CkLista} t="Como estão" l=${CK_PENSAMENTOS} v=${r.pens} set=${pens => poe({pens})}/></div>`;
  if (p === 1)
    return html`<div class="ck-ativ" role="group" aria-label="Atividades físicas">${CK_ATIVIDADES.map(([n, ic]) => {
      const on = r.ativ.includes(n);
      return html`<button key=${n} aria-pressed=${on} onClick=${() => poe({ativ: on ? r.ativ.filter(y => y !== n) : [...r.ativ, n]})}><${I} n=${ic} s=${22}/><span>${n}</span></button>`;
    })}</div>`;
  if (p === 2)
    return html`<div class="ck-horas">${[
      ['deitou', 'Deitei'],
      ['acordou', 'Acordei'],
    ].map(([k, l]) => html`<label key=${k}>${l}<${In} type="time" v=${r[k]} set=${v => poe({[k]: v})}/></label>`)}<b class="serif" key=${ckHoras(r)}>${ckHoras(r) || '– h'}</b></div>
  <h4>Qualidade do sono</h4><${CkEscolha} nome="Qualidade do sono" v=${r.q} set=${q => poe({q})} itens=${CK_SONO.map((n, i) => [i + 1, n, html`<${Polvo} k=${HUMORES[i + 1].k} tam=${50}/>`])}/>`;
  return html`<textarea class="in w-full" rows="4" aria-label="O que fez você se sentir assim" placeholder="Escreva do seu jeito..." value=${r.nota} onChange=${e => poe({nota: e.target.value})}></textarea>`;
}
// Nada é gravado até Salvar ou Registrar e fechar. O X descarta.
function CkJanela({s, up, d, fechar}) {
  const [ini] = useState(() => ckLe(s, d)),
    [r, setR] = useState(ini),
    [p, setP] = useState(0),
    caixa = React.useRef(null),
    [titulo, texto, pose, campos] = CK_PASSOS[p],
    ult = p === CK_PASSOS.length - 1,
    trava = p === 0 && !r.sentir;
  useEffect(() => {
    const antes = document.activeElement,
      tecla = e => e.key === 'Escape' && fechar(false);
    addEventListener('keydown', tecla);
    caixa.current.focus();
    return () => {
      removeEventListener('keydown', tecla);
      antes?.focus?.();
    };
  }, []);
  const salva = x => {
    const mudou = Object.fromEntries(Object.entries(x).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(ini[k])));
    if (Object.keys(mudou).length) ckGrava(up, d, mudou);
    fechar(true);
  };
  const pula = () => {
    const x = {...r, ...Object.fromEntries(campos.map(k => [k, ini[k]]))};
    if (ult) return salva(x);
    setR(x);
    setP(p + 1);
  };
  // No sono, o rosto segue a qualidade da noite; nos outros passos, o sentimento.
  const rosto = p === 2 ? HUMORES[r.q]?.k || 'feliz' : r.sentir;
  return ReactDOM.createPortal(
    html`<div class="ck-fundo" onClick=${() => fechar(false)}><div ref=${caixa} tabIndex="-1" role="dialog" aria-modal="true" aria-label="Check-in do dia" class="ck-janela" onClick=${e => e.stopPropagation()}>
  <div class="ck-topo">${p > 0 && html`<button class="cal-seta" aria-label="Voltar" onClick=${() => setP(p - 1)}>‹</button>`}<span>${p + 1}/4</span><div><i style=${{width: (p + 1) * 25 + '%'}}></i></div><button class="cal-seta cal-cheia" aria-label="Fechar sem salvar" onClick=${() => fechar(false)}><${I} n="X"/></button></div>
  <div class="ck-miolo" key=${p}><h3>${titulo}</h3><p>${texto}</p><div class="ck-mascote" key=${rosto}><${Polvo} k=${rosto} pose=${pose} energia=${p === 2 ? 0 : r.energia} tam=${p ? 150 : 112}/></div><${CkPasso} p=${p} r=${r} poe=${o => setR(x => ({...x, ...o}))}/></div>
  <div class="ck-pe"><button class="btn" disabled=${trava} onClick=${() => (ult ? salva(r) : setP(p + 1))}>${ult ? 'Salvar' : 'Continuar'}</button><button class="ck-leve" disabled=${trava} onClick=${() => (p ? pula() : salva(r))}>${p === 0 ? 'Registrar e fechar' : ult ? 'Pular e fechar' : 'Pular'}</button></div></div></div>`,
    document.body,
  );
}
export function CheckIn({s, up, d}) {
  const [aberto, setAberto] = useState(false),
    [festa, setFesta] = useState(0),
    r = ckLe(s, d),
    h = humorDe(r.sentir),
    sono = ckHoras(r);
  useEffect(() => {
    if (!festa) return;
    const t = setTimeout(() => setFesta(0), 2400);
    return () => clearTimeout(t);
  }, [festa]);
  return html`<div class="ck"><section class="card ck-hoje">${festa > 0 && html`<div class="hb-festa" role="status"><span>Registro salvo!</span><div class="mt-festa">${Array.from({length: 14}, (_, i) => html`<i key=${i} style=${{'--a': i * 25.7 + 'deg', '--d': 34 + (i % 4) * 14 + 'px', background: HUMORES[2 + (i % 4)].c}}></i>`)}</div></div>`}
  <div class="ck-mascote" key=${r.sentir}><${Polvo} k=${r.sentir} energia=${r.energia} tam=${140}/></div><div><p class="text-sm">${dt(d).toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'})}</p><h3>${h ? h.n : 'Como você está hoje?'}</h3>${
    h
      ? html`<div class="ck-resumo">${r.energia && html`<span><${I} n="Zap" s=${16}/>${ENERGIAS[r.energia - 1]}</span>`}${sono && html`<span><${I} n="Moon" s=${16}/>${sono}</span>`}${r.ativ.map(a => html`<span key=${a}><${I} n=${CK_ATIVIDADES.find(x => x[0] === a)?.[1]} s=${16}/>${a}</span>`)}</div>`
      : html`<p>São 4 perguntas rápidas. Pode pular o que quiser.</p>`
  }<button class="btn" onClick=${() => setAberto(true)}>${h ? 'Editar check-in' : 'Fazer check-in'}</button></div></section>
  ${aberto && html`<${CkJanela} s=${s} up=${up} d=${d} fechar=${salvou => {
    setAberto(false);
    if (salvou) setFesta(Date.now());
  }}/>`}<${GraficosHumor} s=${s} d=${d}/></div>`;
}

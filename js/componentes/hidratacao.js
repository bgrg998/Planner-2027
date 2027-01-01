// Cartão de água, com o copo que enche. Usado em Hábitos, Início (versão curta) e Modo Baixa Energia.
import {html, useEffect, useState} from '../base/react.js';
import {I, In} from './basicos.js';
import {ml} from '../dados/calculos.js';

const litros = v => (v / 1000).toFixed(2).replace('.', ',');
// Número que muda aos poucos
function useSobe(v) {
  const [n, setN] = useState(v),
    atual = React.useRef(v);
  useEffect(() => {
    const de = atual.current,
      t0 = performance.now();
    if (de === v) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      atual.current = v;
      setN(v);
      return;
    }
    let r;
    const passo = t => {
      const p = Math.max(0, Math.min(1, (t - t0) / 800));
      atual.current = de + (v - de) * (1 - (1 - p) ** 3);
      setN(atual.current);
      if (p < 1) r = requestAnimationFrame(passo);
    };
    r = requestAnimationFrame(passo);
    // Se o navegador pausar a animação, o número certo aparece mesmo assim
    const fim = setTimeout(() => {
      cancelAnimationFrame(r);
      atual.current = v;
      setN(v);
    }, 900);
    return () => {
      cancelAnimationFrame(r);
      clearTimeout(fim);
    };
  }, [v]);
  return n;
}
const VIDRO = 'M6 6 H114 L100 170 H20 Z';
const onda = a => `M-120 0 ${`q15 -${a} 30 0 t30 0 `.repeat(6)}V320 H-120 Z`;
// p = parte da meta, de 0 a 1. gole muda a cada vez que ela bebe e dispara a animação.
function Copo({p, gole}) {
  const id = 'ag' + React.useId().replace(/:/g, '');
  return html`<svg class="ag-copo" viewBox="0 0 120 176" aria-hidden="true"><defs><clipPath id=${id}><path d=${VIDRO}/></clipPath></defs><path d=${VIDRO} class="vidro"/><g clipPath=${`url(#${id})`}>${gole > 0 && html`<rect key=${gole} class="jato" x="55" y="0" width="10" height="168" rx="5"/>`}<g class="nivel" style=${{transform: `translateY(${p > 0 ? 168 - 154 * Math.min(1, p) : 182}px)`}}><g key=${gole} class=${gole ? 'mexe' : ''}><path class="onda o1" d=${onda(7)}/><path class="onda o2" d=${onda(5)}/></g></g></g><path d=${VIDRO} class="borda"/></svg>`;
}
const AG_COMIDA = [
  ['ag-verdura', 'Verduras no almoço'],
  ['ag-proteina', 'Proteína em toda refeição'],
];

export function Agua({s, up, d, curto}) {
  const [gole, setGole] = useState(0),
    [festa, setFesta] = useState(0),
    ordem = React.useRef([]);
  const horas = s.hidr.horas
      .split(',')
      .map(x => x.trim())
      .filter(Boolean),
    meta = +s.hidr.meta || 0,
    q = Math.ceil(meta / (horas.length || 1)),
    copo = +s.hidr.copo || 200,
    garrafa = +s.hidr.garrafa || 500,
    b = s.blk[d] || {},
    total = ml(s, d),
    p = meta ? total / meta : 0,
    n = useSobe(total),
    prox = horas.find(x => !b[x]),
    feitas = horas.filter(x => b[x]).length;
  useEffect(() => {
    ordem.current = [];
    setGole(0);
    setFesta(0);
  }, [d]);
  useEffect(() => {
    if (!festa) return;
    const t = setTimeout(() => setFesta(0), 2600);
    return () => clearTimeout(t);
  }, [festa]);
  const bebe = (k, v) => {
    up(x => {
      x.blk[d] = {...x.blk[d], [k]: v};
    });
    ordem.current.push(k);
    setGole(g => g + 1);
    if (meta && total < meta && total + v >= meta) setFesta(Date.now());
  };
  const tira = k => {
    up(x => {
      delete x.blk[d]?.[k];
    });
    ordem.current = ordem.current.filter(y => y !== k);
  };
  // Desfazer tira o último gole desta visita. Sem ele, o último copo avulso (chave "z" + hora) ou o último horário.
  const ultimo =
    ordem.current.filter(k => b[k]).pop() ||
    Object.keys(b)
      .filter(k => /^z\d+$/.test(k))
      .sort()
      .pop() ||
    horas.filter(x => b[x]).pop() ||
    Object.keys(b).pop();
  const avulso = v => bebe('z' + Date.now(), v);
  const ajuste = (k, t, v, type = 'number') => html`<label key=${k}>${t}<${In} type=${type} v=${s.hidr[k] ?? v} set=${y =>
    up(x => {
      x.hidr[k] = y;
    })}/></label>`;
  return html`<section class=${'card ag' + (curto ? ' ag-curto' : '')}>${festa > 0 && html`<div class="hb-festa" role="status"><span>Meta de água batida!</span><div class="mt-festa">${Array.from({length: 14}, (_, i) => html`<i key=${i} style=${{'--a': i * 25.7 + 'deg', '--d': 34 + (i % 4) * 14 + 'px', background: ['#C9184A', '#FF4D6D', '#FFB3C1', '#FF758F'][i % 4]}}></i>`)}</div></div>`}
  <header><${I} n="Droplet" s=${20}/><h3>${curto ? 'Água' : 'Comida e água'}</h3><span>${Math.floor(total / copo)} de ${Math.ceil(meta / copo)} copos</span></header>
  <div class="ag-duas"><div class="ag-lado"><${Copo} p=${p} gole=${gole}/><div class="ag-info"><p class="ag-num serif">${litros(n)} L</p><p class="ag-de">de ${litros(meta)} L</p>
    <div class="ag-barra" role="progressbar" aria-label="Água do dia" aria-valuenow=${Math.round(Math.min(1, p) * 100)} aria-valuemin="0" aria-valuemax="100"><i style=${{width: Math.min(100, p * 100) + '%'}}></i></div>
    <div class="ag-botoes"><button class="chip" title=${copo + ' ml'} onClick=${() => avulso(copo)}>+ copo</button><button class="chip" title=${garrafa + ' ml'} onClick=${() => avulso(garrafa)}>+ garrafa</button><button class="chip" disabled=${!ultimo} onClick=${() => tira(ultimo)}>desfazer</button></div>
    <div class="ag-prox">${prox ? html`<button class="btn" onClick=${() => bebe(prox, q)}>Bebi a das ${prox}</button><span>${q} ml · ${feitas} de ${horas.length} horários</span>` : html`<span>Todos os horários feitos.</span>`}</div></div></div>
  ${!curto && html`<div class="ag-col"><div class="ag-horas" role="group" aria-label="Horários">${horas.map(x => html`<button key=${x} aria-pressed=${!!b[x]} onClick=${() => (b[x] ? tira(x) : bebe(x, q))}>${x}</button>`)}</div><div class="ag-comida">${AG_COMIDA.map(([id, t]) => html`<button key=${id} aria-pressed=${!!s.chk[d]?.[id]} onClick=${() =>
    up(x => {
      x.chk[d] = {...x.chk[d], [id]: !x.chk[d]?.[id]};
    })}><i><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i><span>${t}</span></button>`)}</div></div>`}</div>
  ${!curto && html`<p class="ag-aviso">Intervalo das refeições: não beba junto com a comida. Siga o intervalo antes e depois indicado pela sua equipe.</p>
  <details><summary>Ajustar meta, horários e tamanhos</summary><div class="ag-ajuste">${ajuste('meta', 'Meta diária (ml)')}${ajuste('copo', 'Copo (ml)', copo)}${ajuste('garrafa', 'Garrafa (ml)', garrafa)}${ajuste('horas', 'Horários, separados por vírgula', '', 'text')}</div></details>`}</section>`;
}

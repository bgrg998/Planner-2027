// Aba Hábitos: semana, cartões e mês. Dias seguidos se unem em uma fita.
import {HOJE, add, dt, iso, now, segunda} from '../base/datas.js';
import {uid} from '../base/formatos.js';
import {html, useEffect, useState} from '../base/react.js';
import {Confirma, I, In, isM} from '../componentes/basicos.js';
import {Agua} from '../componentes/hidratacao.js';
import {MonthNav} from '../componentes/mes.js';
import {aguaOk, valeNoDia} from '../dados/calculos.js';

const HB_CORES = [
  ['#C9184A', 'cereja'],
  ['#FF4D6D', 'rosa'],
  ['#590D22', 'vinho'],
  ['#FF758F', 'rosa médio'],
  ['#A4133C', 'cereja escuro'],
  ['#FFB3C1', 'rosa pastel'],
];
const HB_DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
// [chave nos dados, título, campos além do nome]
const HB_GRUPOS = [
  ['habits', 'Hábitos', []],
  ['am', 'Skincare da manhã', [['p', 'Produto']]],
  ['pm', 'Skincare da noite', [['p', 'Produto']]],
  ['meds', 'Medicações e suplementos', [['dose', 'Dosagem'], ['hora', 'Horário', 'time']]],
];
const hbItens = s => HB_GRUPOS.flatMap(([key]) => s[key].map((x, i) => ({x, key, c: x.cor || HB_CORES[i % HB_CORES.length][0]})));
// Cor do item e cor do ✓ em cima dela
const hbTinta = c => ({'--c': c, '--k': c === '#FFB3C1' ? '#590D22' : '#fff'});
// Parte feita do dia, de 0 a 1, contando só o que vale naquele dia
const hbParte = (itens, k, feito) => {
  const l = itens.filter(y => valeNoDia(y.x, k));
  return l.length ? l.filter(y => feito(k, y.x.id)).length / l.length : 0;
};
// Conta os dias feitos. Só recomeça depois de duas faltas seguidas; hoje em aberto não é falta.
function hbSequencia(s, x) {
  let n = 0,
    faltas = 0;
  for (let k = HOJE, i = 0; i < 400 && faltas < 2; i++, k = add(k, -1)) {
    if (s.chk[k]?.[x.id]) {
      n++;
      faltas = 0;
    } else if (k !== HOJE && valeNoDia(x, k)) faltas++;
  }
  return n;
}
const HbMarca = () => html`<span class="hb-m"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>`;
const HbAnelDia = ({v, n}) => html`<svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.5" class="fundo"/><circle cx="18" cy="18" r="15.5" class="anel" pathLength="100" strokeDasharray=${v * 100 + ' 200'} style=${{opacity: v ? 1 : 0}} transform="rotate(-90 18 18)"/><text x="18" y="22.5" textAnchor="middle">${n}</text></svg>`;
const HbPaleta = ({v, set}) => html`<div class="hb-paleta" role="group" aria-label="Cor">${HB_CORES.map(([c, n]) => html`<button key=${c} type="button" aria-label=${'Cor ' + n} aria-pressed=${v === c} style=${{'--c': c}} onClick=${() => set(c)}><i></i></button>`)}</div>`;
function HbLixo({nome, fn}) {
  const [q, setQ] = useState(false);
  useEffect(() => {
    if (!q) return;
    const t = setTimeout(() => setQ(false), 3000);
    return () => clearTimeout(t);
  }, [q]);
  return html`<button class="hb-lixo" aria-label=${(q ? 'Confirmar: excluir ' : 'Excluir ') + nome} onClick=${() => (q ? fn() : setQ(true))}>${q ? 'Excluir?' : html`<${I} n="Trash2" s=${15}/>`}</button>`;
}

export function Grid({s, up, d, setD}) {
  const m = dt(d).getMonth(),
    days = Array.from({length: new Date(2027, m + 1, 0).getDate()}, (_, i) => iso(new Date(2027, m, i + 1)));
  const [pend, setPend] = useState({}),
    [hist, setHist] = useState([]),
    drag = React.useRef(null),
    box = React.useRef(null);
  useEffect(() => {
    box.current.scrollLeft = Math.max(0, (+d.slice(8) - 3) * 44);
  }, [m]);
  const lock = (k, id) => id === 'agua' && aguaOk(s, k);
  const val = (k, id) => lock(k, id) || (pend[k + '|' + id] ?? !!s.chk[k]?.[id]);
  const write = p =>
    up(x => {
      for (const key in p) {
        const [k, id] = key.split('|');
        x.chk[k] = {...x.chk[k], [id]: p[key]};
      }
    });
  const commit = p => {
    const prev = {};
    for (const key in p) {
      const [k, id] = key.split('|');
      if (!!s.chk[k]?.[id] !== p[key]) prev[key] = !p[key];
    }
    setPend({});
    if (Object.keys(prev).length) {
      write(p);
      setHist(h => [...h.slice(-19), prev]);
    }
  };
  const paint = to => {
    const g = drag.current,
      [a, b] = [g.from, to].sort();
    g.on = true;
    g.p = {};
    days.filter(k => k >= a && k <= b && !lock(k, g.id)).forEach(k => (g.p[k + '|' + g.id] = g.v));
    setPend(g.p);
  };
  const down = e => {
    const c = e.target.closest('[data-k]');
    if (!c || c.disabled || !e.isPrimary || e.button > 0) return;
    const {k, id} = c.dataset;
    drag.current = {id, from: k, v: !val(k, id), x: e.clientX, y: e.clientY, p: {}};
    if (e.pointerType === 'mouse') {
      e.currentTarget.setPointerCapture(e.pointerId);
      paint(k);
    }
  };
  const move = e => {
    const g = drag.current;
    if (!g) return;
    const dx = Math.abs(e.clientX - g.x);
    if (!g.on && (dx < 8 || dx < Math.abs(e.clientY - g.y))) return;
    const c = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-k]');
    if (c) paint(c.dataset.k);
  };
  const end = () => {
    const g = drag.current;
    if (!g) return;
    if (!g.on) paint(g.from);
    drag.current = null;
    commit(g.p);
  };
  const cancel = () => {
    drag.current = null;
    setPend({});
  };
  const undo = () => {
    write(hist[hist.length - 1]);
    setHist(hist.slice(0, -1));
  };
  const itens = hbItens(s);
  const linha = ({x, c}) => {
    const conta = days.filter(k => valeNoDia(x, k) || val(k, x.id)),
      n = conta.filter(k => val(k, x.id)).length,
      pc = conta.length ? Math.round((n / conta.length) * 100) : 0;
    return html`<tr key=${x.id} style=${hbTinta(c)}><td class="hb-fixo"><div class="hb-nome"><i></i><span><b>${x.n || 'Sem nome'}</b><small>${n} de ${conta.length} · ${pc}%</small></span></div><div class="hb-barra"><i style=${{width: pc + '%'}}></i></div></td>${days.map((k, i) => {
      const on = val(k, x.id);
      return html`<td key=${k} class=${k === d ? 'hb-col' : ''}><div class="hb-cel">${on && days[i + 1] && val(days[i + 1], x.id) && html`<span class="hb-fita"></span>`}<button class=${'hb-b' + (k === now ? ' hoje' : '') + (valeNoDia(x, k) ? '' : ' livre')} data-k=${k} data-id=${x.id} disabled=${lock(k, x.id)} aria-pressed=${on} aria-label=${(x.n || 'Hábito') + ', dia ' + +k.slice(8)} onClick=${e => {
        if (e.detail === 0) commit({[k + '|' + x.id]: !on});
      }}><${HbMarca}/></button></div></td>`;
    })}</tr>`;
  };
  const grupo = (t, l) => l.length > 0 && html`<tbody key=${t}><tr><th class="hb-fixo"><h4>${t}</h4></th><td colSpan=${days.length}></td></tr>${l.map(linha)}</tbody>`;
  return html`<section class="card hb-mensal"><${MonthNav} d=${d} setD=${setD}/>
  <div class="hb-cab"><b>Mês completo</b><button class="chip" disabled=${!hist.length} style=${{opacity: hist.length ? 1 : 0.4}} onClick=${undo}>Desfazer</button><button class="cal-seta cal-cheia" aria-label="Dias anteriores" onClick=${() => box.current.scrollBy({left: -220, behavior: 'smooth'})}>‹</button><button class="cal-seta cal-cheia" aria-label="Próximos dias" onClick=${() => box.current.scrollBy({left: 220, behavior: 'smooth'})}>›</button></div>
  <div ref=${box} class="hb-rola"><table onPointerDown=${down} onPointerMove=${move} onPointerUp=${end} onPointerCancel=${cancel}><thead><tr><th class="hb-fixo">Hábito</th>${days.map(k => html`<th key=${k} class=${k === d ? 'hb-col' : ''}><div class=${'hb-h' + (k === now ? ' hoje' : '')}>${HB_DIAS[(dt(k).getDay() + 6) % 7]}<${HbAnelDia} v=${hbParte(itens, k, val)} n=${+k.slice(8)}/></div></th>`)}</tr></thead>
  ${HB_GRUPOS.map(([key, t]) => grupo(t, itens.filter(y => y.key === key)))}${grupo('Água', [{x: {id: 'agua', n: 'Meta do dia'}, c: '#FF4D6D'}])}</table></div>
  <p class="text-xs mt-3">Toque para marcar ou arraste para o lado para pintar vários dias.</p></section>`;
}

export function Habits({s, up, d, setD}) {
  const [g, setG] = useState('habits'),
    [cor, setCor] = useState(HB_CORES[0][0]),
    [nome, setNome] = useState(''),
    [edita, setEdita] = useState(''),
    [novo, setNovo] = useState(''),
    [festa, setFesta] = useState(0);
  useEffect(() => {
    if (!festa) return;
    const t = setTimeout(() => setFesta(0), 2200);
    return () => clearTimeout(t);
  }, [festa]);
  const seg = segunda(d),
    esta = seg === segunda(HOJE),
    sem = HB_DIAS.map((_, i) => add(seg, i)),
    itens = hbItens(s),
    feito = (k, id) => !!s.chk[k]?.[id];
  const marca = (k, id) => {
    const v = !feito(k, id);
    setNovo(v ? k + id : '');
    up(x => {
      x.chk[k] = {...x.chk[k], [id]: v};
    });
    if (v && itens.every(y => y.x.id === id || !valeNoDia(y.x, k) || feito(k, y.x.id))) setFesta(Date.now());
  };
  const muda = (key, id, o) =>
    up(x => {
      x[key] = x[key].map(y => (y.id === id ? {...y, ...o} : y));
    });
  const apaga = (key, id) =>
    up(x => {
      x[key] = x[key].filter(y => y.id !== id);
    });
  const trocaDia = (key, x, i) => {
    const l = x.dias || [0, 1, 2, 3, 4, 5, 6],
      n = l.includes(i) ? l.filter(y => y !== i) : [...l, i].sort();
    if (n.length) muda(key, x.id, {dias: n});
  };
  const cria = e => {
    e.preventDefault();
    if (!nome.trim()) return;
    const id = uid();
    up(x => {
      x[g].push({id, n: nome.trim(), cor});
    });
    setNome('');
    if (g !== 'habits') setEdita(id);
  };
  const dias = (key, x) => html`<div class="hb-dias" role="group" aria-label=${'Dias de ' + x.n}>${HB_DIAS.map((t, i) => html`<button key=${i} aria-label=${t} aria-pressed=${!x.dias || x.dias.includes(i)} onClick=${() => trocaDia(key, x, i)}>${t[0]}</button>`)}</div>`;
  const linha = ({x, key, c}, li) => {
    const n = hbSequencia(s, x),
      extras = HB_GRUPOS.find(y => y[0] === key)[2];
    return html`<div key=${x.id} class="hb-item" style=${{...hbTinta(c), '--l': li}}><div class="hb-linha">
      <button class="hb-nome" aria-expanded=${edita === x.id} onClick=${() => setEdita(edita === x.id ? '' : x.id)}><i></i><span><b>${x.n || 'Sem nome'}</b>${extras.length > 0 && html`<small>${[x.hora, x.dose, x.p].filter(Boolean).join(' · ')}</small>`}</span></button>
      ${sem.map((k, i) => {
        const on = feito(k, x.id),
          prox = sem[i + 1];
        return html`<div key=${k} class="hb-cel">${on && prox && feito(prox, x.id) && html`<span class=${'hb-fita' + (novo === k + x.id || novo === prox + x.id ? ' ja' : '')} style=${{'--i': i}}></span>`}<button class=${'hb-b' + (novo === k + x.id ? ' novo' : '') + (k === HOJE ? ' hoje' : '') + (valeNoDia(x, k) ? '' : ' livre')} style=${{'--i': i}} disabled=${k > HOJE} aria-pressed=${on} aria-label=${(x.n || 'Hábito') + ', ' + HB_DIAS[i] + ' ' + +k.slice(8)} onClick=${() => marca(k, x.id)}><${HbMarca}/></button></div>`;
      })}
      <div class="hb-seq" title="Dias feitos em sequência"><${I} n="Flame" s=${14}/><b key=${n}>${n}</b></div></div>
      ${edita === x.id && html`<div class="hb-edita"><label>Nome<${In} v=${x.n} set=${v => muda(key, x.id, {n: v})}/></label>${extras.map(([f, l, t]) => html`<label key=${f}>${l}<${In} v=${x[f]} type=${t || 'text'} set=${v => muda(key, x.id, {[f]: v})}/></label>`)}<div><span>Cor</span><${HbPaleta} v=${c} set=${v => muda(key, x.id, {cor: v})}/></div><div><span>Dias</span>${dias(key, x)}</div><div class="hb-acoes"><${Confirma} texto="Excluir" pergunta="Excluir mesmo?" fn=${() => apaga(key, x.id)}/><button class="btn" onClick=${() => setEdita('')}>Pronto</button></div></div>`}</div>`;
  };
  const ini = add(segunda(HOJE), -28),
    cinco = Array.from({length: 35}, (_, i) => add(ini, i)),
    mes = Array.from({length: +HOJE.slice(8)}, (_, i) => HOJE.slice(0, 8) + String(i + 1).padStart(2, '0'));
  const cartao = ({x, key, c}, li) => {
    const conta = mes.filter(k => valeNoDia(x, k) || feito(k, x.id)),
      n = conta.filter(k => feito(k, x.id)).length,
      pc = conta.length ? Math.round((n / conta.length) * 100) : 0;
    return html`<section key=${x.id} class="card hb-cartao" style=${{...hbTinta(c), '--l': li}}><header><i></i><b>${x.n || 'Sem nome'}</b><${HbLixo} nome=${x.n} fn=${() => apaga(key, x.id)}/></header>
    <div class="hb-mes"><svg width="74" height="74" viewBox="0 0 80 80" role="img" aria-label=${pc + '% no mês'}><circle cx="40" cy="40" r="33" class="fundo"/><circle cx="40" cy="40" r="33" class="anel" pathLength="100" strokeDasharray=${pc + ' 200'} style=${{opacity: pc ? 1 : 0}} transform="rotate(-90 40 40)"/><text x="40" y="47" textAnchor="middle" class="serif">${pc}%</text></svg><div><b class="serif">${n} de ${conta.length}</b><p>${conta.length === 1 ? 'dia' : 'dias'} neste mês</p><p>${cinco.filter(k => feito(k, x.id)).length} em 5 semanas</p></div></div>${dias(key, x)}</section>`;
  };
  return html`<div class="hb">
  <div class="hb-topo"><h2>Hábitos</h2><p>Sequências gentis: faltar um dia não apaga o que você já fez.</p></div>
  <section class="card hb-semana">${festa > 0 && html`<div class="hb-festa" role="status"><span>Dia completo!</span><div class="mt-festa">${Array.from({length: 16}, (_, i) => html`<i key=${i} style=${{'--a': i * 22.5 + 'deg', '--d': (isM() ? 30 + (i % 4) * 14 : 60 + (i % 4) * 22) + 'px', background: HB_CORES[i % 6][0]}}></i>`)}</div></div>`}
    <div class="hb-cab"><b>${esta ? 'Esta semana' : 'Semana de ' + seg.slice(8) + '/' + seg.slice(5, 7)}</b><button class="cal-seta cal-cheia" aria-label="Semana anterior" onClick=${() => setD(add(seg, -7) < '2027' ? '2027-01-01' : add(seg, -7))}>‹</button>${!esta && html`<button class="chip" onClick=${() => setD(HOJE)}>Hoje</button>`}<button class="cal-seta cal-cheia" aria-label="Próxima semana" onClick=${() => setD(add(seg, 7))}>›</button></div>
    <div class="hb-linha hb-heads"><span class="hb-h1">Hábito</span>${sem.map((k, i) => html`<div key=${k} class=${'hb-h' + (k === HOJE ? ' hoje' : '')}>${HB_DIAS[i]}<${HbAnelDia} v=${hbParte(itens, k, feito)} n=${+k.slice(8)}/></div>`)}<span class="hb-h2">Sequência</span></div>
    ${HB_GRUPOS.map(([key, t]) => html`<div key=${key}><h4>${t}</h4>${itens.map((y, i) => y.key === key && linha(y, i))}</div>`)}
    <form class="hb-novo" onSubmit=${cria}><select class="in" aria-label="Grupo" value=${g} onChange=${e => setG(e.target.value)}>${HB_GRUPOS.map(([k, t]) => html`<option key=${k} value=${k}>${t}</option>`)}</select><input class="in" aria-label="Novo item" placeholder=${g === 'habits' ? 'Novo hábito, ex.: alongar 10 minutos' : 'Novo item'} value=${nome} onChange=${e => setNome(e.target.value)}/><${HbPaleta} v=${cor} set=${setCor}/><button class="btn"><${I} n="Plus" s=${15}/>Adicionar</button></form>
  </section>
  <div class="hb-cartoes">${itens.filter(y => y.key === 'habits').map(cartao)}</div>
  <${Agua} s=${s} up=${up} d=${d}/>
  <${Grid} s=${s} up=${up} d=${d} setD=${setD}/></div>`;
}

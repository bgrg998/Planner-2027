// Aba Metas.
import {HOJE, br_, prazo} from '../base/datas.js';
import {uid} from '../base/formatos.js';
import {html, useEffect, useState} from '../base/react.js';
import {Card, Confirma, I, In, Rows} from '../componentes/basicos.js';
import {
  AREAS,
  Aneis,
  AnelMeta,
  BarraFixa,
  Conta,
  LinhaDoAno,
  Petalas,
  Regua,
  corDaArea,
  passosFeitos,
  pctMeta,
  semAnimacao,
} from '../componentes/progresso-metas.js';

const soma1 = (n, um, mais) => [n, '', n === 1 ? um : mais];

// A palavra do título vai trocando
function Gira({l}) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (l.length < 2 || semAnimacao()) return;
    const q = setInterval(() => setI(x => x + 1), 2200);
    return () => clearInterval(q);
  }, [l.length]);
  return html`<i key=${i} class=${l.length > 1 ? 'mt-gira' : ''}>${l[i % (l.length || 1)] || 'como eu quiser'}</i>`;
}
function Sentimentos({l, set}) {
  const [t, setT] = useState('');
  return html`<div><div class="flex flex-wrap gap-1">${l.map((x, i) => html`<button key=${x} class="mt-sent serif" style=${{animationDelay: i * 60 + 'ms'}} title="Tirar" aria-label=${'Tirar ' + x} onClick=${() => set(l.filter(y => y !== x))}>${x}</button>`)}</div><form class="flex gap-1 mt-2" onSubmit=${e => {
    e.preventDefault();
    const x = t.trim().toLowerCase();
    if (x && !l.includes(x)) set([...l, x]);
    setT('');
  }}><input class="in flex-1 w-full" maxLength="24" aria-label="Novo sentimento" placeholder="Um sentimento" value=${t} onChange=${e => setT(e.target.value)}/><button class="mt-mais" aria-label="Adicionar sentimento"><${I} n="Plus" s=${16}/></button></form></div>`;
}

export function Goals({s, up}) {
  const [vivo, setVivo] = useState(null), // área sendo arrastada
    [sel, setSel] = useState(null), // área escolhida
    [aberta, setAberta] = useState(null),
    [ir, setIr] = useState(null),
    [festa, setFesta] = useState(null),
    [msg, setMsg] = useState('');
  const metas = s.goals,
    sent = s.sent || [],
    vals = Object.fromEntries(AREAS.map(([k]) => [k, +(s.roda?.[k] ?? 50)])),
    lista = metas.filter(g => !sel || g.cat === sel),
    media = metas.length ? Math.round(metas.reduce((t, g) => t + pctMeta(g), 0) / metas.length) : 0,
    prontas = metas.filter(g => pctMeta(g) === 100).length;
  const numeros = [
    soma1(metas.length - prontas, 'meta andando', 'metas andando'),
    soma1(prontas, 'concluída', 'concluídas'),
    soma1(
      metas.reduce((t, g) => t + passosFeitos(g), 0),
      'passo feito',
      'passos feitos',
    ),
    [media, '%', 'do caminho'],
  ];
  useEffect(() => {
    if (!festa) return;
    const q = setTimeout(() => setFesta(null), 1500);
    return () => clearTimeout(q);
  }, [festa]);
  useEffect(() => {
    if (ir) document.getElementById('meta-' + ir.id)?.scrollIntoView({behavior: semAnimacao() ? 'auto' : 'smooth', block: 'center'});
  }, [ir]);
  const ed = (g, o) => {
    if (pctMeta(g) < 100 && pctMeta({...g, ...o}) === 100 && !semAnimacao()) setFesta({id: g.id});
    up(x => {
      Object.assign(x.goals.find(y => y.id === g.id), o);
    });
  };
  const muda = (k, v) =>
    up(x => {
      x.roda = {...x.roda, [k]: v};
    });
  const abrir = id => {
    if (sel && metas.find(g => g.id === id)?.cat !== sel) setSel(null);
    setAberta(id);
    setIr({id});
  };
  const nova = () => {
    const id = uid();
    up(x => {
      x.goals.unshift({id, cat: sel || 'Pessoal', title: 'Nova meta', due: '2027-12-31', steps: []});
    });
    setAberta(id);
    setIr({id});
  };
  const checkin = async () => {
    const t = [
      'Oi! Vamos fazer meu check-in do mês? Me ajude a ver o que está andando, comemorar e ajustar o próximo mês. Faça uma pergunta de cada vez.',
      '',
      'Minhas metas de 2027:',
      ...metas.map(g => `- ${g.title} (${g.cat}): ${pctMeta(g)}%${g.due ? ', até ' + br_(g.due) : ''}`),
      '',
      'Roda da vida: ' + AREAS.map(([k, n]) => n + ' ' + vals[k] + '%').join(', '),
      ...(sent.length ? ['Como eu quero que 2027 seja: ' + sent.join(', ')] : []),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(t);
      setMsg('Mensagem copiada. Cole em uma conversa nova no Claude.');
    } catch (e) {
      setMsg('Não consegui copiar neste navegador.');
    }
  };
  const vira = id => setAberta(aberta === id ? null : id);
  const editor = g => html`<div class="mt-abre space-y-2 pt-3"><input class="in w-full font-bold" aria-label="Título" value=${g.title} onChange=${e => ed(g, {title: e.target.value})}/><div class="grid grid-cols-2 gap-2"><select class="in" aria-label="Área" value=${g.cat} onChange=${e => {
    ed(g, {cat: e.target.value});
    setSel(null);
  }}>${AREAS.map(([k]) => html`<option key=${k}>${k}</option>`)}</select><${In} type="date" aria-label="Prazo" v=${g.due} set=${v => ed(g, {due: v})}/></div>
  <${Rows} list=${g.steps} label="Adicionar passo" set=${v => ed(g, {steps: v})} f=${[['n', 'Micro-passo']]} lead=${t => html`<input type="checkbox" aria-label="Passo feito" checked=${!!t.ok} onChange=${() => ed(g, {steps: g.steps.map(y => (y.id === t.id ? {...y, ok: !y.ok} : y))})}/>`}/><${Confirma} texto="Excluir meta" pergunta="Confirmar exclusão?" fn=${() =>
    up(x => {
      x.goals = x.goals.filter(y => y.id !== g.id);
    })}/></div>`;
  const cartao = (g, i) => {
    const v = pctMeta(g),
      c = corDaArea(g.cat),
      n = g.steps.length;
    return html`<section key=${g.id} id=${'meta-' + g.id} data-meta class=${'card mt-entra relative ' + (aberta === g.id ? 'sm:col-span-2' : '')} style=${{animationDelay: i * 70 + 'ms'}}>${festa?.id === g.id && html`<${Petalas}/>`}<div class="flex gap-3 items-start"><div class="flex-1 min-w-0"><p class="text-xs">${g.cat}</p><button class="serif text-2xl text-left leading-tight break-words max-w-full" aria-expanded=${aberta === g.id} onClick=${() => vira(g.id)}>${g.title || 'Sem título'}</button></div><${AnelMeta} v=${v} c=${c}/></div><p class="text-xs my-2">${v === 100 ? 'concluída' : g.due ? prazo(HOJE, g.due) : 'sem prazo'}</p>${
      n
        ? html`<button class="w-full text-left" aria-label="Ver passos" onClick=${() => vira(g.id)}><${BarraFixa} v=${v} c=${c}/><span class="text-xs">${passosFeitos(g)} de ${n} ${n === 1 ? 'passo' : 'passos'}</span></button>`
        : html`<${Regua} v=${v} c=${c} rotulo=${'Andamento: ' + g.title} muda=${x => ed(g, {pct: x})}/>`
    }${aberta === g.id && editor(g)}</section>`;
  };
  return html`<div class="space-y-4"><div class="flex flex-wrap items-end gap-3"><h2 class="text-4xl flex-1 basis-72">Em 2027 eu vou ser <span class="text-[#C9184A]"><${Gira} l=${sent}/></span></h2><button class="btn mt-escuro" onClick=${checkin}><${I} n="MessageCircleHeart" s=${16}/>Começar meu check-in do mês</button></div>${msg && html`<p role="status" class="text-sm font-bold text-[#C9184A]">${msg}</p>`}
 <${Card}><div class="flex items-center gap-3 mb-1"><h3 class="text-lg flex-1">Meu caminho em 2027</h3><button class="btn" onClick=${nova}><${I} n="Plus" s=${16}/>Nova meta</button></div><${LinhaDoAno} metas=${metas} sel=${sel} abrir=${abrir}/><//>
 <div class="grid lg:grid-cols-[320px_minmax(0,1fr)] gap-4 items-start"><div class="space-y-4 min-w-0"><${Card} t="Roda da vida"><${Aneis} vals=${vals} sel=${sel} setSel=${setSel} vivo=${vivo}/><p class="text-xs text-center my-2">Toque em um anel para ver só as metas daquela área.</p>${AREAS.map(([k, n, c]) => {
   const v = vivo?.k === k ? vivo.v : vals[k];
   return html`<label key=${k} class="flex items-center gap-2 py-1 text-sm"><i class="w-2 h-2 rounded-full flex-none" style=${{background: c}}></i><span class="w-[86px] flex-none">${n}</span><${Regua} v=${vals[k]} c=${c} rotulo=${n} muda=${x => muda(k, x)} aoVivo=${x => setVivo(x == null ? null : {k, v: x})}/><span class="w-10 text-right tabular-nums">${v}%</span></label>`;
 })}<//><${Card} t="Como 2027 vai ser"><${Sentimentos} l=${sent} set=${l =>
    up(x => {
      x.sent = l;
    })}/><//></div>
 <div class="space-y-3 min-w-0"><div class="flex flex-wrap gap-x-6 gap-y-1">${numeros.map(([v, u, l], i) => html`<p key=${i} class="text-sm"><b class="serif text-3xl font-normal text-[#C9184A] mr-1"><${Conta} v=${v} u=${u}/></b>${l}</p>`)}</div><div class="flex flex-wrap gap-2"><button class=${'chip ' + (sel ? '' : 'on')} aria-pressed=${!sel} onClick=${() => setSel(null)}>Todas</button>${AREAS.map(([k, n]) => html`<button key=${k} class=${'chip ' + (sel === k ? 'on' : '')} aria-pressed=${sel === k} onClick=${() => setSel(sel === k ? null : k)}>${n}</button>`)}</div>
 ${!lista.length && html`<p class="text-sm">Nenhuma meta aqui ainda. Toque em Nova meta para começar.</p>`}<div class="grid sm:grid-cols-2 gap-3 items-start" key=${sel || 'todas'}>${lista.map(cartao)}</div></div></div></div>`;
}

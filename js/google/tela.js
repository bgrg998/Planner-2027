// Google Calendar: semana, mês, arrastar e sincronização automática.
import {MES, SEM, add, br_, dt, hm, iso} from '../base/datas.js';
import {html, useEffect, useState} from '../base/react.js';
import {Card, Confirma} from '../componentes/basicos.js';
import {gConectar, gDesconectar, gLer, gOcultas, gSalvar, gToken, gVencendo} from './conectar.js';
import {G_ALT, gColunas, gDif, gDur, gFaixa, gK, gNoDia, gTexto} from './contas.js';
import {GForm} from './formulario.js';
import {gAlterar, gCriar, gExcluir, gHorario, gMudarAgenda, gRegra} from './gravar.js';
import {gCarregar, gEvento, gLocal} from './ler.js';

export function GoogleCal() {
  const domingo = k => add(k, -dt(k).getDay()),
    dia1 = k => k.slice(0, 8) + '01';
  const [agora, setAgora] = useState(() => gLocal(Date.now())),
    hoje = agora.dia;
  const [on, setOn] = useState(() => !!gToken()),
    [vencendo, setVencendo] = useState(gVencendo),
    [email, setEmail] = useState(() => gLer().email || ''),
    [erro, setErro] = useState(''),
    [busy, setBusy] = useState(false),
    [salvando, setSalvando] = useState(false);
  const [visao, setVisao] = useState('Semana'),
    [ref, setRef] = useState(hoje),
    [agendas, setAgendas] = useState([]),
    [eventos, setEventos] = useState([]),
    [janela, setJanela] = useState(null),
    [ocultas, setOcultas] = useState(gOcultas);
  const [balao, setBalao] = useState(null),
    [form, setForm] = useState(null),
    [arr, setArr] = useState(null);
  const pedido = React.useRef(0),
    emVoo = React.useRef(false),
    gravando = React.useRef(0),
    arrasto = React.useRef(null),
    arrastou = React.useRef(false),
    rolagem = React.useRef(null),
    colunas = React.useRef(null),
    solta = React.useRef(null);
  const ini = visao === 'Semana' ? domingo(ref) : domingo(dia1(ref));
  const nDias =
    visao === 'Semana'
      ? 7
      : Math.ceil((gDif(ini, dia1(ref)) + new Date(+ref.slice(0, 4), +ref.slice(5, 7), 0).getDate()) / 7) * 7;
  const dias = Array.from({length: nDias}, (_, i) => add(ini, i)),
    coberto = !!janela && janela.de <= ini && janela.ate >= add(ini, nDias);

  // Ler do Google. Se falhar, o que já estava na tela continua.
  const carregar = async quieto => {
    const n = ++pedido.current,
      de = add(ref, -50),
      ate = add(ref, 80);
    emVoo.current = true;
    if (!quieto) setBusy(true);
    try {
      const x = await gCarregar(de, ate);
      if (n !== pedido.current) return;
      const ruins = x.falhas.map(a => a.id);
      setAgendas(x.agendas);
      setEventos(l => [...x.eventos, ...l.filter(e => ruins.includes(e.agenda))]);
      setJanela({de, ate});
      setErro(x.falhas.length ? 'Não consegui ler: ' + x.falhas.map(a => a.nome).join(', ') + '.' : '');
      const p = x.agendas.find(a => a.principal);
      if (p) {
        setEmail(p.id);
        gSalvar({...gLer(), email: p.id});
      }
    } catch (e) {
      if (n !== pedido.current) return;
      setErro(e.message);
      if (e.reconectar) setOn(false);
    }
    emVoo.current = false;
    setBusy(false);
  };
  // Gravar no Google. Uma leitura que estava no meio é descartada, para não trazer dados velhos.
  const gravar = async fn => {
    let reler = emVoo.current,
      ok = true;
    pedido.current++;
    emVoo.current = false;
    setBusy(false);
    gravando.current++;
    setSalvando(true);
    setErro('');
    try {
      if ((await fn()) === 'reler') reler = true;
    } catch (e) {
      ok = false;
      setErro(e.message);
      if (e.reconectar) setOn(false);
    }
    gravando.current--;
    if (!gravando.current) setSalvando(false);
    if ((reler || emVoo.current) && gToken()) carregar(true);
    return ok;
  };
  const trocar = (e, novo) => setEventos(l => l.map(x => (gK(x) === gK(e) ? novo : x)));

  useEffect(() => {
    if (on && !coberto) carregar();
  }, [on, ini, nDias]);
  useEffect(() => {
    if (on && coberto) carregar(true);
  }, [on]);
  // Sincroniza a cada 60 s e ao voltar para a aba, mas nunca atrapalha uma edição
  const sinc = React.useRef(null);
  sinc.current = () => {
    if (
      on &&
      gToken() &&
      !document.hidden &&
      !balao &&
      !form &&
      !arrasto.current &&
      !emVoo.current &&
      !gravando.current
    )
      carregar(true);
  };
  useEffect(() => {
    const f = () => sinc.current(),
      i = setInterval(f, 6e4);
    document.addEventListener('visibilitychange', f);
    return () => {
      clearInterval(i);
      document.removeEventListener('visibilitychange', f);
    };
  }, []);
  useEffect(() => {
    const i = setInterval(() => {
      setAgora(gLocal(Date.now()));
      setVencendo(gVencendo());
      if (on && !gToken()) {
        setOn(false);
        setErro('A conexão com o Google venceu.');
      }
    }, 2e4);
    return () => clearInterval(i);
  }, [on]);
  useEffect(
    () => () => {
      pedido.current++;
      solta.current?.();
    },
    [],
  );
  useEffect(() => {
    if (visao === 'Semana' && rolagem.current) rolagem.current.scrollTop = 7 * G_ALT;
  }, [visao, !!janela]);
  useEffect(() => {
    if (!balao) return;
    const x = e => e.key === 'Escape' && setBalao(null);
    addEventListener('keydown', x);
    return () => removeEventListener('keydown', x);
  }, [balao]);

  const conectar = () => {
    setErro('');
    gConectar().then(
      () => {
        setVencendo(false);
        setOn(true);
      },
      e => setErro(e.message),
    );
  };
  const sair = () => {
    pedido.current++;
    emVoo.current = false;
    gDesconectar();
    setOn(false);
    setEmail('');
    setAgendas([]);
    setEventos([]);
    setJanela(null);
    setOcultas([]);
    setErro('');
    setBusy(false);
    setBalao(null);
  };
  const alterna = id => {
    const l = ocultas.includes(id) ? ocultas.filter(x => x !== id) : [...ocultas, id];
    setOcultas(l);
    localStorage.setItem('planner2027_google_ocultas', JSON.stringify(l));
  };
  const anda = n => {
    if (visao === 'Semana') return setRef(add(ref, 7 * n));
    const x = dt(dia1(ref));
    x.setMonth(x.getMonth() + n);
    setRef(iso(x));
  };
  const porId = Object.fromEntries(agendas.map(a => [a.id, a])),
    minha = agendas.find(a => a.principal && a.edita) || agendas.find(a => a.edita);
  const novo = (dia, o = {}) => {
    if (!minha) return setErro('Nenhuma agenda sua permite criar eventos.');
    setErro('');
    setForm({
      orig: null,
      titulo: '',
      dia,
      ate: dia,
      ini: 540,
      dur: 60,
      diaTodo: false,
      agenda: minha.id,
      rep: 'nao',
      ...o,
    });
  };
  const editar = e => {
    setBalao(null);
    setErro('');
    setForm({
      orig: e,
      titulo: e.titulo,
      dia: e.dia,
      ate: e.diaTodo ? e.ate : e.dia,
      ini: e.diaTodo ? 540 : e.ini,
      dur: e.diaTodo ? 60 : e.dur || 15,
      diaTodo: e.diaTodo,
      agenda: e.agenda,
      rep: 'nao',
    });
  };

  const salvar = async () => {
    const f = {...form, titulo: form.titulo.trim()},
      o = f.orig;
    if (!f.titulo) return setErro('Escreva um título para o evento.');
    if (f.diaTodo && f.ate < f.dia) return setErro('O último dia não pode ser antes do primeiro.');
    if (f.rep === 'uteis')
      while ([0, 6].includes(dt(f.dia).getDay())) {
        f.dia = add(f.dia, 1);
        f.ate = add(f.ate, 1);
      }
    const ok = await gravar(async () => {
      if (!o) {
        const r = await gCriar(f.agenda, {
          summary: f.titulo,
          ...gHorario(f),
          ...(f.rep !== 'nao' ? {recurrence: gRegra(f.rep, f.dia)} : {}),
        });
        if (f.rep !== 'nao') return 'reler';
        setEventos(l => [...l, gEvento(r, f.agenda)]);
        return;
      }
      if (f.agenda !== o.agenda) {
        await gMudarAgenda(o.agenda, o.id, f.agenda);
        trocar(o, {...o, agenda: f.agenda});
        setForm(x => x && {...x, orig: {...o, agenda: f.agenda}});
      }
      const mudou =
        f.diaTodo !== o.diaTodo ||
        f.dia !== o.dia ||
        (f.diaTodo ? f.ate !== o.ate : f.ini !== o.ini || f.dur !== o.dur) ||
        f.rep !== 'nao';
      const corpo = {
        ...(f.titulo !== o.titulo ? {summary: f.titulo} : {}),
        ...(mudou ? gHorario(f, true) : {}),
        ...(f.rep !== 'nao' ? {recurrence: gRegra(f.rep, f.dia)} : {}),
      };
      if (Object.keys(corpo).length) {
        const r = await gAlterar(f.agenda, o.id, corpo);
        if (f.rep !== 'nao') return 'reler';
        trocar({...o, agenda: f.agenda}, gEvento(r, f.agenda));
      }
    });
    if (ok) {
      setForm(null);
      if (ocultas.includes(f.agenda)) alterna(f.agenda);
      if (!dias.includes(f.dia)) setRef(f.dia);
    }
  };
  const apagar = (e, todos) => {
    setBalao(null);
    gravar(async () => {
      await gExcluir(e.agenda, todos ? e.serie : e.id);
      setEventos(l =>
        l.filter(x => !(x.agenda === e.agenda && (todos ? x.serie === e.serie || x.id === e.serie : x.id === e.id))),
      );
    });
  };
  const mover = (e, n) =>
    gravar(async () => {
      trocar(e, n);
      try {
        const r = await gAlterar(e.agenda, e.id, gHorario(n, true));
        trocar(n, gEvento(r, e.agenda));
      } catch (x) {
        trocar(n, e);
        throw x;
      }
    });

  // Arrastar (mouse): começa depois de 4 px, em passos de 15 min
  const pega = (ev, e, k, tipo) => {
    if (ev.button || ev.pointerType === 'touch' || !on || !porId[e.agenda]?.edita) return;
    ev.stopPropagation();
    solta.current?.();
    const larg = colunas.current.getBoundingClientRect().width / 7,
      col = gDif(ini, k),
      topo = rolagem.current.scrollTop,
      g = {x: ev.clientX, y: ev.clientY, novo: null};
    const passo = v => Math.round(v / 15) * 15;
    const move = m => {
      if (!arrasto.current) {
        if (Math.hypot(m.clientX - g.x, m.clientY - g.y) < 4) return;
        arrasto.current = g;
        setBalao(null);
      }
      const dy = ((m.clientY - g.y + rolagem.current.scrollTop - topo) / G_ALT) * 60,
        dx = Math.max(-col, Math.min(6 - col, Math.round((m.clientX - g.x) / larg)));
      if (tipo === 'fim') g.novo = {...e, dur: Math.max(15, passo(e.ini + e.dur + dy) - e.ini)};
      else if (gFaixa(e)) g.novo = {...e, dia: add(e.dia, dx), ...(e.diaTodo ? {ate: add(e.ate, dx)} : {})};
      else
        g.novo = {
          ...e,
          dia: add(e.dia, dx),
          ini: Math.abs(dy) < 7.5 ? e.ini : Math.max(0, Math.min(1425, passo(e.ini + dy))),
        };
      setArr(g.novo);
    };
    const fim = grava => {
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', up);
      removeEventListener('pointercancel', cancela);
      solta.current = null;
      if (!arrasto.current) return;
      arrasto.current = null;
      setArr(null);
      arrastou.current = true;
      setTimeout(() => (arrastou.current = false), 50);
      const n = g.novo;
      if (grava && n && (n.dia !== e.dia || n.ini !== e.ini || n.dur !== e.dur)) mover(e, n);
    };
    const up = () => fim(true),
      cancela = () => fim(false);
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', cancela);
    solta.current = cancela;
  };
  const abre = (ev, e) => {
    ev.stopPropagation();
    if (arrastou.current) return;
    const r = ev.currentTarget.getBoundingClientRect(),
      x = ev.clientX || r.left,
      y = ev.clientY || r.top;
    setBalao({e, x: Math.max(8, Math.min(x, innerWidth - 316)), y: Math.max(8, Math.min(y, innerHeight - 320))});
  };
  const toque = (e, k) => ({
    role: 'button',
    tabIndex: 0,
    onClick: ev => abre(ev, e),
    onKeyDown: ev => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        abre(ev, e);
      }
    },
    title: e.titulo,
    ...(k ? {onPointerDown: ev => pega(ev, e, k, 'mover')} : {}),
  });
  const cores = e => {
    const c = porId[e.agenda]?.cor || '#C9184A';
    return {background: c, color: gTexto(c)};
  };
  const quando = e =>
    e.diaTodo
      ? br_(e.dia) + (e.ate > e.dia ? ' a ' + br_(e.ate) : '') + ', dia todo'
      : br_(e.dia) + ', ' + hm(e.ini) + ' às ' + hm((e.ini + e.dur) % 1440) + ' (' + gDur(e.dur) + ')';

  const vis = eventos
    .filter(e => porId[e.agenda] && !ocultas.includes(e.agenda))
    .map(e => (arr && gK(arr) === gK(e) ? arr : e));
  const ordena = l =>
    [...l].sort((a, b) => gFaixa(b) - gFaixa(a) || (a.dia + hm(a.ini)).localeCompare(b.dia + hm(b.ini)));
  const chip = (e, k) =>
    html`<div key=${gK(e)} ...${toque(e, k)} class="truncate rounded px-1 text-[11px] leading-5 cursor-pointer" style=${cores(e)}>${gFaixa(e) ? '' : hm(e.ini) + ' '}${e.titulo}</div>`;

  const semana =
    () => html`<div ref=${rolagem} data-g="rolagem" class="overflow-auto border border-[var(--bd)] rounded-xl select-none" style=${{height: 'min(70vh,680px)'}}><div class="min-w-[640px]">
  <div class="sticky top-0 z-10 bg-white border-b border-[var(--bd)] grid" style=${{gridTemplateColumns: '48px repeat(7,minmax(0,1fr))'}}><small class="self-end text-[10px] p-1">dia todo</small>${dias.map(k => html`<div key=${k} class="border-l border-[var(--bd)] min-w-0"><div class=${'text-center py-1 text-sm ' + (k === hoje ? 'on rounded-b-xl' : '')}>${SEM[dt(k).getDay()]} <b>${+k.slice(8)}</b></div><div data-faixa=${k} class="min-h-[26px] max-h-[88px] overflow-y-auto p-[2px] space-y-[2px] cursor-pointer" onClick=${() => !arrastou.current && on && novo(k, {diaTodo: true})}>${vis.filter(e => gFaixa(e) && gNoDia(e, k)).map(e => chip(e, k))}</div></div>`)}</div>
  <div class="flex"><div class="w-[48px] flex-none">${Array.from({length: 24}, (_, i) => html`<div key=${i} class="text-[11px] text-right pr-1" style=${{height: G_ALT}}>${i}h</div>`)}</div>
  <div ref=${colunas} class="flex-1 grid relative" style=${{gridTemplateColumns: 'repeat(7,minmax(0,1fr))', height: 24 * G_ALT, backgroundImage: 'linear-gradient(var(--bd) 1px,transparent 1px)', backgroundSize: '100% ' + G_ALT + 'px'}}>${dias.map(
    k => html`<div key=${k} data-dia=${k} class=${'relative border-l border-[var(--bd)] cursor-pointer min-w-0 ' + (k === hoje ? 'bg-[#FFB3C1]/20' : '')} onClick=${ev => {
      if (arrastou.current || !on) return;
      const m = ((ev.clientY - ev.currentTarget.getBoundingClientRect().top) / G_ALT) * 60;
      novo(k, {ini: Math.max(0, Math.min(1410, Math.floor(m / 30) * 30))});
    }}>
   ${gColunas(
     vis.filter(e => !gFaixa(e) && gNoDia(e, k)),
     k,
   ).map(
     ({e, a, b, col, n, ultimo}) =>
       html`<div key=${gK(e)} ...${toque(e, k)} class=${'absolute overflow-hidden rounded-lg px-1 text-[11px] leading-tight border border-white ' + (arr && gK(arr) === gK(e) ? 'opacity-80 z-[5] shadow-lg' : '')} style=${{...cores(e), top: (a / 60) * G_ALT, height: Math.max(20, ((b - a) / 60) * G_ALT), left: (col / n) * 100 + '%', width: 100 / n + '%', cursor: porId[e.agenda].edita ? 'grab' : 'pointer'}}><b>${e.titulo}</b> <span class="text-[10px]">(${gDur(e.dur)})</span>${b - a >= 45 && html`<div class="text-[10px]">${hm(e.ini)}</div>`}${ultimo && porId[e.agenda].edita && html`<div data-puxa class="absolute bottom-0 inset-x-0 h-[6px]" style=${{cursor: 'ns-resize'}} onPointerDown=${ev => pega(ev, e, k, 'fim')}></div>`}</div>`,
   )}
   ${k === hoje && html`<div data-agora class="absolute inset-x-0 border-t-2 border-[#C9184A] pointer-events-none z-[6]" style=${{top: (agora.min / 60) * G_ALT}}><i class="absolute -left-1 -top-[5px] w-2 h-2 rounded-full bg-[#C9184A]"></i></div>`}</div>`,
  )}</div></div></div></div>`;
  const mes = () =>
    html`<div class="grid grid-cols-7 gap-1">${SEM.map(x => html`<b key=${x} class="text-center text-xs">${x}</b>`)}${dias.map(
      k => {
        const l = ordena(vis.filter(e => gNoDia(e, k)));
        return html`<div key=${k} data-mes=${k} role="button" tabIndex="0" aria-label=${'Abrir a semana de ' + br_(k)} class=${'min-h-[84px] min-w-0 rounded-lg border border-[var(--bd)] p-1 space-y-[2px] cursor-pointer ' + (k.slice(0, 7) === ref.slice(0, 7) ? '' : 'opacity-50')} onClick=${() => {
          setRef(k);
          setVisao('Semana');
        }} onKeyDown=${ev => {
          if (ev.key === 'Enter' && ev.target === ev.currentTarget) {
            setRef(k);
            setVisao('Semana');
          }
        }}><span class=${'text-xs inline-block px-1 rounded-full ' + (k === hoje ? 'on' : '')}>${+k.slice(8)}</span>${l.slice(0, 3).map(e => chip(e))}${l.length > 3 && html`<p class="text-[10px]">+ ${l.length - 3}</p>`}</div>`;
      },
    )}</div>`;
  const b = balao?.e,
    ag = b && porId[b.agenda];
  return html`<div class="space-y-4">
 <${Card}><div class="flex flex-wrap gap-2 items-center">${on ? html`<span class="text-sm">Google conectado: <b>${email}</b></span>${vencendo && html`<button class="btn" onClick=${conectar}>Renovar conexão</button>`}` : html`<button class="btn" onClick=${conectar}>${email ? 'Reconectar Google' : 'Conectar Google Calendar'}</button>${email && html`<span class="text-sm">${email}</span>`}`}${(on || email) && html`<button class="chip" onClick=${sair}>Desconectar</button>`}<span role="status" class="text-xs ml-auto">${salvando ? 'Salvando…' : busy ? 'Carregando…' : ''}</span></div>
 ${erro && !form && html`<p role="alert" class="text-sm mt-3 rounded-xl bg-[#FFF0F3] p-3">${erro}</p>`}${!on && !email && html`<p class="text-sm mt-3">Conecte para ver, criar e editar os seus eventos do Google aqui.</p>`}<//>
 ${
   (on || janela) &&
   html`<${Card}><div class="flex flex-wrap gap-2 items-center mb-3"><button class="chip" onClick=${() => setRef(hoje)}>Hoje</button><button class="chip" aria-label="Anterior" onClick=${() => anda(-1)}>‹</button><button class="chip" aria-label="Próximo" onClick=${() => anda(1)}>›</button><h3 class="flex-1">${visao === 'Mês' ? MES[+ref.slice(5, 7) - 1] + ' ' + ref.slice(0, 4) : br_(ini) + ' a ' + br_(add(ini, 6))}</h3>${['Semana', 'Mês'].map(v => html`<button key=${v} class=${'chip ' + (visao === v ? 'on' : '')} onClick=${() => setVisao(v)}>${v}</button>`)}${on && minha && html`<button class="btn" onClick=${() => novo(visao === 'Semana' && dias.includes(hoje) ? hoje : visao === 'Semana' ? ini : ref)}>+ Evento</button>`}</div>
 ${
   agendas.length > 0 &&
   html`<div class="flex flex-wrap gap-2 mb-3">${agendas.map(a => {
     const v = !ocultas.includes(a.id);
     return html`<button key=${a.id} class="chip !text-xs" aria-pressed=${v} style=${{opacity: v ? 1 : 0.45}} onClick=${() => alterna(a.id)}><i class="w-3 h-3 rounded-full" style=${{background: v ? a.cor : 'transparent', border: '2px solid ' + a.cor}}></i>${a.nome}</button>`;
   })}</div>`
 }
 ${visao === 'Semana' ? semana() : mes()}<//>`
 }
 ${
   b &&
   ag &&
   html`<div class="fixed inset-0 z-40" onClick=${() => setBalao(null)}><div role="dialog" aria-label="Detalhes do evento" class="card absolute w-[300px] max-h-[312px] overflow-y-auto shadow-xl" style=${{left: balao.x, top: balao.y}} onClick=${ev => ev.stopPropagation()}><h3 class="break-words">${b.titulo}</h3><p class="text-sm">${quando(b)}</p><p class="text-xs flex gap-2 items-center my-1"><i class="w-3 h-3 rounded-full flex-none" style=${{background: ag.cor}}></i>${ag.nome}${ag.edita ? '' : ' · só leitura'}</p>${b.local && html`<p class="text-xs break-words">${b.local}</p>`}${b.desc && html`<p class="text-xs break-words whitespace-pre-wrap my-1">${b.desc}</p>`}
 <div class="flex flex-wrap gap-2 mt-2">${ag.edita && html`<button class="btn" onClick=${() => editar(b)}>${b.serie ? 'Editar este' : 'Editar'}</button><${Confirma} texto=${b.serie ? 'Excluir este' : 'Excluir'} pergunta="Confirmar exclusão?" fn=${() => apagar(b)}/>${b.serie && html`<${Confirma} texto="Excluir todos" pergunta="Excluir a série toda?" fn=${() => apagar(b, true)}/>`}`}${b.link && html`<a class="chip" target="_blank" rel="noopener" href=${b.link}>Abrir no Google</a>`}<button class="chip" onClick=${() => setBalao(null)}>Fechar</button></div></div></div>`
 }
 ${
   form &&
   html`<${GForm} f=${form} setF=${setForm} agendas=${agendas} salvar=${salvar} fechar=${() => {
     setForm(null);
     setErro('');
   }} on=${on} conectar=${conectar} erro=${erro} busy=${salvando}/>`
 }
 </div>`;
}

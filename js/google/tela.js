// Tela do Calendário: semana ou mês, painel do dia, arrastar e sincronização automática.
import {MES, SEM, add, br_, dt, hm, iso} from '../base/datas.js';
import {html, useEffect, useState} from '../base/react.js';
import {Card, Confirma, I, useMob} from '../componentes/basicos.js';
import {CAMADAS, gApagaDoPlanner, gDoPlanner, gMarcaEnviado, gMudados, gPendentes} from './compromissos.js';
import {gConectar, gDesconectar, gLer, gOcultas, gSalvar, gToken, gVencendo} from './conectar.js';
import {G_ALT, gColunas, gDif, gDur, gFaixa, gK, gNoDia, gTexto} from './contas.js';
import {GForm} from './formulario.js';
import {gAlterar, gCriar, gExcluir, gHorario, gMudarAgenda, gRegra} from './gravar.js';
import {gCarregar, gEvento, gLocal} from './ler.js';
import {AjustarRotina} from './rotina.js';

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export function GoogleCal({s, up, d}) {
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
    [arr, setArr] = useState(null),
    [aviso, setAviso] = useState(''),
    [ajustes, setAjustes] = useState(false),
    [conta, setConta] = useState(false),
    mob = useMob();
  const pedido = React.useRef(0),
    emVoo = React.useRef(false),
    gravando = React.useRef(0),
    arrasto = React.useRef(null),
    arrastou = React.useRef(false),
    rolagem = React.useRef(null),
    colunas = React.useRef(null),
    solta = React.useRef(null),
    painel = React.useRef(null),
    diaTopo = React.useRef(d);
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
    if (visao === 'Semana' && rolagem.current) rolagem.current.scrollTop = 6.7 * G_ALT; // um pouco antes das 7h
  }, [visao, !!janela]);
  useEffect(() => {
    if (!balao) return;
    const x = e => e.key === 'Escape' && setBalao(null);
    addEventListener('keydown', x);
    return () => removeEventListener('keydown', x);
  }, [balao]);

  useEffect(() => {
    if (!aviso) return;
    const i = setTimeout(() => setAviso(''), 5000);
    return () => clearTimeout(i);
  }, [aviso]);
  // O campo "Dia", no alto da página, também leva o calendário para a data
  useEffect(() => {
    if (d !== diaTopo.current) setRef(d);
    diaTopo.current = d;
  }, [d]);
  // Compromissos do planner que já estão no Google acompanham o que mudou lá
  useEffect(() => {
    const l = gMudados(s, eventos);
    if (l.length)
      up(x =>
        l.forEach(({novo, agenda, g}) => {
          x.ev = x.ev.map(e => (e.id === novo.id ? novo : e));
          gMarcaEnviado(x, novo, agenda, g);
        }),
      );
  }, [eventos]);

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
    setConta(false);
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
      up(x => gApagaDoPlanner(x, e.agenda, todos ? e.serie : e.id));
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
  // Camadas do planner junto com os eventos do Google
  CAMADAS.forEach(a => (porId[a.id] = a));
  const mostra = id => !ocultas.includes(id),
    semAgenda = on && !minha,
    prontos = {};
  const noDia = k =>
    (prontos[k] ||= [
      ...vis.filter(e => gNoDia(e, k)),
      ...gDoPlanner(s, k, !!janela).filter(e => mostra(e.agenda)),
    ]);
  const pend = gPendentes(s, hoje);
  // Envia para a agenda principal. O que já tinha ido e foi remarcado é atualizado, não duplicado.
  const enviar = async lista => {
    setBalao(null);
    if (!on) return conectar();
    const ok = await gravar(async () => {
      for (const e of lista) {
        const corpo = {summary: e.titulo, description: e.desc},
          ja = s.noGoogle[e.id];
        let r,
          agenda = ja?.a || minha.id;
        if (ja)
          try {
            r = await gAlterar(agenda, ja.g, {...corpo, ...gHorario(e, true), status: 'confirmed'});
          } catch (x) {
            if (!/erro 4(04|10)|\b(Not Found|deleted)\b/i.test(x.message)) throw x;
          }
        if (!r) {
          agenda = minha.id;
          r = await gCriar(agenda, {...corpo, ...gHorario(e)});
        }
        const novoEv = gEvento(r, agenda);
        setEventos(l => [...l.filter(x => gK(x) !== gK(novoEv)), novoEv]);
        up(x => gMarcaEnviado(x, e, agenda, r.id));
      }
    });
    if (ok)
      setAviso(
        lista.length > 1
          ? lista.length + ' compromissos enviados para o Google.'
          : '“' + lista[0].titulo + '” enviado para o Google.',
      );
  };
  const criar = k => (on ? novo(k) : conectar());
  // Em tela estreita o painel do dia fica embaixo: rola um pouco para ele aparecer
  const abreDia = k => {
    setRef(k);
    const p = painel.current?.getBoundingClientRect();
    if (p && innerWidth < 1024 && p.top > innerHeight - 200)
      scrollBy({top: p.top - innerHeight * 0.55, behavior: 'smooth'});
  };

  const num = k => +k.slice(8),
    m3 = k => MES[+k.slice(5, 7) - 1].slice(0, 3).toLowerCase(),
    fimS = add(ini, 6);
  const titulo =
    visao === 'Mês'
      ? MES[+ref.slice(5, 7) - 1] + ' ' + ref.slice(0, 4)
      : num(ini) +
        (m3(ini) !== m3(fimS) ? ' ' + m3(ini) : '') +
        ' a ' +
        num(fimS) +
        ' ' +
        m3(fimS) +
        ' ' +
        fimS.slice(0, 4);
  const seta = (n, rotulo) =>
    html`<button class="cal-seta" aria-label=${rotulo} onClick=${() => anda(n)}><${I} n=${n < 0 ? 'ChevronLeft' : 'ChevronRight'} s=${20}/></button>`;
  const estilo = e =>
    e.agenda === 'pl-so' ? {background: '#fff', color: '#C9184A', border: '1.5px dashed #C9184A'} : cores(e);

  const conexao = html`<div class="relative">${
    on
      ? html`<button class="cal-leve" aria-expanded=${conta} onClick=${() => setConta(!conta)}><i class="w-2 h-2 rounded-full bg-[#2E9E5B]"></i>Google<${I} n="ChevronDown" s=${14}/></button>`
      : html`<button class="btn" onClick=${conectar}>${email ? 'Reconectar Google' : 'Conectar Google Calendar'}</button>`
  }${conta && html`<div class="fixed inset-0 z-30" onClick=${() => setConta(false)}></div><div class="card fixed inset-x-3 bottom-24 md:absolute md:inset-auto md:left-0 md:top-full md:mt-1 z-40 md:w-[230px] text-sm shadow-xl"><p class="mb-2 break-words">Conectado como <b>${email}</b></p><button class="chip" onClick=${sair}>Desconectar</button></div>`}</div>
 ${vencendo && on && html`<button class="btn" onClick=${conectar}>Renovar conexão</button>`}${!on && email && html`<button class="chip" onClick=${sair}>Desconectar</button>`}`;
  const legenda = [...agendas, ...CAMADAS].map(a => {
    const v = mostra(a.id),
      so = a.id === 'pl-so';
    return html`<button key=${a.id} class="cal-leve" aria-pressed=${v} style=${{opacity: v ? 1 : 0.45}} onClick=${() => alterna(a.id)}><i class=${'w-3 h-3 rounded-full ' + (so ? 'border-2 border-dashed' : '')} style=${so ? {borderColor: a.cor} : {background: v ? a.cor : 'transparent', border: '2px solid ' + a.cor}}></i>${a.nome}</button>`;
  });

  const semana = () => {
    const lado = mob ? 26 : 44;
    return html`<div ref=${rolagem} data-g="rolagem" class="cal-grade overflow-auto border border-[var(--bd)] rounded-xl select-none" style=${{height: mob ? '46vh' : 'min(68vh,680px)'}}>
  <div data-cab class="sticky top-0 z-10 bg-white border-b border-[var(--bd)] grid" style=${{gridTemplateColumns: lado + 'px repeat(7,minmax(0,1fr))'}}><span></span>${dias.map(
    k => {
      const f = noDia(k).filter(gFaixa),
        nome = SEM[dt(k).getDay()];
      return html`<div key=${k} data-cabdia=${k} role="button" tabIndex="0" aria-pressed=${k === ref} aria-label=${'Ver ' + DIAS[dt(k).getDay()] + ', ' + num(k) + (f.length ? '. Dia todo: ' + f.map(e => e.titulo).join(', ') : '')} class=${'cal-dia ' + (k === ref ? 'cal-sel' : '')} onClick=${() => abreDia(k)} onKeyDown=${e => e.key === 'Enter' && abreDia(k)}><span>${mob ? nome[0] : nome}</span><b class=${k === hoje ? 'cal-hoje' : ''}>${num(k)}</b>${f.length > 0 && html`<i title=${'Dia todo: ' + f.map(e => e.titulo).join(', ')} class="w-2 h-2 rounded-full flex-none" style=${{background: porId[f[0].agenda].cor}}></i>`}</div>`;
    },
  )}</div>
  <div class="grid" style=${{gridTemplateColumns: lado + 'px minmax(0,1fr)'}}><div>${Array.from({length: 24}, (_, i) => html`<div key=${i} class="text-[11px] text-right pr-1" style=${{height: G_ALT}}>${i}h</div>`)}</div>
  <div ref=${colunas} class="grid relative" style=${{gridTemplateColumns: 'repeat(7,minmax(0,1fr))', height: 24 * G_ALT, backgroundImage: 'linear-gradient(var(--bd) 1px,transparent 1px)', backgroundSize: '100% ' + G_ALT + 'px'}}>${dias.map(
    k => {
      const l = noDia(k).filter(e => !gFaixa(e));
      return html`<div key=${k} data-dia=${k} class="relative border-l border-[var(--bd)] cursor-pointer min-w-0" onClick=${ev => {
        if (arrastou.current) return;
        if (mob) return abreDia(k); // no celular a coluna é estreita: o toque escolhe o dia
        if (!on) return;
        const m = ((ev.clientY - ev.currentTarget.getBoundingClientRect().top) / G_ALT) * 60;
        novo(k, {ini: Math.max(0, Math.min(1410, Math.floor(m / 30) * 30))});
      }}>
   ${l.filter(e => e.agenda === 'pl-rotina').map(e => html`<div key=${e.id} data-rotina class=${'cal-rotina ' + (e.cat === 'Respiro' ? 'cal-respiro' : '')} style=${{top: (e.ini / 60) * G_ALT, height: (e.dur / 60) * G_ALT}}>${mob || e.dur < 30 ? '' : e.titulo}</div>`)}
   ${gColunas(
     l.filter(e => e.agenda !== 'pl-rotina'),
     k,
   ).map(
     ({e, a, b, col, n, ultimo}) =>
       html`<div key=${gK(e)} ...${toque(e, k)} class=${'absolute overflow-hidden rounded-lg px-1 text-[11px] leading-tight border border-white ' + (arr && gK(arr) === gK(e) ? 'opacity-80 z-[5] shadow-lg' : '')} style=${{...estilo(e), top: (a / 60) * G_ALT, height: Math.max(20, ((b - a) / 60) * G_ALT), left: (col / n) * 100 + '%', width: 100 / n + '%', cursor: porId[e.agenda].edita ? 'grab' : 'pointer'}}><b>${e.titulo}</b>${!mob && html` <span class="text-[10px]">(${gDur(e.dur)})</span>${b - a >= 45 && html`<div class="text-[10px]">${hm(e.ini)}</div>`}`}${ultimo && porId[e.agenda].edita && html`<div data-puxa class="absolute bottom-0 inset-x-0 h-[6px]" style=${{cursor: 'ns-resize'}} onPointerDown=${ev => pega(ev, e, k, 'fim')}></div>`}</div>`,
   )}
   ${k === hoje && html`<div data-agora class="absolute inset-x-0 border-t-2 border-[#C9184A] pointer-events-none z-[6]" style=${{top: (agora.min / 60) * G_ALT}}><i class="absolute -left-1 -top-[5px] w-2 h-2 rounded-full bg-[#C9184A]"></i></div>`}</div>`;
    },
  )}</div></div></div>`;
  };
  const mes = () =>
    html`<div class="grid grid-cols-7 gap-1">${SEM.map(x => html`<b key=${x} class="text-center text-xs">${x}</b>`)}${dias.map(
      k => {
        const l = ordena(noDia(k).filter(e => e.agenda !== 'pl-rotina' || e.diaTodo));
        return html`<div key=${k} data-mes=${k} role="button" tabIndex="0" aria-pressed=${k === ref} aria-label=${'Ver ' + br_(k)} class=${'min-h-[84px] min-w-0 rounded-lg border p-1 space-y-[2px] cursor-pointer ' + (k === ref ? 'border-[#C9184A] ' : 'border-[var(--bd)] ') + (k.slice(0, 7) === ref.slice(0, 7) ? '' : 'opacity-50')} onClick=${() => abreDia(k)} onKeyDown=${ev => ev.key === 'Enter' && ev.target === ev.currentTarget && abreDia(k)}><span class=${'text-xs ' + (k === hoje ? 'cal-hoje' : '')}>${num(k)}</span>${l.slice(0, 3).map(e => html`<div key=${gK(e)} ...${toque(e)} class="truncate rounded px-1 text-[11px] leading-5 cursor-pointer" style=${estilo(e)}>${gFaixa(e) || mob ? '' : hm(e.ini) + ' '}${e.titulo}</div>`)}${l.length > 3 && html`<p class="text-[10px]">+ ${l.length - 3}</p>`}</div>`;
      },
    )}</div>`;

  // Painel do dia escolhido
  const lista = () => {
    const l = ordena(noDia(ref)),
      soltos = l.filter(e => !gFaixa(e) && e.agenda !== 'pl-rotina');
    if (!l.length) return html`<p class="text-sm py-2">Nada marcado neste dia.</p>`;
    return html`<div class="divide-y divide-[var(--bd)]">${l.map(e => {
      const cheio = gFaixa(e),
        rotina = e.agenda === 'pl-rotina',
        so = e.agenda === 'pl-so',
        conf =
          cheio || rotina ? [] : soltos.filter(y => y !== e && y.ini < e.ini + e.dur && e.ini < y.ini + y.dur);
      return html`<div key=${gK(e)} data-item class="flex gap-2 items-start py-2"><span class=${'w-12 flex-none ' + (cheio ? 'text-xs' : 'text-sm')}>${cheio ? 'dia todo' : hm(e.ini)}</span><i class=${'w-1 self-stretch rounded-full flex-none ' + (so ? 'border-l-2 border-dashed border-[#C9184A]' : '')} style=${so ? {} : {background: porId[e.agenda].cor}}></i><div class="flex-1 min-w-0 break-words"><div ...${rotina ? {} : toque(e)} class=${rotina ? '' : 'cursor-pointer'}>${rotina ? e.titulo : html`<b>${e.titulo}</b>`}<p class="text-xs">${cheio ? '' : 'até ' + hm((e.ini + e.dur) % 1440) + ' · '}${e.enviado ? 'Já no Google' : porId[e.agenda].nome}</p>${conf.length > 0 && html`<p class="text-xs font-bold text-[#C9184A]">No mesmo horário: ${conf.map(y => y.titulo).join(', ')}</p>`}</div>${so && !e.enviado && html`<button class="chip !text-xs mt-1" disabled=${salvando || semAgenda} onClick=${() => enviar([e])}>Enviar para o Google</button>`}</div></div>`;
    })}</div>`;
  };
  const folga = !!s.folga[ref];

  const b = balao?.e,
    ag = b && porId[b.agenda],
    doEv = b && ag?.id === 'pl-so' && s.ev.some(e => e.id === b.id);
  return html`<div class="space-y-3">
 ${erro && !form && html`<p role="alert" class="text-sm rounded-xl bg-[#FFF0F3] p-3">${erro}</p>`}
 ${!on && !email && html`<p class="text-sm rounded-xl bg-[#FFF5F7] p-3">Conecte o Google para ver e criar os seus eventos. Enquanto isso, aqui aparece o que está no planner.</p>`}
 ${pend.length > 0 && html`<div data-pend class="flex flex-wrap items-center gap-2 rounded-2xl bg-[#FFF5F7] px-3 py-2 text-sm"><span class="flex-1 basis-48"><b>${pend.length} ${pend.length > 1 ? 'compromissos ainda não estão' : 'compromisso ainda não está'} no Google.</b> Próximo: ${pend[0].titulo}, ${num(pend[0].dia)} ${m3(pend[0].dia)}.</span><button class="chip bg-white" disabled=${salvando || semAgenda} onClick=${() => enviar(pend)}>${pend.length > 1 ? 'Enviar todos para o Google' : 'Enviar para o Google'}</button></div>`}
 <div class="grid lg:grid-cols-[minmax(0,1fr)_270px] gap-4 items-start"><${Card}>
 <div class="cal-barra flex flex-wrap gap-x-3 gap-y-2 items-center mb-2"><div class="cal-trio">${seta(-1, 'Anterior')}<button onClick=${() => setRef(hoje)}>Hoje</button>${seta(1, 'Próximo')}</div><h3 class="flex-1 whitespace-nowrap">${titulo}</h3><div class="cal-seg" role="group" aria-label="Visão">${['Semana', 'Mês'].map(v => html`<button key=${v} aria-pressed=${visao === v} onClick=${() => setVisao(v)}>${v}</button>`)}</div><button class="btn" disabled=${semAgenda} onClick=${() => criar(ref)}><${I} n="Plus" s=${16}/>Evento</button></div>
 <div class="cal-legenda flex flex-wrap gap-1 items-center mb-2">${conexao}${legenda}<button class="cal-leve" onClick=${() => setAjustes(true)}><${I} n="SlidersHorizontal" s=${15}/>Ajustar rotina</button></div>
 <p role="status" class="text-xs min-h-[16px] mb-1">${salvando ? 'Salvando…' : busy ? 'Carregando…' : aviso}</p>
 ${visao === 'Semana' ? semana() : mes()}<//>
 <div ref=${painel} data-painel=${ref}><${Card}><div class="flex items-center gap-1"><h3 class="flex-1 whitespace-nowrap">${DIAS[dt(ref).getDay()]}, ${num(ref)} ${m3(ref)}</h3><button class="cal-seta cal-cheia" aria-label="Novo evento neste dia" disabled=${semAgenda} onClick=${() => criar(ref)}><${I} n="Plus" s=${17}/></button></div>
 ${ref.startsWith('2027') && html`<button class="cal-leve -ml-2" aria-pressed=${folga} title="Esconde trabalho e faculdade neste dia" onClick=${() =>
   up(x => {
     x.folga[ref] = !x.folga[ref];
   })}><${I} n=${folga ? 'Check' : 'Coffee'} s=${15}/>${folga ? 'Dia de folga' : 'Marcar folga'}</button>`}${lista()}<//></div></div>
 ${
   b &&
   ag &&
   html`<div class="fixed inset-0 z-40" onClick=${() => setBalao(null)}><div role="dialog" aria-label="Detalhes do evento" class="card absolute w-[300px] max-h-[312px] overflow-y-auto shadow-xl" style=${{left: balao.x, top: balao.y}} onClick=${ev => ev.stopPropagation()}><h3 class="break-words">${b.titulo}</h3><p class="text-sm">${quando(b)}</p><p class="text-xs flex gap-2 items-center my-1"><i class="w-3 h-3 rounded-full flex-none" style=${{background: ag.cor}}></i>${b.enviado ? 'Já no Google' : ag.nome}${ag.edita || ag.planner ? '' : ' · só leitura'}</p>${b.local && html`<p class="text-xs break-words">${b.local}</p>`}${b.desc && html`<p class="text-xs break-words whitespace-pre-wrap my-1">${b.desc}</p>`}${ag.id === 'pl-so' && !b.enviado && html`<p class="text-xs my-1">${doEv ? 'Para editar, envie para o Google.' : /^(unha|sob)\d/.test(b.id) ? 'Para mudar, use Ajustar rotina.' : 'Para mudar, use a aba Saúde.'}</p>`}
 <div class="flex flex-wrap gap-2 mt-2">${ag.id === 'pl-so' && !b.enviado && html`<button class="btn" disabled=${salvando || semAgenda} onClick=${() => enviar([b])}>Enviar para o Google</button>`}${doEv && !b.enviado && html`<${Confirma} texto="Excluir" pergunta="Confirmar exclusão?" fn=${() => {
   setBalao(null);
   up(x => {
     x.ev = x.ev.filter(e => e.id !== b.id);
     delete x.noGoogle[b.id];
   });
 }}/>`}${ag.edita && html`<button class="btn" onClick=${() => editar(b)}>${b.serie ? 'Editar este' : 'Editar'}</button><${Confirma} texto=${b.serie ? 'Excluir este' : 'Excluir'} pergunta="Confirmar exclusão?" fn=${() => apagar(b)}/>${b.serie && html`<${Confirma} texto="Excluir todos" pergunta="Excluir a série toda?" fn=${() => apagar(b, true)}/>`}`}${b.link && html`<a class="chip" target="_blank" rel="noopener" href=${b.link}>Abrir no Google</a>`}<button class="chip" onClick=${() => setBalao(null)}>Fechar</button></div></div></div>`
 }
 ${ajustes && html`<${AjustarRotina} s=${s} up=${up} fechar=${() => setAjustes(false)}/>`}
 ${
   form &&
   html`<${GForm} f=${form} setF=${setForm} agendas=${agendas} salvar=${salvar} fechar=${() => {
     setForm(null);
     setErro('');
   }} on=${on} conectar=${conectar} erro=${erro} busy=${salvando}/>`
 }
 </div>`;
}

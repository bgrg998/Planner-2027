// Calendário > Calendário do planner.
import {FER, MES, SEM, add, dt} from '../base/datas.js';
import {gcal, ics} from '../base/exportar-agenda.js';
import {uid} from '../base/formatos.js';
import {html, useState} from '../base/react.js';
import {Card, I, In} from '../componentes/basicos.js';
import {Month, MonthNav} from '../componentes/mes.js';
import {EST, consEv} from '../dados/calculos.js';

export function Agenda({s, up, d, setD}) {
  const [view, setView] = useState('Mensal'),
    [f, setF] = useState(null),
    [msg, setMsg] = useState('');
  const novo = (date, time = '09:00') => {
    setD(date);
    setF({date, time, title: '', desc: ''});
  };
  const save = () => {
    if (!f.title.trim() || !f.date.startsWith('2027')) return setMsg('Informe um título e uma data de 2027.');
    up(x => {
      x.ev = f.id ? x.ev.map(e => (e.id === f.id ? f : e)) : [...x.ev, {...f, id: uid()}];
    });
    setF(null);
    setMsg('');
  };
  const all = [...s.ev, ...consEv(s)];
  const has = k => all.filter(e => e.date === k).sort((a, b) => a.time.localeCompare(b.time));
  const week = add(d, -dt(d).getDay()),
    days = [0, 1, 2, 3, 4, 5, 6].map(i => add(week, i));
  const cell = mini => (k, n) =>
    html`<button key=${k} title=${FER[k.slice(5)] || ''} onClick=${() => {
      setD(k);
      if (mini) setView('Mensal');
    }} class=${'rounded-lg border border-[var(--bd)] overflow-hidden ' + (mini ? 'text-xs py-1 ' : 'min-h-[64px] p-1 text-sm text-left ') + (k === d ? 'on' : FER[k.slice(5)] ? 'bg-[#FFB3C1]/50' : '')}>${n}${
      mini
        ? has(k).length
          ? '•'
          : ''
        : html`<div class="text-[10px] truncate">${FER[k.slice(5)]}</div>${has(k)
            .slice(0, 2)
            .map(e => html`<div key=${e.id} class="text-[10px] truncate font-bold">${e.title}</div>`)}`
    }</button>`;
  const list = view === 'Anual' ? all : view === 'Mensal' ? has(d) : all.filter(e => days.includes(e.date));
  return html`<div class="space-y-4">
  <div class="flex flex-wrap gap-2">${['Anual', 'Mensal', 'Semanal'].map(v => html`<button key=${v} class=${'chip ' + (view === v ? 'on' : '')} onClick=${() => setView(v)}>${v}</button>`)}<button class="btn ml-auto" onClick=${() => novo(d)}><${I} n="Plus"/>Novo evento</button><button class="chip" onClick=${() => ics(all, setMsg)}><${I} n="Download"/>Exportar .ICS</button></div>
  ${msg && html`<p role="status" class="font-bold">${msg}</p>`}
  ${
    f &&
    html`<${Card} t=${f.id ? 'Editar evento' : 'Novo evento'}><div class="grid sm:grid-cols-2 gap-2">${[
      ['title', 'text', 'Título'],
      ['desc', 'text', 'Descrição'],
      ['date', 'date'],
      ['time', 'time'],
    ].map(
      ([k, t, p]) => html`<${In} key=${k} type=${t} v=${f[k]} placeholder=${p} set=${v => setF({...f, [k]: v})}/>`,
    )}</div><div class="flex gap-2 mt-3"><button class="btn" onClick=${save}>Salvar evento</button><button class="chip" onClick=${() => setF(null)}>Cancelar</button></div><//>`
  }
  ${
    view === 'Anual' &&
    html`<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">${MES.map(
      (n, m) =>
        html`<${Card} key=${n} t=${n}><${Month} m=${m} mini cell=${cell(true)}/>${Object.entries(FER)
          .filter(([k]) => +k.slice(0, 2) === m + 1)
          .map(([k, v]) => html`<p key=${k} class="text-xs mt-1">${k.slice(3)}: ${v}</p>`)}<//>`,
    )}</div>`
  }
  ${view === 'Mensal' && html`<${Card}><${MonthNav} d=${d} setD=${setD}/><${Month} m=${dt(d).getMonth()} cell=${cell(false)}/><//>`}
  ${
    view === 'Semanal' &&
    html`<${Card}><div class="flex justify-between mb-2"><button class="chip" onClick=${() => setD(add(d, -7))}>Semana anterior</button><button class="chip" onClick=${() => setD(add(d, 7))}>Próxima semana</button></div><div class="overflow-x-auto"><div class="grid min-w-[640px]" style=${{gridTemplateColumns: '45px repeat(7,1fr)'}}><i></i>${days.map(k => html`<b key=${k} class="text-center text-sm">${SEM[dt(k).getDay()]} ${k.slice(8)}/${k.slice(5, 7)}</b>`)}${Array.from(
      {length: 18},
      (_, i) => i + 6,
    ).map(hr => [
      html`<small key=${hr}>${hr}h</small>`,
      ...days.map(
        k =>
          html`<div key=${k + hr} onClick=${() => k.startsWith('2027') && novo(k, String(hr).padStart(2, '0') + ':00')} class="border border-[var(--bd)] min-h-[34px] text-[11px] cursor-pointer">${has(
            k,
          )
            .filter(e => Math.min(23, Math.max(6, parseInt(e.time) || 9)) === hr)
            .map(
              e =>
                html`<div key=${e.id} class="on rounded px-1" onClick=${ev => {
                  ev.stopPropagation();
                  e.ro || setF(e);
                }}>${e.time} ${e.title}</div>`,
            )}</div>`,
      ),
    ])}</div></div><//>`
  }
  <${Estetica} s=${s} up=${up}/>
  <${Card} t=${view === 'Anual' ? 'Todos os eventos' : view === 'Mensal' ? 'Eventos de ' + d.split('-').reverse().join('/') : 'Eventos da semana'}>${!list.length && html`<p>Nenhum evento. Use “Novo evento” para agendar.</p>`}${[
    ...list,
  ]
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .map(
      e =>
        html`<div key=${e.id} class="flex flex-wrap gap-2 items-center py-2 border-b border-[var(--bd)]"><div class="flex-1 basis-48"><b>${e.title}</b><p class="text-sm">${e.date.split('-').reverse().join('/')} às ${e.time}. ${e.desc}</p></div><a class="btn" target="_blank" rel="noopener" href=${gcal(e)}>Adicionar ao Google Agenda</a>${
          e.ro
            ? html`<small>${e.title.startsWith('Unha') || e.title.startsWith('Sobrancelha') ? 'Editar em Recorrências' : 'Editar na aba Saúde'}</small>`
            : html`<button class="chip" onClick=${() => setF(e)}>Editar</button><button class="chip" onClick=${() =>
                up(x => {
                  x.ev = x.ev.filter(y => y.id !== e.id);
                })}>Excluir</button>`
        }</div>`,
    )}<//>
 </div>`;
}
export function Estetica({s, up}) {
  return html`<${Card} t="Recorrências: unha e sobrancelha">${EST.map(([id, nome, n]) => {
    const e = s.est[id],
      set = (k, v) =>
        up(x => {
          x.est[id][k] = v;
        }),
      m = e.date.slice(5, 7),
      fid = 'est-' + id + e.date,
      ja = s.fin[m]?.items.some(i => i.id === fid);
    return html`<div key=${id} class="flex flex-wrap gap-2 items-end py-2 border-b border-[var(--bd)]"><b class="basis-full">${nome} (a cada ${n} dias)</b>${[
      ['date', 'Próxima sessão', 'date'],
      ['time', 'Horário', 'time'],
      ['prof', 'Profissional', 'text'],
      ['val', 'Valor (R$)', 'number'],
    ].map(
      ([k, l, type]) =>
        html`<label key=${k} class="text-xs flex flex-col">${l}<${In} type=${type} v=${e[k]} set=${v => set(k, v)}/></label>`,
    )}
  <button class="chip" disabled=${ja || !+e.val || !e.date.startsWith('2027')} style=${{opacity: ja || !+e.val || !e.date.startsWith('2027') ? 0.5 : 1}} onClick=${() =>
    up(x => {
      const f = x.fin[m] || {meta: 0, guardado: 0, items: []};
      f.items.push({
        id: fid,
        tipo: 'Despesa',
        n: nome + (e.prof ? ' - ' + e.prof : ''),
        cat: 'Beleza',
        v: e.val,
        venc: e.date,
        pago: false,
      });
      x.fin[m] = f;
    })}>${ja ? 'Já lançado' : 'Lançar no Financeiro'}</button></div>`;
  })}<//>`;
}

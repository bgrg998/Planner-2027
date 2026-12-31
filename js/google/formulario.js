// Google Calendar: formulário de criar e editar.
import {add, br_, hm, min} from '../base/datas.js';
import {html, useEffect, useState} from '../base/react.js';
import {In} from '../componentes/basicos.js';
import {gDif, gDur, gLerDur} from './contas.js';
import {G_REP} from './gravar.js';

export function GForm({f, setF, agendas, salvar, fechar, on, conectar, erro, busy}) {
  const [dur, setDur] = useState(gDur(f.dur)),
    serie = !!f.orig?.serie,
    fim = f.ini + f.dur;
  useEffect(() => {
    if (gLerDur(dur) !== f.dur) setDur(gDur(f.dur));
  }, [f.dur]);
  useEffect(() => {
    const x = e => e.key === 'Escape' && fechar();
    addEventListener('keydown', x);
    return () => removeEventListener('keydown', x);
  }, []);
  const campo = (l, c) => html`<label class="flex flex-col text-xs">${l}${c}</label>`,
    set = o => setF({...f, ...o});
  return html`<div class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-3"><form role="dialog" aria-label=${f.orig ? 'Editar evento' : 'Novo evento'} class="card w-full max-w-md max-h-[90%] overflow-y-auto space-y-3" onSubmit=${e => {
    e.preventDefault();
    salvar();
  }}>
  <h3>${f.orig ? (serie ? 'Editar este evento' : 'Editar evento') : 'Novo evento'}</h3>
  ${campo('Título', html`<input class="in" autoFocus value=${f.titulo} onChange=${e => set({titulo: e.target.value})}/>`)}
  <label class="flex gap-2 items-center text-sm"><input type="checkbox" checked=${f.diaTodo} onChange=${() => set({diaTodo: !f.diaTodo, ate: f.ate < f.dia ? f.dia : f.ate, dur: f.dur || 60})}/>Dia todo</label>
  <div class="grid grid-cols-2 gap-2">${campo('Dia', html`<${In} type="date" v=${f.dia} set=${v => v && set({dia: v, ate: add(v, Math.max(0, gDif(f.dia, f.ate)))})}/>`)}
  ${
    f.diaTodo
      ? campo('Até o dia', html`<${In} type="date" min=${f.dia} v=${f.ate} set=${v => v && set({ate: v})}/>`)
      : html`${campo(
          'Duração (45m, 1h, 1h30m)',
          html`<input class="in" value=${dur} onChange=${e => {
            setDur(e.target.value);
            const n = gLerDur(e.target.value);
            if (n) set({dur: n});
          }} onBlur=${() => setDur(gDur(f.dur))}/>`,
        )}
  ${campo('Início', html`<${In} type="time" v=${hm(f.ini)} set=${v => v && set({ini: min(v)})}/>`)}
  ${campo(
    'Fim' + (fim >= 1440 ? ' (' + br_(add(f.dia, Math.floor(fim / 1440))) + ')' : ''),
    html`<${In} type="time" v=${hm(fim % 1440)} set=${v => {
      if (!v) return;
      const n = min(v) - f.ini;
      set({dur: n > 0 ? n : n + 1440});
    }}/>`,
  )}`
  }</div>
  ${serie ? html`<p class="text-xs">Este evento se repete. A mudança vale só para este dia.</p>` : html`<div class="grid grid-cols-2 gap-2">${campo('Agenda', html`<select class="in" value=${f.agenda} onChange=${e => set({agenda: e.target.value})}>${agendas.filter(a => a.edita).map(a => html`<option key=${a.id} value=${a.id}>${a.nome}</option>`)}</select>`)}${campo('Repetição', html`<select class="in" value=${f.rep} onChange=${e => set({rep: e.target.value})}>${G_REP.map(([v, l]) => html`<option key=${v} value=${v}>${l}</option>`)}</select>`)}</div>`}
  ${erro && html`<p role="alert" class="text-sm rounded-xl bg-[#FFF0F3] p-3">${erro}</p>`}
  <div class="flex flex-wrap gap-2">${on ? html`<button class="btn" type="submit" disabled=${busy}>${busy ? 'Salvando…' : 'Salvar'}</button>` : html`<button class="btn" type="button" onClick=${conectar}>Reconectar Google</button>`}<button class="chip" type="button" onClick=${fechar}>Cancelar</button></div></form></div>`;
}

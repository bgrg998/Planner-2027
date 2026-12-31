// Calendário > Agenda do dia.
import {HOJE, SEM, add, dt, hm, now} from '../base/datas.js';
import {gcal, ics} from '../base/exportar-agenda.js';
import {uid} from '../base/formatos.js';
import {html, useState} from '../base/react.js';
import {Card, In} from '../componentes/basicos.js';
import {dia} from '../dados/calculos.js';

export function AgendaDia({s, up, d, setD}) {
  const [fil, setFil] = useState('Tudo'),
    [so, setSo] = useState(false),
    [msg, setMsg] = useState(''),
    [n, setN] = useState({title: '', time: '18:00', dur: 60});
  const all = dia(s, d),
    list = all.filter(x => fil === 'Tudo' || x.cat === fil),
    hora = x => Math.min(23, Math.max(6, Math.floor(x.a / 60)));
  const rot = (k, v) =>
    up(x => {
      x.rot[k] = v;
    });
  return html`<div class="space-y-4">
 <div class="flex flex-wrap gap-2 items-center"><button class="btn" onClick=${() => {
   setD(HOJE);
   setSo(true);
   setFil('Tudo');
 }}>Hoje</button><button class="chip" aria-label="Dia anterior" onClick=${() => setD(add(d, -1))}>‹</button><b>${SEM[dt(d).getDay()]}, ${d.split('-').reverse().join('/')}</b><button class="chip" aria-label="Próximo dia" onClick=${() => setD(add(d, 1))}>›</button><button class="chip ml-auto" disabled=${!all.length} onClick=${() => ics(all, setMsg)}>Exportar .ICS do dia</button></div>
 ${!now.startsWith('2027') && html`<p class="text-sm">Hoje ainda não é 2027, então o botão “Hoje” abre 01/01/2027.</p>`}${msg && html`<p role="status">${msg}</p>`}
 <div class="flex flex-wrap gap-2">${['Tudo', 'Trabalho', 'Faculdade', 'Treino', 'Saúde e estética', 'Eventos'].map(c => html`<button key=${c} class=${'chip ' + (fil === c ? 'on' : '')} onClick=${() => setFil(c)}>${c}</button>`)}</div>
 <div class="flex flex-wrap gap-4 text-sm items-center">${[
   ['Só horários ocupados', so, () => setSo(!so)],
   [
     'Folga (sem trabalho e faculdade)',
     !!s.folga[d],
     () =>
       up(x => {
         x.folga[d] = !x.folga[d];
       }),
   ],
   [
     'Respiros entre blocos',
     s.buf.on,
     () =>
       up(x => {
         x.buf.on = !x.buf.on;
       }),
   ],
 ].map(
   ([l, v, f]) =>
     html`<label key=${l} class="flex gap-2 items-center"><input type="checkbox" checked=${v} onChange=${f}/>${l}</label>`,
 )}<label class="flex gap-2 items-center">Duração<select class="in" value=${s.buf.min} onChange=${e =>
   up(x => {
     x.buf.min = +e.target.value;
   })}>${[15, 20, 30].map(v => html`<option key=${v} value=${v}>${v} min</option>`)}</select></label></div>
 <${Card}>${!list.length && so && html`<p>Nada neste filtro hoje.</p>`}${Array.from({length: 18}, (_, i) => i + 6).map(
   h => {
     const ini = list.filter(x => hora(x) === h),
       cont = list.filter(x => hora(x) < h && x.b > h * 60);
     if (so && !ini.length) return null;
     return html`<div key=${h} class="flex gap-3 border-b border-[var(--bd)] py-2"><b class="w-10 text-sm">${h}h</b><div class="flex-1 min-w-0 space-y-2">${cont.map(x => html`<p key=${x.id} class="text-xs border-l-4 border-[#FFB3C1] pl-2">${x.title} (continua até ${hm(x.b)})</p>`)}${ini.map(x => html`<div key=${x.id} class=${'rounded-xl p-2 flex flex-wrap gap-2 items-center ' + (x.cat === 'Respiro' ? 'border border-dashed border-[var(--bd)] text-sm' : 'border-l-4 border-[#C9184A] bg-[#FFF5F7]') + (x.conf.length ? ' ring-2 ring-[#FF4D6D]' : '')}><div class="flex-1 basis-40"><b>${x.title}</b><p class="text-xs">${x.time} às ${hm(x.b)}</p>${x.conf.length > 0 && html`<p class="text-xs text-[#C9184A] font-bold">Conflito com ${x.conf.join(', ')}</p>`}</div><a class="chip text-xs" target="_blank" rel="noopener" href=${gcal(x)}>Adicionar ao Google Agenda</a></div>`)}</div></div>`;
   },
 )}<//>
 <${Card} t="Novo evento neste dia"><div class="flex flex-wrap gap-2 items-end">${[
   ['title', 'Título', 'text'],
   ['time', 'Início', 'time'],
   ['dur', 'Minutos', 'number'],
 ].map(
   ([k, l, t]) =>
     html`<label key=${k} class="text-xs flex flex-col">${l}<${In} type=${t} v=${n[k]} set=${v => setN({...n, [k]: v})}/></label>`,
 )}<button class="btn" onClick=${() => {
   if (!n.title.trim()) return setMsg('Dê um título ao evento.');
   up(x => {
     x.ev.push({...n, id: uid(), date: d, desc: ''});
   });
   setN({...n, title: ''});
   setMsg('Evento adicionado.');
 }}>Adicionar evento</button></div><p class="text-xs mt-2">Para editar ou excluir, use a visão Calendário do planner.</p><//>
 <${Card}><details><summary class="cursor-pointer">Ajustar horários da rotina</summary><div class="flex flex-wrap gap-2 mt-3">${[
   ['ini', 'Entrada no trabalho', 'time'],
   ['fim', 'Saída do trabalho', 'time'],
   ['treino', 'Horário do treino', 'time'],
   ['tdur', 'Treino (min)', 'number'],
 ].map(
   ([k, l, t]) =>
     html`<label key=${k} class="text-xs flex flex-col">${l}<${In} type=${t} v=${s.rot[k]} set=${v => rot(k, v)}/></label>`,
 )}</div><p class="text-sm mt-3">Dias de trabalho</p><div class="flex flex-wrap gap-2">${SEM.map((x, i) => html`<button key=${x} aria-pressed=${s.rot.dias.includes(i)} class=${'chip ' + (s.rot.dias.includes(i) ? 'on' : '')} onClick=${() => rot('dias', s.rot.dias.includes(i) ? s.rot.dias.filter(y => y !== i) : [...s.rot.dias, i])}>${x}</button>`)}</div></details><//></div>`;
}

// Calendário > Ajustar rotina: horários de trabalho e treino, respiros, unha e sobrancelha.
import {SEM} from '../base/datas.js';
import {html, useEffect} from '../base/react.js';
import {Card, In} from '../componentes/basicos.js';
import {EST} from '../dados/calculos.js';

export function AjustarRotina({s, up, fechar}) {
  useEffect(() => {
    const x = e => e.key === 'Escape' && fechar();
    addEventListener('keydown', x);
    return () => removeEventListener('keydown', x);
  }, []);
  const rot = (k, v) =>
    up(x => {
      x.rot[k] = v;
    });
  const buf = o =>
    up(x => {
      x.buf = {...x.buf, ...o};
    });
  return html`<div class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-3" onClick=${fechar}><div role="dialog" aria-label="Ajustar rotina" class="card w-full max-w-xl max-h-[90%] overflow-y-auto space-y-4" onClick=${e => e.stopPropagation()}>
 <div class="flex items-center"><h3 class="flex-1">Ajustar rotina</h3><button class="chip" onClick=${fechar}>Fechar</button></div>
 <div class="grid grid-cols-2 gap-2">${[
   ['ini', 'Entrada no trabalho', 'time'],
   ['fim', 'Saída do trabalho', 'time'],
   ['treino', 'Horário do treino', 'time'],
   ['tdur', 'Treino (min)', 'number'],
 ].map(
   ([k, l, t]) =>
     html`<label key=${k} class="text-xs flex flex-col">${l}<${In} type=${t} v=${s.rot[k]} set=${v => rot(k, v)}/></label>`,
 )}</div>
 <div><p class="text-sm mb-1">Dias de trabalho</p><div class="flex flex-wrap gap-2">${SEM.map((x, i) => html`<button key=${x} aria-pressed=${s.rot.dias.includes(i)} class=${'chip ' + (s.rot.dias.includes(i) ? 'on' : '')} onClick=${() => rot('dias', s.rot.dias.includes(i) ? s.rot.dias.filter(y => y !== i) : [...s.rot.dias, i])}>${x}</button>`)}</div></div>
 <div class="flex flex-wrap gap-3 text-sm"><label class="flex gap-2 items-center"><input type="checkbox" checked=${s.buf.on} onChange=${() => buf({on: !s.buf.on})}/>Respiros antes e depois do trabalho e da faculdade</label><label class="flex gap-2 items-center">Duração<select class="in" value=${s.buf.min} onChange=${e => buf({min: +e.target.value})}>${[15, 20, 30].map(v => html`<option key=${v} value=${v}>${v} min</option>`)}</select></label></div>
 <${Estetica} s=${s} up=${up}/></div></div>`;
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

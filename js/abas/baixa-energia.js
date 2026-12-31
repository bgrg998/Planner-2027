// Modo Baixa Energia, usado em Início e Hábitos.
import {SonoForm} from './sono.js';
import {sum} from '../base/formatos.js';
import {h, html} from '../base/react.js';
import {Bar, Card, Field, In} from '../componentes/basicos.js';
import {Agua} from '../componentes/hidratacao.js';

export function Low({s, up, d, go}) {
  const skin = [...s.am, ...s.pm],
    q = skin.find(x => x.id === s.quick) || skin[0],
    p = sum(s.food[d] || [], 'p');
  const item = (c, t) =>
    html`<label key=${c.id} class="flex gap-3 items-center py-2"><input type="checkbox" checked=${!!s.chk[d]?.[c.id]} onChange=${() =>
      up(x => {
        x.chk[d] = {...x.chk[d], [c.id]: !x.chk[d]?.[c.id]};
      })}/>${t}</label>`;
  return html`<div class="space-y-4"><p>Hoje basta o essencial.</p><${Card} t="Medicações e suplementos">${s.meds.map(c => item(c, [c.hora, c.n, c.dose].filter(Boolean).join(' · ')))}<//><${Agua} s=${s} up=${up} d=${d}/>
  <${Card} t="Proteína base"><${Bar} l="Proteína (g)" v=${p} m=${+s.pmin}/><div class="flex flex-wrap gap-2 items-end"><label class="text-xs flex flex-col">Mínimo do dia (g)<${In} type="number" v=${s.pmin} set=${v =>
    up(x => {
      x.pmin = v;
    })}/></label><button class="chip" onClick=${() => go(4)}>Registrar alimento</button></div><//>
  <${Card} t="Última noite"><${SonoForm} s=${s} up=${up} d=${d}/><//>
  <${Card} t="Um passo de skincare">${q && item(q, q.n)}<${Field} v=${q?.id} type=${skin.map(x => [x.id, x.n])} set=${v =>
    up(x => {
      x.quick = v;
    })}/><//></div>`;
}
export const withLow = C => p => {
  const on = !!p.s.low[p.d];
  return html`<div><button role="switch" aria-checked=${on} class=${'chip mb-4 ' + (on ? 'on' : '')} onClick=${() =>
    p.up(x => {
      x.low[p.d] = !on;
    })}>Modo Baixa Energia: ${on ? 'ligado' : 'desligado'}</button>${on ? h(Low, p) : h(C, p)}</div>`;
};

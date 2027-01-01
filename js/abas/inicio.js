// Aba Início.
import {MAC} from './alimentacao.js';
import {BipCard} from './bipolaridade.js';
import {NotasCard} from './notas.js';
import {SonoCard} from './sono.js';
import {FER, SEM, add, dt, prazo, segunda} from '../base/datas.js';
import {sum} from '../base/formatos.js';
import {html} from '../base/react.js';
import {Anel, Bar, Card} from '../componentes/basicos.js';
import {Clima} from '../componentes/clima.js';
import {checks, consEv, dia, fichaDe, ml, valeNoDia} from '../dados/calculos.js';

export function Inicio({s, up, d, setD, go}) {
  const all = checks(s).filter(x => valeNoDia(x, d) || s.chk[d]?.[x.id]),
    ok = all.filter(x => s.chk[d]?.[x.id]).length,
    food = s.food[d] || [],
    f = fichaDe(s, d),
    ex = s.plans[f] || [],
    fe = ex.filter(x => s.done[d]?.[x.id]).length,
    agenda = dia(s, d),
    b = s.blk[d] || {},
    meta = +s.hidr.meta || 1,
    agua = ml(s, d),
    livro = s.livros[0],
    h_ = s.humor[d] || {};
  const partes = [
    ['Hábitos', all.length ? ok / all.length : 0],
    ['Água', agua / meta],
    ['Proteína', sum(food, 'p') / (+s.meta.p || 1)],
    ...(ex.length ? [['Treino', fe / ex.length]] : []),
  ].map(([n, v]) => [n, Math.min(1, v) * 100]);
  const seg = segunda(d),
    metas = s.goals
      .filter(g => g.due >= d)
      .sort((a, c) => a.due.localeCompare(c.due))
      .slice(0, 3);
  const prox = s.hidr.horas
      .split(',')
      .map(x => x.trim())
      .find(x => x && !b[x]),
    n = s.hidr.horas.split(',').filter(x => x.trim()).length || 1;
  const humor = (k, v) =>
    up(x => {
      x.humor[d] = {...x.humor[d], [k]: v};
      if (k === 'energia') x.low[d] = v === 'Baixa';
    });
  return html`<div class="space-y-4">
 <div><p class="text-sm">${dt(d).toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'})}${FER[d.slice(5)] ? ' · ' + FER[d.slice(5)] : ''}</p><h2 class="text-4xl">Seu dia, <i class="text-[#C9184A]">um passo de cada vez</i></h2></div>
 <${Clima} s=${s} up=${up}/>
 <div class="card grid grid-cols-7 gap-1 text-center">${[0, 1, 2, 3, 4, 5, 6].map(i => {
   const k = add(seg, i),
     q = [...s.ev, ...consEv(s)].filter(e => e.date === k).length;
   return html`<button key=${k} onClick=${() => setD(k)} class=${'rounded-2xl py-2 ' + (k === d ? 'on' : '')}><span class="text-xs block">${SEM[dt(k).getDay()]}</span><span class="serif text-2xl">${+k.slice(8)}</span><span class="block text-xs h-4">${'•'.repeat(Math.min(3, q))}</span></button>`;
 })}</div>
 <div class="grid md:grid-cols-2 gap-4">
  <${Card} t="Como você está hoje?"><p class="text-xs mb-1">Energia (Baixa liga o modo essencial)</p><div class="flex gap-2 mb-3">${['Baixa', 'Normal', 'Alta'].map(v => html`<button key=${v} class=${'chip ' + (h_.energia === v ? 'on' : '')} onClick=${() => humor('energia', v)}>${v}</button>`)}</div><p class="text-xs mb-1">Humor</p><div class="flex gap-2">${['😞', '🙁', '😐', '🙂', '😄'].map((v, i) => html`<button key=${v} aria-label=${['Muito mal', 'Mal', 'Neutro', 'Bem', 'Muito bem'][i]} class=${'chip text-xl ' + (h_.humor === i ? 'on' : '')} onClick=${() => humor('humor', i)}>${v}</button>`)}</div><//>
  <${XP} s=${s}/>
  <${Card} t="Hoje feito"><div class="flex gap-4 items-center"><${Anel} size=${130} v=${partes.reduce((a, x) => a + x[1], 0) / partes.length}/><div class="flex-1">${partes.map(([n, v]) => html`<p key=${n} class="flex justify-between text-sm"><span>${n}</span><b>${Math.round(v)}%</b></p>`)}</div></div><//>
  <${Card} t="Hoje na agenda">${!agenda.length && html`<p class="text-sm">Dia livre.</p>`}${agenda.slice(0, 6).map(x => html`<p key=${x.id} class="rounded-xl bg-[#FFF0F3] px-3 py-2 mb-1 text-sm"><b>${x.time}</b> ${x.title}</p>`)}<button class="chip mt-2" onClick=${() => go(1)}>Abrir agenda</button><//>
  <${Card} t="Suplementos e medicações"><div class="grid grid-cols-3 gap-2">${s.meds.map(m => {
    const v = !!s.chk[d]?.[m.id];
    return html`<button key=${m.id} aria-pressed=${v} class=${'rounded-2xl border border-[var(--bd)] p-2 text-xs ' + (v ? 'on' : '')} onClick=${() =>
      up(x => {
        x.chk[d] = {...x.chk[d], [m.id]: !v};
      })}><span class="block text-2xl">${v ? '✓' : '💊'}</span>${m.n}<span class="block">${m.hora}</span></button>`;
  })}</div><//>
  <${Card} t="Água"><div class="flex gap-4 items-center"><div class="w-16 h-24 border-2 border-[#C9184A] rounded-b-2xl flex items-end overflow-hidden flex-none" aria-hidden="true"><div class="w-full bg-[#FFB3C1]" style=${{height: Math.min(100, (agua / meta) * 100) + '%'}}></div></div><div><p class="serif text-3xl">${agua} ml</p><p class="text-sm mb-2">de ${meta} ml</p>${
    prox
      ? html`<button class="btn" onClick=${() =>
          up(x => {
            x.blk[d] = {...x.blk[d], [prox]: Math.ceil(meta / n)};
          })}>Bebi a janela das ${prox}</button>`
      : html`<p class="text-sm">Janelas concluídas.</p>`
  }</div></div><//>
  <${Card} t="Alimentação"><div class="flex gap-4 items-center"><${Anel} label="Calorias" v=${(sum(food, 'kcal') / (+s.meta.kcal || 1)) * 100}/><div class="flex-1">${MAC.map(([k, l, u]) => html`<${Bar} key=${k} l=${l} v=${sum(food, k)} m=${+s.meta[k]}/>`)}</div></div><//>
  <${Card} t=${ex.length ? 'Treino ' + f : 'Dia de descanso'}>${ex.map(e => html`<p key=${e.id} class="flex justify-between text-sm border-b border-[var(--bd)] py-1"><span>${s.done[d]?.[e.id] ? '✓ ' : ''}${e.n}</span><span>${e.s}×${e.r} · ${e.kg} kg</span></p>`)}${ex.length > 0 && html`<button class="chip mt-2" onClick=${() => go(5)}>Abrir treino</button>`}<//>
  <${Card} t="Próximas metas">${metas.map(g => html`<p key=${g.id} class="flex justify-between gap-2 text-sm py-1 border-b border-[var(--bd)]"><span>${g.title}</span><b>${prazo(d, g.due)}</b></p>`)}${d <= '2027-06-15' && html`<p class="serif text-2xl mt-3">🎂 28 anos: ${prazo(d, '2027-06-15')}</p>`}<//>
  <${BipCard} s=${s} up=${up} d=${d} go=${go}/><${SonoCard} s=${s} up=${up} d=${d} go=${go}/><${NotasCard} s=${s} up=${up} go=${go}/>
  ${
    livro &&
    html`<${Card} t="Lendo agora"><p class="serif text-2xl">${livro.n}</p><p class="text-sm mb-2">${livro.pag} · ${livro.micro}</p><label class="flex gap-2 items-center"><input type="checkbox" checked=${!!s.lido[d]} onChange=${() =>
      up(x => {
        x.lido[d] = !x.lido[d];
      })}/>Micro-meta de hoje feita</label><//>`
  }
 </div></div>`;
}
export function XP({s}) {
  const conta = o => Object.values(o || {}).reduce((a, x) => a + Object.values(x).filter(Boolean).length, 0);
  const xp =
      conta(s.chk) * 10 +
      conta(s.blk) * 5 +
      conta(s.done) * 15 +
      s.goals.reduce((a, g) => a + g.steps.filter(x => x.ok).length, 0) * 30 +
      Object.values(s.lido).filter(Boolean).length * 10,
    nivel = Math.floor(xp / 200) + 1;
  return html`<${Card} t=${'Nível ' + nivel}><p class="serif text-4xl text-[#C9184A]">${xp} XP</p><${Bar} l="Para o próximo nível" v=${xp % 200} m=${200}/><p class="text-xs">Hábito 10 · água 5 · exercício 15 · passo de meta 30 · leitura 10</p><//>`;
}

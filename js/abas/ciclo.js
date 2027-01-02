// Aba Ciclo: roda do ciclo, calendário do mês, registro do dia e DIU.
import {MES, add, br, dt, iso, now, tempo} from '../base/datas.js';
import {gcal} from '../base/exportar-agenda.js';
import {html, useState} from '../base/react.js';
import {Card, I, In, Rows} from '../componentes/basicos.js';
import {Month} from '../componentes/mes.js';
import {ListaCiclo, RegistroCiclo} from '../componentes/registro-ciclo.js';
import {phase} from '../dados/calculos.js';

const CC_COR = {Menstrual: '#C9184A', Folicular: '#FFD6DE', Fértil: '#FFA3B5', Ovulação: '#590D22', Lútea: '#F3E3E7'};
const CC_TXT = {
  Menstrual: 'Seu corpo está se renovando. Pegue leve hoje.',
  Folicular: 'A energia costuma voltar aos poucos nesta fase.',
  Fértil: 'Janela fértil estimada.',
  Ovulação: 'Dia estimado da ovulação.',
  Lútea: 'Podem aparecer sinais de TPM nesta fase.',
};
const CC_ABAS = [
  ['ciclo', 'Ciclo', 'Droplet'],
  ['corpo', 'Corpo', 'PersonStanding'],
  ['emo', 'Emoções', 'Smile'],
  ['saude', 'Saúde', 'HeartPulse'],
];
function Diu({s, up}) {
  const u = s.diu || {},
    set = (k, v) =>
      up(x => {
        x.diu = {...x.diu, [k]: v};
      });
  let fim = '';
  if (u.date && +u.anos > 0) {
    const x = dt(u.date);
    x.setMonth(x.getMonth() + Math.round(u.anos * 12));
    if (!isNaN(x)) fim = iso(x);
  }
  const futuro = u.date > now,
    venceu = fim && fim <= now,
    pct = fim ? Math.max(0, Math.min(100, ((dt(now) - dt(u.date)) / (dt(fim) - dt(u.date))) * 100)) : 0;
  const rev = u.prox && u.prox >= now && (!fim || u.prox < fim),
    alvo = rev ? u.prox : fim;
  const campo = (k, l, type, p = {}) =>
    html`<label class="text-xs flex flex-col">${l}<${In} type=${type} v=${u[k]} set=${v => set(k, v)} ...${p}/></label>`;
  return html`<${Card} t="Meu DIU"><div class="grid sm:grid-cols-3 gap-2">${campo('tipo', 'Tipo do DIU', 'text', {list: 'tipos-diu', placeholder: 'Escolha ou digite'})}${campo('date', 'Data de implantação', 'date')}${campo('anos', 'Validade (anos)', 'number', {min: 1})}${campo('us', 'Último ultrassom / revisão', 'date')}${campo('prox', 'Próxima revisão (opcional)', 'date')}</div><datalist id="tipos-diu">${['Cobre', 'Cobre com prata', 'Hormonal (Mirena)', 'Kyleena'].map(x => html`<option key=${x} value=${x}/>`)}</datalist>
 <textarea class="in w-full my-3" rows="2" placeholder="Observações médicas" value=${u.nota || ''} onChange=${e => set('nota', e.target.value)}></textarea>
 ${fim ? html`<p class="mb-2">${venceu ? 'Vencido desde ' : 'Troca prevista para '}<b>${br(fim)}</b></p><div class="h-3 rounded-full bg-[#FFB3C1]/40" role="progressbar" aria-label="Tempo de uso do DIU" aria-valuenow=${Math.round(pct)}><div class="h-3 rounded-full bg-[#C9184A]" style=${{width: pct + '%'}}></div></div><p class="text-sm mt-2">${futuro ? 'A data de implantação está no futuro.' : venceu ? 'Fale com sua ginecologista sobre a troca.' : 'Em uso há ' + tempo(u.date, now) + ' (' + Math.round(pct) + '%). Faltam ' + tempo(now, fim) + '.'}</p>` : html`<p class="text-sm">Preencha a data de implantação e a validade para ver o prazo.</p>`}
 ${alvo && html`<a class="btn mt-3" target="_blank" rel="noopener" href=${gcal({date: alvo, time: '09:00', title: (rev ? 'Revisão do DIU' : 'Troca do DIU') + (u.tipo ? ' (' + u.tipo + ')' : ''), desc: u.nota})}>Agendar revisão/troca no Google Agenda</a>`}<p class="text-xs mt-3">Confirme a validade do seu modelo com sua ginecologista. Com DIU hormonal, as previsões do calendário podem não corresponder ao seu ciclo.</p><//>`;
}
// Dia do ciclo e fase. Um dia com fluxo anotado vale como menstruação, mesmo fora do previsto.
function ccInfo(s, d) {
  const f = phase(s, d), L = Math.max(1, Math.min(90, Math.round(+s.cyc.len || 28))), ov = L - 14, real = !!s.log[d]?.fluxo, nome = real ? 'Menstrual' : f.nome,
    falta = L - f.n + 1;
  return {n: f.n, L, ov, real, nome, chance: nome === 'Ovulação' || (nome === 'Fértil' && f.n >= ov - 2) ? 'alta' : nome === 'Fértil' ? 'média' : 'baixa',
    prox: f.n <= +s.cyc.per ? 'Dia ' + f.n + (real ? ' da menstruação' : ' da menstruação prevista') : falta === 1 ? 'Menstruação prevista para amanhã' : 'Menstruação prevista em ' + falta + ' dias'};
}
const ccDia = d => dt(d).toLocaleDateString('pt-BR', {day: 'numeric', month: 'long'});
const ccTem = l => !!l && Object.values(l).some(v => (Array.isArray(v) ? v.length : v));
const CcChance = ({c}) => html`<p class="cc-chance" data-c=${c}><i></i><i></i><i></i>Chance de engravidar: ${c}</p>`;
// Cada bolinha é um dia do ciclo; a maior desliza até o dia escolhido
function CcRoda({s, d, setD}) {
  const f = ccInfo(s, d), pt = (i, r = 122) => { const a = ((i - 1) / f.L) * 2 * Math.PI - Math.PI / 2; return [150 + r * Math.cos(a), 150 + r * Math.sin(a)]; }, ant = React.useRef(f.n), giro = React.useRef(f.n - 1);
  let dif = f.n - ant.current; if (dif > f.L / 2) dif -= f.L; if (dif < -f.L / 2) dif += f.L; giro.current += dif; ant.current = f.n;
  return html`<div class="cc-roda"><svg viewBox="0 0 300 300" role="group" aria-label="Roda do ciclo"><defs><radialGradient id="ccCentro"><stop offset="0" stopColor="#fff"/><stop offset="1" stopColor="#FFF0F3"/></radialGradient></defs><circle class="cc-onda" cx="150" cy="150" r="96"/><circle class="cc-onda dois" cx="150" cy="150" r="96"/><circle cx="150" cy="150" r="96" fill="url(#ccCentro)"/>
  ${Array.from({length: f.L}, (_, i) => { const k = add(d, i + 1 - f.n), x = ccInfo(s, k), [cx, cy] = pt(i + 1); const no = k.startsWith('2027'); return html`<g key=${i} class=${'cc-conta' + (no ? '' : ' fora')} style=${{'--i': i}} role=${no ? 'button' : undefined} tabIndex=${no ? 0 : undefined} aria-label=${ccDia(k) + ', ' + x.nome} onClick=${() => setD(k)} onKeyDown=${e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setD(k))}><circle cx=${cx} cy=${cy} r="12.5" fill="transparent"/><circle cx=${cx} cy=${cy} r=${x.nome === 'Ovulação' ? 10.5 : 9} fill=${x.nome === 'Menstrual' && !x.real ? '#F58AA2' : CC_COR[x.nome]}/>${ccTem(s.log[k]) && html`<circle cx=${pt(i + 1, 104)[0]} cy=${pt(i + 1, 104)[1]} r="2.2" fill="#C9184A"/>`}</g>`; })}
  <g class="cc-ponteiro" style=${{transform: `rotate(${(giro.current / f.L) * 360}deg)`}}><circle cx="150" cy="28" r="17" fill="#fff" stroke="#C9184A" strokeWidth="3"/><g style=${{transform: `rotate(${(-giro.current / f.L) * 360}deg)`, transformOrigin: '150px 28px', transition: 'inherit'}}><text x="150" y="33" textAnchor="middle" fontSize="14" fontWeight="700" fill="#C9184A">${f.n}</text></g></g></svg>
  <div class="cc-centro" key=${d}><small>${ccDia(d)}</small><b>Dia ${f.n}</b><span>${f.nome === 'Menstrual' ? 'Menstruação' : f.nome}</span></div></div>`;
}
function CcMes({s, d, setD}) {
  const m = dt(d).getMonth(), vai = n => setD(iso(new Date(2027, m + n, 1)));
  return html`<div class="cc-nav"><button class="cal-seta" aria-label="Mês anterior" disabled=${m === 0} onClick=${() => vai(-1)}><${I} n="ChevronLeft"/></button><h3>${MES[m]}</h3><button class="cal-seta" aria-label="Próximo mês" disabled=${m === 11} onClick=${() => vai(1)}><${I} n="ChevronRight"/></button></div>
  <div key=${m} class="cc-mes"><${Month} m=${m} cell=${(k, n) => {
    const f = ccInfo(s, k);
    return html`<button key=${k} style=${{'--i': n}} data-fase=${f.nome} class=${f.real ? 'real' : ''} aria-current=${k === d ? 'date' : undefined} aria-label=${ccDia(k) + ', dia ' + f.n + ' do ciclo, ' + f.nome} onClick=${() => setD(k)}><b>${n}</b>${ccTem(s.log[k]) && html`<q></q>`}</button>`;
  }}/></div><div class="cc-leg"><span><i style=${{background: '#C9184A'}}></i>Menstruação</span><span><i style=${{background: '#FFE0E7', border: '1.5px dashed #F4557A'}}></i>Prevista</span><span><i style=${{background: '#FFC4D0'}}></i>Fértil</span><span><i style=${{background: '#590D22'}}></i>Ovulação</span><span><i class="p"></i>Com registro</span></div>`;
}
function CcAjuste({s, up}) {
  return html`<details class="card cc-ajuste"><summary>Ajustar meu ciclo</summary><div class="cc-tres">${[['start', 'Início da última menstruação', 'date'], ['len', 'Duração do ciclo', 'number'], ['per', 'Dias de fluxo', 'number']].map(([k, l, t]) => html`<label key=${k}>${l}<${In} type=${t} v=${s.cyc[k]} set=${v => up(x => { x.cyc[k] = v; })}/></label>`)}</div><h4>Minha lista de sintomas</h4><${Rows} list=${s.syms} set=${v => up(x => { x.syms = v; })} f=${[['n', 'Sintoma']]}/></details>`;
}
export function Cycle({s, up, d, setD}) {
  const [aba, setAba] = useState('ciclo'),
    [lista, setLista] = useState(null),
    f = ccInfo(s, d);
  return html`<div class="cc cc-pagina"><div class="cc-colunas"><div class="cc-lado"><section class="card cc-hero"><${CcRoda} s=${s} d=${d} setD=${setD}/><p><b>${f.prox}</b></p><p>${CC_TXT[f.nome]}</p><${CcChance} c=${f.chance}/></section><section class="card"><${CcMes} s=${s} d=${d} setD=${setD}/></section></div>
  <div class="cc-reg"><h3>Registro de ${ccDia(d)}</h3><div class="cc-abas" role="tablist">${CC_ABAS.map(([k, n, ic]) => html`<button key=${k} role="tab" aria-selected=${aba === k} onClick=${() => setAba(k)}><${I} n=${ic} s=${18}/>${n}</button>`)}</div><div class="cc-folha" key=${aba}><${RegistroCiclo} s=${s} up=${up} d=${d} grupo=${aba} mais=${setLista}/></div><p class="cc-obs">Datas férteis, ovulação e chance de engravidar são estimativas e não servem como método contraceptivo.</p></div></div>
  <${CcAjuste} s=${s} up=${up}/><${Diu} s=${s} up=${up}/>${lista && html`<${ListaCiclo} s=${s} up=${up} d=${d} c=${lista} fechar=${() => setLista(null)}/>`}</div>`;
}

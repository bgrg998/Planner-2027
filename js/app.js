// Começo de tudo: monta o menu, a aba aberta e o rodapé.
import {Assistente} from './assistente/conversa.js';
import {HOJE} from './base/datas.js';
import {h, html, useEffect, useState} from './base/react.js';
import {I, In} from './componentes/basicos.js';
import {ClimaMini} from './componentes/clima.js';
import {Protecao} from './componentes/protecao.js';
import {Backup} from './dados/backup.js';
import {SEED} from './dados/dados-iniciais.js';
import {load} from './dados/salvar.js';
import {Sync} from './dados/sincronizar.js';
import {BottomNav, TABS} from './menu.js';

function App() {
  const [s, setS] = useState(load),
    [tab, setTab] = useState(0),
    [d, setDay] = useState(HOJE),
    [fail, setFail] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem('planner2027_v1', JSON.stringify(s));
      setFail(false);
    } catch (e) {
      setFail(true);
    }
  }, [s]);
  const up = fn =>
    setS(o => {
      const x = JSON.parse(JSON.stringify(o));
      fn(x);
      return x;
    });
  const setD = v => v && v.startsWith('2027') && setDay(v);
  const go = x => setTab(typeof x === 'string' ? TABS.findIndex(t => t[0] === x) : x); // aceita o número ou o nome da aba
  const Page = TABS[tab][2];
  return html`<div class="app max-w-6xl mx-auto p-3 sm:p-6"><header class="flex flex-wrap items-center gap-3 mb-3"><h1 class="text-2xl flex-1 text-[#C9184A]">Planner 2027</h1><${ClimaMini} s=${s}/><label class="text-sm flex items-center gap-2">Dia<${In} type="date" min="2027-01-01" max="2027-12-31" v=${d} set=${setD}/></label></header>
  <nav class="topnav flex gap-2 overflow-x-auto pb-3">${TABS.map(([n, ic], i) => html`<button key=${n} class=${'chip ' + (tab === i ? 'on' : '')} onClick=${() => go(i)}><${I} n=${ic}/>${n}</button>`)}</nav>
  ${fail && html`<p role="alert" class="font-bold mb-3">Este navegador não está permitindo salvar os dados.</p>`}<${Sync} s=${s} setS=${setS}/><main><${Protecao} key=${tab} aba=${TABS[tab][0]}><${Page} s=${s} up=${up} d=${d} setD=${setD} go=${go}/><//></main><div id="backup"><${Backup} s=${s} restore=${o => setS({...SEED, ...o})}/></div><details class="text-sm mt-3"><summary class="cursor-pointer">Adicionar à Tela de Início</summary><p class="mt-2"><b>iPhone (Safari):</b> toque em Compartilhar e depois em “Adicionar à Tela de Início”.</p><p><b>Android (Chrome):</b> abra o menu ⋮ e toque em “Adicionar à tela inicial”.</p><p>Exporte um backup antes: o atalho pode abrir sem os dados salvos.</p></details><${BottomNav} tab=${tab} go=${go} setD=${setD}/><${Assistente} s=${s} up=${up} d=${d}/></div>`;
}
ReactDOM.createRoot(document.getElementById('root')).render(h(App));

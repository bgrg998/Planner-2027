// Lista das abas e menu do celular. Aba nova entra em TABS.
import {Refeicoes} from './abas/alimentacao.js';
import {withLow} from './abas/baixa-energia.js';
import {Monitor} from './abas/bipolaridade.js';
import {AgendaTab} from './abas/calendario.js';
import {Casa} from './abas/casa.js';
import {Cycle} from './abas/ciclo.js';
import {Estudos} from './abas/estudos.js';
import {Exams} from './abas/exames.js';
import {Finance} from './abas/financeiro.js';
import {Habits} from './abas/habitos.js';
import {Inicio} from './abas/inicio.js';
import {Goals} from './abas/metas.js';
import {Notas} from './abas/notas.js';
import {Health} from './abas/saude.js';
import {Sono} from './abas/sono.js';
import {Gym} from './abas/treino.js';
import {Viagem} from './abas/viagem.js';
import {Vision} from './abas/vision-board.js';
import {HOJE} from './base/datas.js';
import {html, useState} from './base/react.js';
import {I} from './componentes/basicos.js';

export const DashL = withLow(Inicio),
  HabitsL = withLow(Habits);
export const TABS = [
  ['Início', 'LayoutDashboard', DashL],
  ['Calendário', 'Calendar', AgendaTab],
  ['Hábitos', 'CheckSquare', HabitsL],
  ['Ciclo', 'Heart', Cycle],
  ['Alimentação', 'Apple', Refeicoes],
  ['Treino', 'Dumbbell', Gym],
  ['Metas', 'Target', Goals],
  ['Estudos', 'GraduationCap', Estudos],
  ['Saúde', 'Stethoscope', Health],
  ['Financeiro', 'Wallet', Finance],
  ['Exames', 'Activity', Exams],
  ['Casa', 'Home', Casa],
  ['Vision board', 'Image', Vision],
  ['Viagem', 'Plane', Viagem],
  ['Sono', 'Moon', Sono],
  ['Notas', 'NotebookPen', Notas],
  ['Bipolaridade', 'Brain', Monitor],
];
export function BottomNav({tab, go, setD}) {
  const [more, setMore] = useState(false),
    main = [0, 1, 2, 5];
  const abrir = i => {
    go(i);
    setMore(false);
    scrollTo(0, 0);
  };
  const item = (key, icon, label, on, fn) =>
    html`<button key=${key} class=${'flex flex-col items-center justify-center gap-1 text-xs rounded-xl py-1 ' + (on ? 'on' : '')} aria-current=${on ? 'page' : undefined} onClick=${fn}><${I} n=${icon} s=${20}/>${label}</button>`;
  return html`<div class="bnav">${
    more &&
    html`<div class="fixed inset-0 z-30 bg-black/40 flex items-end" onClick=${() => setMore(false)}><div role="dialog" aria-label="Mais opções" class="w-full max-h-[80%] overflow-y-auto bg-white rounded-t-3xl p-4" style=${{paddingBottom: 'calc(16px + env(safe-area-inset-bottom,0px))'}} onClick=${e => e.stopPropagation()}><div class="grid grid-cols-3 gap-2">${TABS.map((t, i) => (main.includes(i) ? null : item(i, t[1], t[0], tab === i, () => abrir(i))))}${item(
      'b',
      'Download',
      'Backup',
      false,
      () => {
        setMore(false);
        document.getElementById('backup').scrollIntoView({behavior: 'smooth'});
      },
    )}</div><button class="chip w-full mt-3" onClick=${() => setMore(false)}>Fechar</button></div></div>`
  }
 <nav class="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-[var(--bd)] grid grid-cols-5 gap-1 px-1 pt-1" style=${{paddingBottom: 'calc(4px + env(safe-area-inset-bottom,0px))'}}>${[
   [0, 'Hoje'],
   [1, 'Agenda'],
   [2, 'Hábitos'],
   [5, 'Treino'],
 ].map(([i, l]) =>
   item(i, TABS[i][1], l, tab === i, () => {
     if (!i) setD(HOJE);
     abrir(i);
   }),
 )}${item('m', 'Menu', 'Mais', !main.includes(tab), () => setMore(true))}</nav></div>`;
}

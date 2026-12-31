// Aba Estudos.
import {SEM} from '../base/datas.js';
import {h, html, useState} from '../base/react.js';
import {Card, Field, Rows} from '../componentes/basicos.js';

export function Study({s, up}) {
  const [k, setK] = useState('2027.1'),
    m = s.sem[k],
    set = (key, v) =>
      up(x => {
        x.sem[k][key] = v;
      }),
    mats = m.subs.map(a => [a.id, a.n]);
  return html`<div class="space-y-4"><div class="flex gap-2">${Object.keys(s.sem).map(x => html`<button key=${x} class=${'chip ' + (k === x ? 'on' : '')} onClick=${() => setK(x)}>${x}</button>`)}</div>
 <${Card} t="Matérias"><${Rows} key=${k} list=${m.subs} set=${v => set('subs', v)} base=${{cor: '#C9184A'}} label="Adicionar matéria" f=${[
   ['n', 'Matéria'],
   ['prof', 'Professor'],
   ['cor', 'Cor', 'color', 'w-14'],
   ['ch', 'Carga (h)', 'number', 'w-20'],
   ['faltas', 'Faltas', 'number', 'w-16'],
   ['notas', 'Notas e provas'],
 ]}/><//>
 <${Card} t="Grade noturna"><div class="gmob">${[1, 2, 3, 4, 5, 6].map(i => html`<details key=${i} class="border-b border-[var(--bd)]"><summary>${SEM[i]}: ${[18, 19, 20, 21, 22].filter(hr => mats.some(a => a[0] === m.grid[i + '-' + hr])).length} bloco(s)</summary>${[18, 19, 20, 21, 22].map(hr => html`<label key=${hr} class="flex gap-2 items-center py-1"><span class="w-20">${hr}h às ${hr + 1}h</span><${Field} v=${m.grid[i + '-' + hr]} type=${mats} set=${v => set('grid', {...m.grid, [i + '-' + hr]: v})}/></label>`)}</details>`)}</div><div class="gdesk overflow-x-auto"><table class="w-full min-w-[720px] text-xs"><thead><tr><th></th>${[1, 2, 3, 4, 5, 6].map(i => html`<th key=${i}>${SEM[i]}</th>`)}</tr></thead><tbody>${[
   18, 19, 20, 21, 22,
 ].map(
   hr =>
     html`<tr key=${hr}><th>${hr}h às ${hr + 1}h</th>${[1, 2, 3, 4, 5, 6].map(i => {
       const c = i + '-' + hr,
         a = m.subs.find(y => y.id === m.grid[c]);
       return html`<td key=${c} class="p-1" style=${{borderLeft: '4px solid ' + (a?.cor || 'transparent')}}><${Field} v=${a?.id} type=${mats} set=${v => set('grid', {...m.grid, [c]: v})}/></td>`;
     })}</tr>`,
 )}</tbody></table></div><//>
 <${Card} t="Tarefas e entregas"><${Rows} key=${k} list=${m.tasks} set=${v => set('tasks', v)} label="Adicionar tarefa" lead=${t =>
   html`<input type="checkbox" aria-label="Concluída" checked=${!!t.ok} onChange=${() =>
     set(
       'tasks',
       m.tasks.map(y => (y.id === t.id ? {...y, ok: !y.ok} : y)),
     )}/>`} f=${[
   ['n', 'Tarefa'],
   ['mat', 'Matéria', mats],
   ['tipo', 'Tipo', ['Trabalho', 'Prova', 'Revisão']],
   ['date', 'Entrega', 'date'],
 ]}/><//></div>`;
}
export function Estudos(p) {
  const [a, setA] = useState('Faculdade'),
    {s, up} = p;
  const lista = (t, key, base, f) =>
    html`<${Card} t=${t}><${Rows} list=${s[key]} set=${v =>
      up(x => {
        x[key] = v;
      })} base=${base} f=${f}/><//>`;
  return html`<div><div class="flex flex-wrap gap-2 mb-4">${['Faculdade', 'Cursos Extras', 'Fila de Leitura'].map(x => html`<button key=${x} class=${'chip ' + (a === x ? 'on' : '')} onClick=${() => setA(x)}>${x}</button>`)}</div>${
    a === 'Faculdade'
      ? h(Study, p)
      : a === 'Cursos Extras'
        ? lista('Cursos e certificações', 'cursos', {status: 'Na fila', pri: 'Média'}, [
            ['n', 'Curso'],
            ['plat', 'Plataforma'],
            ['ch', 'Carga (h)', 'number', 'w-20'],
            ['pri', 'Prioridade', ['Alta', 'Média', 'Baixa']],
            ['status', 'Status', ['Na fila', 'Em andamento', 'Pausado', 'Concluído']],
          ])
        : lista('Fila de leitura', 'livros', {fmt: 'Físico', micro: '5 páginas por dia'}, [
            ['n', 'Título'],
            ['fmt', 'Formato', ['Físico', 'E-book', 'Áudio']],
            ['pag', 'Página / capítulo'],
            ['micro', 'Micro-meta diária'],
          ])
  }</div>`;
}

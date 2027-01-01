// Hábitos: semana, fita, cartões, editar, criar, excluir, dias da semana e mês completo
import {HOJE} from '/js/base/datas.js';

rodar(async () => {
  const dados = () => JSON.parse(localStorage.getItem('planner2027_v1')),
    q = x => document.querySelector(x),
    qq = x => [...document.querySelectorAll(x)],
    por = (el, v) => {
      Object.getOwnPropertyDescriptor((el.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement).prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', {bubbles: true}));
      return W(100);
    },
    clica = async el => {
      el.click();
      await W(150);
    };
  await clica(qq('.topnav button').find(b => b.textContent.trim() === 'Hábitos'));
  await W(300);
  const total = () => ['habits', 'am', 'pm', 'meds'].reduce((a, k) => a + dados()[k].length, 0),
    hoje = () => qq('.hb-semana .hb-b.hoje'),
    id = dados().habits[0].id;
  ok('uma linha por item', qq('.hb-item').length === total() && hoje().length === total());
  await clica(hoje()[0]);
  ok('marcar na semana salva', dados().chk[HOJE][id] === true && hoje()[0].getAttribute('aria-pressed') === 'true');
  ok('a sequência conta', q('.hb-seq').textContent === '1', q('.hb-seq').textContent);
  ok('aparece no mês', q(`.hb-rola [data-k="${HOJE}"][data-id="${id}"]`).getAttribute('aria-pressed') === 'true');
  for (const i of hoje().keys()) if (hoje()[i].getAttribute('aria-pressed') === 'false') await clica(hoje()[i]);
  ok('comemora o dia completo', !!q('.hb-festa'));
  await clica(hoje()[0]);
  ok('desmarcar salva', dados().chk[HOJE][id] === false);

  // Mês: pelo teclado, arrastando e desfazendo
  const cel = n => q(`.hb-rola [data-k="2027-01-${n}"][data-id="${id}"]`),
    on = n => cel(n).getAttribute('aria-pressed') === 'true';
  q('.hb-rola').scrollLeft = 0;
  q('.hb-rola').scrollIntoView();
  await W(100);
  const tabela = q('.hb-rola table');
  tabela.setPointerCapture = () => {};
  const ponto = (n, tipo) => {
    const r = cel(n).getBoundingClientRect();
    cel(n).dispatchEvent(new PointerEvent(tipo, {bubbles: true, isPrimary: true, pointerType: 'mouse', pointerId: 1, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2}));
  };
  ponto('05', 'pointerdown');
  await W(80);
  ponto('08', 'pointermove');
  await W(80);
  ponto('08', 'pointerup');
  await W(150);
  ok('arrastar pinta os dias', ['05', '06', '07', '08'].every(n => on(n) && dados().chk['2027-01-' + n][id]) && !on('09'));
  ok('dias seguidos viram fita', cel('05').parentNode.querySelector('.hb-fita') && !cel('08').parentNode.querySelector('.hb-fita'));
  await clica(B('Desfazer'));
  ok('desfazer volta os dias', !['05', '06', '07', '08'].some(on));
  await clica(cel('05'));
  ok('tecla marca um dia', on('05') && !on('06'));

  // Editar, cor e dias
  await clica(q('.hb-nome'));
  await por(q('.hb-edita input'), 'Comer fruta');
  await clica(q('.hb-edita [aria-label="Cor vinho"]'));
  await clica(q('.hb-edita .hb-dias button'));
  ok('editar salva nome, cor e dias', dados().habits[0].n === 'Comer fruta' && dados().habits[0].cor === '#590D22' && dados().habits[0].dias.join() === '1,2,3,4,5,6');
  await clica(B('Pronto'));

  // Criar em outro grupo, com os campos dele
  await por(q('.hb-novo select'), 'meds');
  await por(q('.hb-novo input'), 'Ômega 3');
  await clica(q('.hb-novo .btn'));
  const campos = qq('.hb-edita input');
  await por(campos[1], '2 cápsulas');
  await por(campos[2], '12:00');
  const med = dados().meds.at(-1);
  ok('criar medicação com dose e horário', med.n === 'Ômega 3' && med.dose === '2 cápsulas' && med.hora === '12:00');
  await clica(B('Excluir'));
  ok('excluir pede confirmação', dados().meds.at(-1).n === 'Ômega 3');
  await clica(B('Excluir mesmo?'));
  ok('excluir', dados().meds.at(-1).n !== 'Ômega 3');

  // Água: a meta batida marca e trava o dia
  for (const b of qq('.card button').filter(b => /^\d\d:\d\d/.test(b.textContent))) await clica(b);
  const agua = q(`.hb-rola [data-k="${HOJE}"][data-id="agua"]`);
  ok('meta de água marca o dia', agua.getAttribute('aria-pressed') === 'true' && agua.disabled);

  await clica(q('[aria-label="Próxima semana"]'));
  ok('trocar de semana', q('.hb-semana .hb-cab b').textContent.startsWith('Semana de'));
  await clica(B('Hoje'));
  ok('voltar para hoje', q('.hb-semana .hb-cab b').textContent === 'Esta semana');
  ok('sem rolagem para o lado', document.documentElement.scrollWidth <= innerWidth);
});

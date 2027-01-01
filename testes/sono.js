// Sono: arrastar a lua e o sol, dia vazio, marcas da noite e campos
import {HOJE} from '/js/base/datas.js';

rodar(async () => {
  const noite = (k = HOJE) => JSON.parse(localStorage.getItem('planner2027_v1')).sono[k],
    total = () => document.querySelector('[data-sono-total]').textContent,
    por = (el, v) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event('input', {bubbles: true}));
      return W(80);
    },
    aba = async n => {
      [...document.querySelectorAll('.topnav button')].find(b => b.textContent.trim() === n).click();
      await W(300);
    };
  // Arrasta a alça n (0 lua, 1 sol) até uma hora do arco, contada a partir das 18h
  const arrasta = async (n, h, fim = 'pointerup') => {
    const c = document.querySelector('.sono-noite svg').getBoundingClientRect(),
      k = c.width / 320,
      ang = (Math.PI * h) / 18,
      xy = {clientX: c.left + k * (160 - 124 * Math.cos(ang)), clientY: c.top + k * (162 - 124 * Math.sin(ang))},
      manda = (el, t) => el.dispatchEvent(new PointerEvent(t, {bubbles: true, cancelable: true, ...xy}));
    manda(document.querySelectorAll('.sono-alca')[n], 'pointerdown');
    manda(window, 'pointermove');
    await W(40);
    const durante = total();
    manda(window, fim);
    await W(80);
    return durante;
  };
  await aba('Sono');
  const campos = () => document.querySelectorAll('main input[type=time]');
  await por(campos()[0], '23:30');
  await por(campos()[1], '07:00');
  ok('digitar atualiza o medidor', total() === '7h30', total());
  const q = noite().q,
    durante = await arrasta(0, 4);
  ok('arrastar a lua muda só a hora de deitar', noite().deitou === '22:00' && noite().acordou === '07:00', JSON.stringify(noite()));
  ok('o número acompanha o arrasto', durante === '9h00', durante);
  await arrasta(1, 14);
  ok('arrastar o sol muda só a hora de acordar', noite().deitou === '22:00' && noite().acordou === '08:00' && total() === '10h00');
  ok('mostra quando passa da meta', document.querySelector('.sono-noite').innerText.includes('Acima da meta'));
  await arrasta(1, 2);
  ok('o sol não passa da lua', noite().acordou === '22:15', noite().acordou);
  await arrasta(1, 13, 'pointercancel');
  ok('arrasto interrompido não grava', noite().acordou === '22:15');
  const alca = document.querySelectorAll('.sono-alca')[1];
  alca.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true}));
  window.dispatchEvent(new PointerEvent('pointerup'));
  await W(60);
  ok('só tocar não muda nada', noite().acordou === '22:15');
  alca.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true, cancelable: true}));
  await W(60);
  ok('setas do teclado', noite().acordou === '22:30');
  ok('a qualidade continua', noite().q === q);

  B('Clonazepam').click();
  await W(60);
  ok('marca Clonazepam', noite().tags.includes('Clonazepam') && !B('lítio/medicação'));
  // Marcar outra coisa não apaga o que já estava guardado
  const antes = noite().tags;
  B('sonhos intensos').click();
  await W(60);
  ok('marcar outra mantém as anteriores', antes.every(g => noite().tags.includes(g)) && noite().tags.length === antes.length + 1);
  const dia = document.querySelector('header input[type=date]');
  await por(dia, '2027-05-10');
  ok('dia vazio', total() === '–h––' && !noite('2027-05-10'));
  await arrasta(1, 12);
  ok('dia vazio começa com a lua nas 23h', noite('2027-05-10').deitou === '23:00' && noite('2027-05-10').acordou === '06:00');
  await aba('Início');
  ok('aparece no Início', total() === '7h00', total());
});

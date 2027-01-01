// Metas: passos, barra de arrastar, anéis, linha do ano, sentimentos e check-in
import {load} from '/js/dados/salvar.js';

rodar(async () => {
  const dados = () => JSON.parse(localStorage.getItem('planner2027_v1')),
    q = x => document.querySelector(x),
    qq = x => [...document.querySelectorAll(x)],
    por = (el, v, tipo = 'input') => {
      const classe = el.tagName === 'SELECT' ? HTMLSelectElement : HTMLInputElement;
      Object.getOwnPropertyDescriptor(classe.prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event(tipo, {bubbles: true}));
      return W(100);
    },
    titulo = t => qq('[data-meta] button').find(b => b.textContent === t),
    cartao = t => titulo(t).closest('[data-meta]');
  qq('.topnav button').find(b => b.textContent.trim() === 'Metas').click();
  await W(400);
  ok('começa só com a meta que tem fim', qq('[data-meta]').length === 1 && !!titulo('Criar reserva de emergência') && qq('.mt-volta').length === 6);
  // Dados já salvos: as duas rotinas de exemplo saem, o resto fica
  const guardado = localStorage.getItem('planner2027_v1'),
    meta = (title, ...passos) => ({id: title + passos.length, cat: 'Saúde', title, due: '2027-06-30', steps: passos.map(n => ({id: n, n, ok: true}))});
  localStorage.setItem('planner2027_v1', JSON.stringify({goals: [
    meta('Treinar 4x por semana', 'Montar a ficha', 'Completar o 1º mês', 'Reavaliar as cargas'),
    meta('Rotina de skincare constante', 'Escolher produtos', '30 dias seguidos'),
    meta('Rotina de skincare constante', 'Passo meu'),
    meta('Minha meta'),
  ]}));
  const lidas = load().goals.map(g => g.id).join();
  if (guardado === null) localStorage.removeItem('planner2027_v1');
  else localStorage.setItem('planner2027_v1', guardado);
  ok('tira só as rotinas de exemplo', lidas === 'Rotina de skincare constante1,Minha meta0', lidas);

  B('Nova meta').click();
  await W(200);
  await por(q('[aria-label="Título"]'), 'Correr 5 km');
  await por(q('select[aria-label="Área"]'), 'Saúde', 'change');
  await por(q('input[aria-label="Prazo"]'), '2027-03-31');
  B('Adicionar passo').click();
  await W(80);
  B('Adicionar passo').click();
  await W(80);
  ok('um coração por data', qq('.mt-flor').length === 2, qq('.mt-flor').length);

  const antes = qq('[data-meta]').length;
  B('Nova meta').click();
  await W(200);
  const nova = dados().goals[0];
  ok('nova meta abre para editar', qq('[data-meta]').length === antes + 1 && nova.title === 'Nova meta' && !!q('.mt-abre input[aria-label="Título"]'));
  await por(q('[aria-label="Título"]'), 'Viajar juntos');
  await por(q('select[aria-label="Área"]'), 'Amor', 'change');
  ok('edita título e área', dados().goals[0].title === 'Viajar juntos' && dados().goals[0].cat === 'Amor');
  const regua = cartao('Viajar juntos').querySelector('.mt-regua');
  await por(regua, '60');
  ok('arrastando ainda não grava', dados().goals[0].pct === undefined);
  regua.dispatchEvent(new Event('change', {bubbles: true}));
  await W(100);
  ok('soltar a barra grava a porcentagem', dados().goals[0].pct === 60, JSON.stringify(dados().goals[0]));

  const coracao = qq('.mt-flor').find(b => b.textContent === '2');
  ok('metas do mesmo dia dividem o coração', !!coracao && qq('.mt-flor').length === 2);
  coracao?.click();
  await W(150);
  const chip = qq('main .chip').find(b => b.textContent.includes('Criar reserva'));
  ok('o coração lista as metas do dia', !!chip);
  chip?.click();
  await W(200);
  ok('tocar na lista abre a meta', titulo('Criar reserva de emergência').getAttribute('aria-expanded') === 'true');

  qq('.mt-volta')[0].dispatchEvent(new MouseEvent('click', {bubbles: true}));
  await W(150);
  ok('o anel filtra pela área', qq('[data-meta]').length === 1 && !!titulo('Correr 5 km'));
  qq('main .chip').find(b => b.textContent === 'Dinheiro').click();
  await W(150);
  qq('.mt-flor')[0].click();
  await W(200);
  ok('coração de outra área tira o filtro', qq('[data-meta]').length === 3 && titulo('Correr 5 km').getAttribute('aria-expanded') === 'true');

  for (let i = 0; i < 2; i++) {
    const c = qq('.mt-abre input[type=checkbox]')[i];
    if (!c.checked) c.click();
    await W(80);
  }
  ok('completar os passos conclui a meta', cartao('Correr 5 km').innerText.includes('concluída') && dados().goals.find(g => g.cat === 'Saúde').steps.every(x => x.ok));
  ok('chuva de pétalas', !!q('.mt-festa') || matchMedia('(prefers-reduced-motion: reduce)').matches);
  await W(1800);
  ok('as pétalas somem', !q('.mt-festa'));

  const area = q('.mt-regua[aria-label="Amor"]');
  await por(area, '90');
  area.dispatchEvent(new Event('change', {bubbles: true}));
  await W(100);
  ok('ajustar a roda da vida salva só a área', dados().roda.Amor === 90 && dados().roda.Pessoal === 50);
  await por(q('[aria-label="Novo sentimento"]'), ' Corajosa ');
  q('[aria-label="Adicionar sentimento"]').click();
  await W(100);
  ok('adiciona sentimento', dados().sent.includes('corajosa'));
  q('[aria-label="Tirar corajosa"]').click();
  await W(100);
  ok('tira sentimento', !dados().sent.includes('corajosa'));
  let copiado = '';
  Object.defineProperty(navigator, 'clipboard', {configurable: true, value: {writeText: async t => void (copiado = t)}});
  B('Começar meu check-in do mês').click();
  await W(100);
  ok('check-in copia a mensagem', copiado.includes('Viajar juntos (Amor): 60%') && copiado.includes('Amor 90%'), copiado);

  titulo('Viajar juntos').click();
  await W(150);
  B('Excluir meta').click();
  await W(80);
  ok('excluir pede confirmação', dados().goals.length === 3);
  B('Confirmar exclusão?').click();
  await W(100);
  ok('exclui a meta', dados().goals.length === 2);
  ok('sem rolagem para o lado', document.documentElement.scrollWidth <= innerWidth);
});

// Check-in de humor: polvinho, 4 passos, gravação, sono ligado à aba Sono, gráficos e resumo
import {HOJE} from '/js/base/datas.js';

rodar(async () => {
  const dados = () => JSON.parse(localStorage.getItem('planner2027_v1')),
    bip = () => dados().bip[HOJE] || {},
    q = x => document.querySelector(x),
    qq = x => [...document.querySelectorAll(x)],
    clica = async el => {
      el.click();
      await W(120);
    },
    na = t => qq('.ck-janela button').find(b => b.textContent.trim() === t),
    por = (el, v, tipo = 'input') => {
      const classe = {SELECT: HTMLSelectElement, TEXTAREA: HTMLTextAreaElement}[el.tagName] || HTMLInputElement;
      Object.getOwnPropertyDescriptor(classe.prototype, 'value').set.call(el, v);
      el.dispatchEvent(new Event(tipo, {bubbles: true}));
      return W(100);
    };
  await clica(qq('.topnav button').find(b => b.textContent.trim() === 'Bipolaridade'));
  await W(300);
  const exemplo = JSON.stringify(dados().bip[HOJE]);
  await clica(B('Fazer check-in'));
  ok('só continua depois do sentimento', na('Continuar').disabled && na('Registrar e fechar').disabled);
  const rosto = () => q('.ck-janela .ck-mascote svg').getAttribute('class');
  const vistos = new Set();
  for (const n of ['Com raiva', 'Muito triste', 'Triste', 'Normal', 'Feliz', 'Muito feliz']) {
    await clica(na(n));
    vistos.add(q('.ck-janela .ck-mascote .pv-corpo').innerHTML.replace(/url\([^)]*\)/g, ''));
  }
  ok('o polvinho tem um rosto para cada humor', vistos.size === 6 && rosto().includes('pv-mfeliz'));
  await clica(na('Muito baixa'));
  ok('o polvinho reage à energia', rosto().includes('pv-e1'));
  await clica(q('[aria-label="Fechar sem salvar"]'));
  ok('fechar no X não grava', JSON.stringify(dados().bip[HOJE]) === exemplo && !q('.ck-janela'));

  await clica(B('Fazer check-in'));
  await clica(na('Feliz'));
  await clica(na('Ativa'));
  const [vel, pens] = qq('.ck-janela select');
  await por(vel, 'Rápidos', 'change');
  await por(pens, 'Claros', 'change');
  await clica(na('Continuar'));
  await clica(na('Dança'));
  await clica(na('Yoga'));
  await clica(na('Continuar'));
  const [deitei, acordei] = qq('.ck-janela input');
  await por(deitei, '23:00');
  await por(acordei, '06:30');
  await clica(na('Bom'));
  ok('mostra as horas de sono', q('.ck-horas b').textContent === '7,5 h');
  await clica(na('Continuar'));
  await por(q('.ck-janela textarea'), 'Dia leve');
  await clica(na('Salvar'));
  const r = bip();
  ok('grava o dia', r.sentir === 'feliz' && r.energia === 4 && r.vel === 'Rápidos' && r.pens === 'Claros' && r.ativ.join() === 'Dança,Yoga' && r.nota === 'Dia leve' && !r.ex);
  const n = dados().sono[HOJE];
  ok('grava o sono na aba Sono', n.deitou === '23:00' && n.acordou === '06:30' && n.q === 4 && !n.ex);
  ok('mostra o resumo do dia', q('.ck-hoje h3').textContent === 'Feliz' && !!q('.ck-hoje .hb-festa'));

  // Pular não apaga o que já estava salvo; estado e sintomas continuam no mesmo dia
  await clica(B('Estável'));
  await clica(B('Editar check-in'));
  await clica(na('Com raiva'));
  await clica(na('Continuar'));
  await clica(na('Dança'));
  await clica(na('Pular'));
  await clica(na('Pular'));
  await clica(na('Pular e fechar'));
  ok('pular mantém o que já tinha', bip().sentir === 'raiva' && bip().ativ.join() === 'Dança,Yoga' && bip().nota === 'Dia leve' && bip().estado === 'Estável');

  ok('três gráficos', qq('.ck-graf svg[role=img]').length === 3 && qq('.ck-coluna').length === 1);
  const g = q('.ck-graf'),
    c = g.getBoundingClientRect();
  g.dispatchEvent(new PointerEvent('pointermove', {bubbles: true, clientX: c.right - 16, clientY: c.top + 40}));
  await W(100);
  ok('caixinha do gráfico', q('.ck-dica')?.innerText.includes('Com raiva'), q('.ck-dica')?.innerText);
  await clica(B('7 dias'));
  ok('trocar o período com um dia destacado', qq('.ck-graf').length === 3 && !main().innerText.includes('teve um problema'));
  await clica(B('Copiar resumo para o psiquiatra'));
  await W(200);
  const t = qq('main textarea').at(-1).value;
  ok('resumo leva o check-in', t.includes('Com raiva 1') && t.includes('Dança (1)') && t.includes('Rápidos (1)') && t.includes('Dia leve'), t);
  ok('sem rolagem para o lado', document.documentElement.scrollWidth <= innerWidth);
  function main() {
    return q('main');
  }
});

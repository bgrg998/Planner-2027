// Ciclo: roda, começo e final, fluxo, listas completas, remédios, autoexame e registros antigos
import {HOJE, add} from '/js/base/datas.js';

rodar(async () => {
  const dados = () => JSON.parse(localStorage.getItem('planner2027_v1')),
    log = (d = HOJE) => dados().log[d] || {},
    q = x => document.querySelector(x),
    qq = x => [...document.querySelectorAll(x)],
    na = (t, onde = '.cc-reg') => [...q(onde).querySelectorAll('button')].find(b => b.textContent.trim().endsWith(t)),
    clica = async el => {
      el.dispatchEvent(new MouseEvent('click', {bubbles: true}));
      await W(150);
    },
    parte = t => clica(na(t, '.cc-abas'));
  await clica(qq('.topnav button').find(b => b.textContent.trim() === 'Ciclo'));
  await W(300);
  const {start, per} = dados().cyc;
  ok('roda com um ponto por dia do ciclo', qq('.cc-conta').length === 28);
  ok('DIU e ajuste do ciclo continuam', document.body.innerText.includes('Meu DIU') && !!q('.cc-ajuste input[type=date]'));

  await clica(na('Começo'));
  ok('começo inicia o ciclo', dados().cyc.start === HOJE && log().ini && q('.cc-centro b').textContent === 'Dia 1');
  await clica(na('Começo'));
  ok('desmarcar volta a data anterior', dados().cyc.start === start && !log().ini);
  await clica(na('Começo'));
  await clica(na('Muito intenso'));
  ok('fluxo salva e pinta o calendário', log().fluxo === 'Muito intenso' && q('.cc-mes [aria-current]').classList.contains('real'));
  await clica(na('Com preservativo'));
  await clica(q('[aria-label="Mais uma vez"]'));
  ok('relação mantém o formato antigo', log().sexo === 'Protegido' && log().vezes === 1);

  await parte('Corpo');
  await clica(na('Ver todos'));
  const meu = dados().syms[0];
  await clica(na('Tontura', '.cc-janela'));
  await clica(qq('.cc-janela .cc-pil')[0]);
  await clica(na('Pronto', '.cc-janela'));
  ok('lista completa salva e fecha', log().sin[0] === 'Tontura' && log()['s' + meu.id] === true && !q('.cc-janela'));
  ok('marcados aparecem no registro', na('Tontura').getAttribute('aria-pressed') === 'true' && na(meu.n, '.cc-meus').getAttribute('aria-pressed') === 'true');
  await clica(na('Muita energia'));
  await parte('Emoções');
  await clica(na('Alegre'));
  ok('energia e emoção salvas', log().energia === 'Muita energia' && log().emo[0] === 'Alegre');
  await parte('Saúde');
  const med = dados().meds[0];
  await clica(na(med.n));
  ok('remédio é o mesmo de Hábitos', dados().chk[HOJE][med.id] === true);
  await clica(na('Está tudo bem'));
  await clica(na('Caroço'));
  ok('autoexame troca "tudo bem" pelo sinal', log().mama.join() === 'Caroço' && !!q('.cc-aviso'));

  await clica(qq('.cc-conta')[3]);
  ok('tocar na roda muda o dia', q('.cc-centro b').textContent === 'Dia 4');
  await parte('Ciclo');
  await clica(na('Final'));
  ok('final ajusta os dias de fluxo', +dados().cyc.per === 4 && log(add(HOJE, 3)).fim);
  await clica(na('Final'));
  ok('desmarcar o final volta ao anterior', +dados().cyc.per === +per);
  ok('sem rolagem para o lado', document.documentElement.scrollWidth <= innerWidth);
});

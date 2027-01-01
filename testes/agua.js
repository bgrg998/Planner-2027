// Água: copo, garrafa, desfazer, horários, comida, comemoração e o mesmo cartão no Início
import {HOJE} from '/js/base/datas.js';

rodar(async () => {
  const dados = () => JSON.parse(localStorage.getItem('planner2027_v1')),
    soma = () => Object.values(dados().blk[HOJE] || {}).reduce((a, x) => a + x, 0),
    q = x => document.querySelector(x),
    qq = x => [...document.querySelectorAll(x)],
    clica = async el => {
      el.click();
      await W(120);
    },
    aba = async nome => {
      await clica(qq('.topnav button').find(b => b.textContent.trim() === nome));
      await W(300);
    };
  await aba('Hábitos');
  ok('começa vazio, com desfazer travado', soma() === 0 && B('desfazer').disabled);
  await clica(B('+ copo'));
  await clica(B('+ garrafa'));
  await W(1200);
  ok('copo e garrafa somam', soma() === 700 && q('.ag-num').textContent === '0,70 L', q('.ag-num').textContent);
  await clica(B('desfazer'));
  ok('desfazer tira o último', soma() === 200);
  await clica(B('07:00'));
  ok('horário marca', dados().blk[HOJE]['07:00'] === 200 && B('07:00').getAttribute('aria-pressed') === 'true');
  await clica(B('07:00'));
  ok('horário desmarca', soma() === 200);
  await clica(B('Verduras no almoço'));
  ok('comida salva', dados().chk[HOJE]['ag-verdura'] === true);

  await aba('Início');
  ok('Início mostra o mesmo copo', qq('.ag-copo').length === 1 && q('.ag-num').textContent === '0,20 L' && !q('.ag-horas'));
  await clica(B('Bebi a das 07:00'));
  ok('Início marca o próximo horário', dados().blk[HOJE]['07:00'] === 200 && !!B('Bebi a das 08:30'));
  for (let i = 0; i < 3; i++) await clica(B('+ garrafa'));
  ok('comemora a meta', soma() === 1900 && q('.ag .hb-festa')?.textContent.includes('Meta de água'));
  ok('sem rolagem para o lado', document.documentElement.scrollWidth <= innerWidth);

  await aba('Hábitos');
  ok('Hábitos recebe o que veio do Início', soma() === 1900 && B('07:00').getAttribute('aria-pressed') === 'true' && q(`.hb-rola [data-k="${HOJE}"][data-id="agua"]`).getAttribute('aria-pressed') === 'true');
  await clica(B('desfazer'));
  ok('desfazer funciona depois de trocar de aba', soma() === 1400);
  await clica(qq('main [role=switch]')[0]);
  ok('Baixa Energia usa o mesmo cartão', qq('.ag-copo').length === 1 && !!B('08:30'));
});

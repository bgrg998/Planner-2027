// Abre todas as abas e confere se cada uma mostra conteúdo e se os dados são salvos
import {TABS} from '/js/menu.js';

rodar(async () => {
  const menu = i => document.querySelectorAll('.topnav button')[i];
  const main = () => document.querySelector('main');
  const salvo = () => JSON.parse(localStorage.getItem('planner2027_v1'));
  const SUB = {
    Calendário: ['Mês', 'Semana', 'Ajustar rotina', 'Fechar'],
    Alimentação: ['Semana'],
    Estudos: ['Cursos Extras', 'Fila de Leitura'],
    Exames: ['Exames de sangue'],
    Notas: ['Organizadas'],
  };
  for (let i = 0; i < TABS.length; i++) {
    menu(i).click();
    await W(200);
    const vazia = () => !main() || main().innerText.length < 20 || main().innerText.includes('Esta aba teve um problema');
    ok('aba ' + TABS[i][0], !vazia(), main()?.innerText.slice(0, 200));
    for (const nome of SUB[TABS[i][0]] || []) {
      ok('  existe ' + nome, !!B(nome));
      B(nome)?.click();
      await W(150);
      ok('  ' + nome, !vazia());
    }
  }
  const aba = nome => menu(TABS.findIndex(t => t[0] === nome));
  aba('Hábitos').click();
  await W(200);
  const marca = () => main().querySelector('.hb-b:not(:disabled)').getAttribute('aria-pressed'),
    antes = marca();
  main().querySelector('.hb-b:not(:disabled)').click();
  await W(200);
  ok('marcar hábito salva', marca() !== antes && Object.keys(salvo().chk).length > 0);
  for (const [botao, titulo] of [['Ver evolução', 'Meu sono'], ['Abrir caderno', 'Minhas notas'], ['Abrir monitor', 'Monitor de bipolaridade']]) {
    aba('Início').click();
    await W(300);
    B(botao).click();
    await W(200);
    ok('Início > ' + botao, main().innerText.includes(titulo));
  }
  aba('Início').click();
  await W(200);
  ok('sem Vision board no menu, com os dados guardados', !TABS.some(t => t[0] === 'Vision board') && salvo().vision.length > 0);
  ok('sem rolagem para o lado', document.documentElement.scrollWidth <= innerWidth);
});

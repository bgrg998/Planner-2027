// Funções usadas por todos os testes
const falhas = [];
addEventListener('error', e => falhas.push(e.message || 'não carregou ' + (e.target.src || e.target.href)), true);
addEventListener('unhandledrejection', e => falhas.push('promessa: ' + e.reason));
const W = t => new Promise(r => setTimeout(r, t));
const B = t => [...document.querySelectorAll('main button')].find(b => b.textContent.trim() === t);
const o = [];
const ok = (nome, certo, extra = '') => o.push((certo ? 'OK    ' : 'FALHA ') + nome + (certo ? '' : ' ' + extra));
const FIM = () => {
  const p = document.createElement('pre');
  p.id = 'RESULTADO';
  p.textContent = o.join('\n') + '\nERROS: ' + (falhas.join(' || ') || 'nenhum');
  document.body.append(p);
};
const rodar = fn =>
  W(1500)
    .then(fn)
    .catch(e => o.push('PAROU ' + e.stack))
    .then(FIM);

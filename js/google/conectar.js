// Google Calendar: login e conexão.
import {G_CLIENT_ID} from '../config.js';

export const G_ESCOPOS = [
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.readonly',
];
// Guardado só neste aparelho: planner2027_google = {token, vence, email} e planner2027_google_ocultas = agendas desligadas
export const gLer = () => {
  try {
    return JSON.parse(localStorage.getItem('planner2027_google')) || {};
  } catch (e) {
    return {};
  }
};
export const gSalvar = o => {
  try {
    localStorage.setItem('planner2027_google', JSON.stringify(o));
  } catch (e) {}
};
export const gOcultas = () => {
  try {
    return JSON.parse(localStorage.getItem('planner2027_google_ocultas')) || [];
  } catch (e) {
    return [];
  }
};
export const gToken = () => {
  const g = gLer();
  return g.token && g.vence > Date.now() + 6e4 ? g.token : null;
};
export const gVencendo = () => {
  const g = gLer();
  return !!g.token && g.vence < Date.now() + 6e5;
}; // faltam menos de 10 min
export const gErro = (msg, reconectar = false) => Object.assign(new Error(msg), {reconectar});
// Chamar SEMPRE dentro de um clique, senão o navegador bloqueia a janela do Google
export const gConectar = () =>
  new Promise((ok, no) => {
    const o = window.google?.accounts?.oauth2;
    if (!o)
      return no(
        gErro(
          'O login do Google ainda não carregou. Espere alguns segundos e tente de novo. Se continuar, desative o bloqueador de anúncios.',
        ),
      );
    const {email} = gLer();
    o.initTokenClient({
      client_id: G_CLIENT_ID,
      scope: G_ESCOPOS.join(' '),
      ...(email ? {login_hint: email} : {}),
      callback: r => {
        if (r.error)
          return no(
            gErro(
              r.error === 'access_denied'
                ? 'O acesso não foi autorizado no Google.'
                : 'O Google não conectou (' + r.error + ').',
            ),
          );
        if (!o.hasGrantedAllScopes(r, ...G_ESCOPOS))
          return no(gErro('Faltou permissão. Conecte de novo e marque todas as caixas na tela do Google.'));
        gSalvar({email, token: r.access_token, vence: Date.now() + r.expires_in * 1000});
        ok();
      },
      error_callback: e =>
        no(
          gErro(
            e.type === 'popup_closed'
              ? 'A janela do Google foi fechada antes de terminar.'
              : e.type === 'popup_failed_to_open'
                ? 'O navegador bloqueou a janela do Google. Permita pop-ups para este site e tente de novo.'
                : 'Não consegui abrir o login do Google.',
          ),
        ),
    }).requestAccessToken({prompt: ''});
  });
export const gDesconectar = () => {
  const {token} = gLer();
  localStorage.removeItem('planner2027_google');
  localStorage.removeItem('planner2027_google_ocultas');
  try {
    if (token) google.accounts.oauth2.revoke(token);
  } catch (e) {}
};

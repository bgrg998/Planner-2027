// Login e sincronização com o Supabase.
import {saveFile} from '../base/arquivos.js';
import {html, useEffect, useState} from '../base/react.js';
import {Card} from '../componentes/basicos.js';
import {SUPABASE_KEY, SUPABASE_URL} from '../config.js';
import {SEED} from './dados-iniciais.js';
import {semRotinas} from './salvar.js';

export const nuvem = SUPABASE_URL && SUPABASE_KEY ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
export const lerMeta = () => {
  try {
    return JSON.parse(localStorage.getItem('planner2027_sync')) || {};
  } catch (e) {
    return {};
  }
};
export function Sync({s, setS}) {
  const [user, setUser] = useState(null),
    [email, setEmail] = useState(''),
    [senha, setSenha] = useState(''),
    [msg, setMsg] = useState('');
  const atual = React.useRef(s),
    ocupado = React.useRef(false);
  atual.current = s;
  const sincronizar = async () => {
    if (!user || ocupado.current) return;
    ocupado.current = true;
    try {
      let meta = lerMeta();
      if (meta.u !== user.id) meta = {u: user.id};
      const guarda = (v, base) => localStorage.setItem('planner2027_sync', JSON.stringify({u: user.id, v, base}));
      const r = await nuvem.from('planner').select('v').eq('user_id', user.id).maybeSingle();
      if (r.error) throw r.error;
      if (r.data && r.data.v !== meta.v) {
        const c = await nuvem.from('planner').select('dados,v').eq('user_id', user.id).single();
        if (c.error) throw c.error;
        r.data = c.data;
      }
      const cur = JSON.stringify(atual.current),
        v = Date.now();
      if (!r.data) {
        const i = await nuvem.from('planner').insert({user_id: user.id, dados: atual.current, v});
        if (i.error) throw i.error;
        guarda(v, cur);
      } else if (r.data.v !== meta.v) {
        if (cur !== meta.base) localStorage.setItem('planner2027_copia', cur);
        const novo = {...SEED, ...semRotinas(r.data.dados)};
        atual.current = novo;
        setS(novo);
        guarda(r.data.v, JSON.stringify(novo));
      } else if (cur !== meta.base) {
        const g = await nuvem
          .from('planner')
          .update({dados: atual.current, v})
          .eq('user_id', user.id)
          .eq('v', meta.v)
          .select('v');
        if (g.error) throw g.error;
        if (g.data.length) guarda(v, cur);
      }
      setMsg('Sincronizado às ' + new Date().toLocaleTimeString('pt-BR'));
    } catch (e) {
      setMsg('Não sincronizou: ' + (e.message || 'sem conexão'));
    }
    ocupado.current = false;
  };
  useEffect(() => {
    if (!nuvem) return;
    nuvem.auth.getSession().then(r => setUser(r.data.session?.user || null));
    const l = nuvem.auth.onAuthStateChange((_, x) => setUser(x?.user || null));
    return () => l.data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    const t = setTimeout(sincronizar, 1500);
    return () => clearTimeout(t);
  }, [s, user]);
  useEffect(() => {
    const i = setInterval(() => {
        if (!document.hidden) sincronizar();
      }, 10000),
      f = () => sincronizar();
    addEventListener('focus', f);
    return () => {
      clearInterval(i);
      removeEventListener('focus', f);
    };
  }, [user]);
  const entrar = async () => {
    setMsg('Entrando…');
    const r = await nuvem.auth.signInWithPassword({email, password: senha});
    setMsg(r.error ? 'Não entrou: confira e-mail e senha.' : '');
    setSenha('');
  };
  const copia = localStorage.getItem('planner2027_copia');
  return html`<${Card} t="Sincronização" c="mb-4">${!nuvem ? html`<p class="text-sm">Ainda não configurada. Os dados estão só neste aparelho.</p>` : user ? html`<div class="flex flex-wrap gap-2 items-center text-sm"><span>${user.email}</span><span role="status">${msg}</span><button class="chip" onClick=${() => nuvem.auth.signOut()}>Sair</button>${copia && html`<button class="chip" onClick=${() => saveFile('planner-copia-anterior.json', copia)}>Baixar cópia anterior deste aparelho</button>`}</div>` : html`<div class="flex flex-wrap gap-2"><input class="in" type="email" placeholder="E-mail" value=${email} onChange=${e => setEmail(e.target.value)}/><input class="in" type="password" placeholder="Senha" value=${senha} onChange=${e => setSenha(e.target.value)} onKeyDown=${e => e.key === 'Enter' && entrar()}/><button class="btn" onClick=${entrar}>Entrar</button><span role="status" class="text-sm">${msg}</span></div>`}<//>`;
}

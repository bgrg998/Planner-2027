# Planner 2027

Planner digital pessoal de 2027: calendário, hábitos, ciclo, alimentação, treinos, metas, estudos, consultas, finanças, exames, sono, notas e monitor de humor.

O app inteiro fica em um único arquivo, `index.html`. Não há `npm` nem build. As bibliotecas (React 18, htm, Tailwind, Recharts, Lucide, Supabase) vêm de CDN, então é preciso internet para abrir.

## Testar no computador

1. No VS Code, abra esta pasta em **File > Open Folder**.
2. Em **Extensions**, instale **Live Server**.
3. Clique com o botão direito no `index.html` e em **Open with Live Server**.

O endereço local guarda dados separados do site publicado. Para testar com os seus, use **Exportar Backup** no site e **Importar Backup** no teste.

Atenção: com as chaves do Supabase preenchidas e o login feito no teste local, as mudanças vão para os dados reais.

## Sincronização (Supabase)

Sem as chaves, o app funciona normalmente, mas os dados ficam só no aparelho. Para sincronizar, preencha no `index.html`:

```js
const SUPABASE_URL='';
const SUPABASE_KEY=''; // somente a publishable, nunca a secret
```

Se o Supabase já estiver configurado, copie os dois valores do arquivo que está no GitHub. Para um projeto novo, rode no SQL Editor:

```sql
create table if not exists planner (
  user_id uuid primary key references auth.users(id),
  dados jsonb not null,
  v bigint not null
);
alter table planner enable row level security;
grant select, insert, update on planner to authenticated;
drop policy if exists "so_eu" on planner;
create policy "so_eu" on planner for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

Depois crie o usuário em **Authentication > Users** e desative novos cadastros.

## Publicar

1. Exporte um backup no site.
2. No GitHub (repositório **privado**), use **Add file > Upload files**, envie o `index.html` e faça **Commit changes**.
3. A Vercel publica sozinha. Espere **Ready** em Deployments e recarregue o site.

## Regras para não quebrar nada

- Não renomear as chaves do `localStorage`:
  - `planner2027_v1`: dados
  - `planner2027_sync`: controle da sincronização
  - `planner2027_copia`: cópia anterior do aparelho
  - `planner2027_clima`: cache do clima
  - `planner2027_google`: conexão com o Google Calendar (só neste aparelho)
  - `planner2027_google_ocultas`: agendas desligadas na legenda
  - `planner2027`: chave antiga, lida na primeira abertura
- Dado novo entra no objeto `SEED` com um valor inicial. Não mudar o formato dos campos existentes.
- A interface usa React 18 com `htm` (não é JSX). Listas editáveis usam o componente `Rows`.
- Abas novas entram no array `TABS`.
- Nunca colocar chave **secret**, senha ou dados pessoais de saúde no código.
- Fazer uma mudança por vez, testar e só então publicar.

### Cores

| Nome | Código |
|---|---|
| Cereja | `#C9184A` |
| Rosa | `#FF4D6D` |
| Vinho | `#590D22` |
| Rosa pastel | `#FFB3C1` |
| Fundo | branco |

## O que funciona onde

| Recurso | Situação |
|---|---|
| Assistente (conversa) | Só na versão do claude.ai. Na Vercel, as anotações funcionam. |
| Clima | Funciona fora do claude.ai. |
| Google Calendar | Em **Calendário > Google Calendar**, só no endereço publicado (o login não funciona no teste local). É a visão principal: cria, edita, arrasta, exclui e sincroniza a cada 60 segundos com a aba aberta. A conexão dura cerca de 1 hora e depois pede um clique em Reconectar. O código fica entre os comentários `GOOGLE CALENDAR: INÍCIO` e `FIM`. |

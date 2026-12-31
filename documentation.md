# Planner 2027

Planner digital pessoal de 2027: calendário ligado ao Google, hábitos, ciclo, alimentação, treinos, metas, estudos, consultas, finanças, exames, sono, notas e monitor de humor.

| | |
|---|---|
| **Site** | https://planner-2027-eight-green.vercel.app |
| **Código** | https://github.com/bgrg998/Planner-2027 (branch `main`, repositório público) |
| **Publicação** | Vercel, projeto `planner-2027`. Cada envio para `main` publica sozinho. |
| **Dados na nuvem** | Supabase, tabela `planner` |
| **Agenda** | Google Calendar, projeto `Planner` no Google Cloud |

O endereço `planner-three-black.vercel.app` é a versão antiga e não recebe atualizações.

## Como o projeto funciona

O app inteiro fica em um único arquivo, `index.html`. Não há `npm`, build nem servidor próprio. As bibliotecas (React 18, htm, Tailwind, Recharts, Lucide, Supabase, login do Google) vêm da internet, então é preciso conexão para abrir.

| Arquivo | Para que serve |
|---|---|
| `index.html` | O app |
| `documentation.md` | Este guia |
| `.gitignore` | Impede o envio de backups, credenciais e arquivos locais ao GitHub |
| `.vercelignore` | Impede que a documentação e arquivos locais sejam publicados no site |

Onde ficam os dados:

- **Registros do planner:** no navegador e, com login feito, no Supabase.
- **Eventos do Google:** só no Google Calendar. Não entram no backup nem no Supabase.
- **Conexão com o Google:** só no navegador de cada aparelho.

## Fazer uma mudança

1. Edite o `index.html`.
2. Teste no computador (próxima seção).
3. Envie para o GitHub:

   ```powershell
   git add index.html documentation.md
   git commit -m "Descreva a mudança"
   git push
   ```

4. Espere cerca de um minuto e recarregue o site com **Ctrl+F5**.

Antes de uma mudança grande, use **Exportar Backup** no site. Guarde o arquivo fora desta pasta, porque ele tem dados de saúde e finanças.

Se algo quebrar, em **Deployments**, na Vercel, abra o menu da publicação anterior e escolha **Instant Rollback**. Depois de um rollback, os envios seguintes podem não ir ao ar até você promover uma publicação nova.

## Testar no computador

1. No VS Code, instale a extensão **Live Server**.
2. Clique com o botão direito no `index.html` e em **Open with Live Server**.

- O endereço local guarda dados separados do site. Eles só ficam iguais com login nos dois, ou com **Exportar** e **Importar Backup**.
- Com o login feito, as mudanças do teste vão para os **dados reais**.
- O login do Google **não funciona** no endereço local. Teste essa parte no site publicado.

## Sincronização (Supabase)

Já está configurada. As duas constantes ficam no `index.html`:

- `SUPABASE_URL`: endereço do projeto
- `SUPABASE_KEY`: chave **publishable**, que pode ficar visível. Nunca usar a `secret`.

O que protege os dados é o login junto com a regra `so_eu`, que só deixa cada pessoa acessar a própria linha. Novos cadastros estão desativados.

O primeiro login em um aparelho traz os dados da nuvem e substitui os da tela. A versão que estava no aparelho fica disponível em **Baixar cópia anterior deste aparelho**.

No plano gratuito, o Supabase pode pausar um projeto sem uso. Se a sincronização parar, reative-o no painel.

<details>
<summary>SQL para recriar a tabela em um projeto novo</summary>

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

Depois, crie o usuário em **Authentication > Users** e desative novos cadastros.

</details>

## Google Calendar

É a visão principal do menu **Calendário**.

- **Criar:** clicar em um horário vazio ou em **+ Evento**.
- **Editar e excluir:** clicar no evento. Nos repetidos, **Editar este** e **Excluir este** mudam só aquele dia, e **Excluir todos** apaga a série.
- **Mover e mudar a duração:** arrastar o evento ou puxar a borda de baixo (só com mouse).
- **Agendas:** ligar e desligar pela legenda. Agendas de outras pessoas e feriados são só leitura.
- **Sincronização:** o que muda no planner vai na hora para o Google. O que muda no Google aparece em até 60 segundos com a aba aberta, ou ao voltar para ela.

Limites:

- A conexão dura cerca de 1 hora. Depois, é preciso clicar em **Reconectar Google**, porque o site não tem servidor para renovar sozinho.
- Os eventos, consultas, trabalho e faculdade cadastrados no planner **não** vão para o Google. Ficam em **Agenda do dia** e **Calendário do planner**.
- A tela **Início** ainda não mostra os eventos do Google.

### Configuração no Google Cloud

- **Google Calendar API** ativada.
- Tela de permissão do tipo **Externo**, em modo **Teste**. Só entra quem está em **Usuários de teste**.
- ID do cliente do tipo **Aplicativo da Web**, com `https://planner-2027-eight-green.vercel.app` em **Origens JavaScript autorizadas**, sem barra no final.
- No código fica só o **Client ID**, que é público. O **Client Secret** não é usado.

### Erros comuns

| Mensagem | O que fazer |
|---|---|
| "O Google não verificou este app" | É normal. Clique em **Avançado** e em **Acessar Planner**. |
| `origin_mismatch` | O endereço do site não está em **Origens JavaScript autorizadas**. Depois de corrigir, espere alguns minutos. |
| Acesso negado (403) | A conta não está em **Usuários de teste**. |
| Faltou permissão | Conecte de novo e marque todas as caixas. |
| Janela bloqueada | Permita pop-ups para o site. |

### No código

Tudo fica entre os comentários `GOOGLE CALENDAR: INÍCIO` e `GOOGLE CALENDAR: FIM`, dividido em: conectar, ler, gravar, contas da tela, formulário, tela e sincronização. O componente principal é `GoogleCal`, aberto por `AgendaTab`.

## Regras para não quebrar nada

- Não renomear as chaves do `localStorage`:

  | Chave | O que guarda |
  |---|---|
  | `planner2027_v1` | Dados do planner |
  | `planner2027_sync` | Controle da sincronização |
  | `planner2027_copia` | Cópia anterior do aparelho |
  | `planner2027_clima` | Cache do clima |
  | `planner2027_google` | Conexão com o Google |
  | `planner2027_google_ocultas` | Agendas desligadas na legenda |
  | `planner2027` | Chave antiga, lida na primeira abertura |

- Dado novo entra no objeto `SEED` com um valor inicial. Não mudar o formato dos campos existentes.
- A interface usa React 18 com `htm` (não é JSX). Listas editáveis usam o componente `Rows`.
- Abas novas entram no array `TABS`.
- Nunca colocar no código, nem nesta pasta, chave `secret`, Client Secret, senha ou dados pessoais de saúde.
- Fazer uma mudança por vez, testar e só então publicar.

## Visual

| Cor | Código |
|---|---|
| Cereja (principal) | `#C9184A` |
| Rosa | `#FF4D6D` |
| Vinho | `#590D22` |
| Rosa pastel | `#FFB3C1` |
| Texto | `#4A2A33` |
| Bordas | `#F1D5DC` |
| Fundo | `#FFFFFF` |

- **Títulos:** Instrument Serif. **Textos:** DM Sans.
- **Classes prontas:** `card` (cartão), `btn` (botão principal), `chip` (botão secundário), `on` (selecionado), `in` (campo).
- **Celular:** até 768 px de largura, com menu na parte de baixo. No computador, o menu fica à esquerda.

## O que funciona onde

| Recurso | Site publicado | Teste local | claude.ai |
|---|---|---|---|
| Planner e backup | Sim | Sim | Sim |
| Sincronização (Supabase) | Sim | Sim | Não testado |
| Google Calendar | Sim | Não | Não |
| Clima | Sim | Sim | Não |
| Assistente: conversa | Não | Não | Sim |
| Assistente: anotações | Sim | Sim | Sim |

## Ideias para depois

- Mostrar os eventos do Google na tela **Início**.
- Botão **Enviar para o Google** nos eventos e consultas do planner.

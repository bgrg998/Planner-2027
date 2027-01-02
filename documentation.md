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

## Para pedir uma mudança

Abra o Claude Code nesta pasta e peça em português, do seu jeito. Exemplos:

- "Quero um campo de observação na aba Casa"
- "Deixa o cartão de água mais para cima no Início"
- "A aba Sono está com erro", junto com um print

O Claude faz a mudança, testa e pergunta antes de publicar. Para ver uma ideia antes, use `/preview-mockups`. Para conferir e publicar, use `/qa-push`.

O resto deste guia é a parte técnica.

## Como o projeto funciona

Só front-end: não há `npm`, build nem servidor próprio. O navegador lê os arquivos direto. As bibliotecas (React 18, htm, Tailwind, Recharts, Lucide, Supabase, login do Google) vêm da internet, então é preciso conexão para abrir.

| Onde | O que tem |
|---|---|
| `index.html` | Página inicial, que chama o resto |
| `estilos.css` | Visual |
| `js/app.js` | Começo de tudo |
| `js/menu.js` | Lista das abas e menu do celular |
| `js/config.js` | Endereços e chaves públicas |
| `js/abas/` | Um arquivo por aba |
| `js/google/` | Calendário: tela, formulário, rotina, compromissos do planner e conexão com o Google |
| `js/dados/` | Dados iniciais, contas, sincronização e backup |
| `js/componentes/` | Peças visuais usadas em várias abas |
| `js/assistente/` | Assistente |
| `js/base/` | Datas, textos e arquivos |
| `testes/` | Verificações automáticas |
| `ferramentas/` | Comandos de teste e do arquivo único |
| `arquivo-unico/` | O planner em um HTML só, gerado automaticamente |
| `CLAUDE.md` | Instruções que o Claude segue neste projeto |
| `.gitignore` e `.vercelignore` | O que não vai para o GitHub e para o site |

### Arquivo único

`arquivo-unico/planner-2027.html` é o backup do app e a versão para usar no claude.ai, onde a conversa do Assistente funciona. Não edite esse arquivo: mude os arquivos em `js/` e gere de novo.

Ele guarda o **app**, não os seus registros. Para os registros, use **Exportar Backup** no site.

Onde ficam os dados:

- **Registros do planner:** no navegador e, com login feito, no Supabase.
- **Eventos do Google:** só no Google Calendar. Não entram no backup nem no Supabase.
- **Conexão com o Google:** só no navegador de cada aparelho.

## Fazer uma mudança

1. Edite o arquivo da aba em `js/abas/`.
2. Teste e gere o arquivo único:

   ```powershell
   node ferramentas/testar.mjs
   node ferramentas/gerar-arquivo-unico.mjs
   ```

3. Envie para o GitHub, citando os arquivos que mudaram:

   ```powershell
   git add js/abas/casa.js arquivo-unico/planner-2027.html
   git commit -m "Descreva a mudança"
   git push
   ```

4. Espere cerca de um minuto e recarregue o site com **Ctrl+F5**.

Antes de uma mudança grande, use **Exportar Backup** no site. Guarde o arquivo fora desta pasta, porque ele tem dados de saúde e finanças.

Se algo quebrar, em **Deployments**, na Vercel, abra o menu da publicação anterior e escolha **Instant Rollback**. Depois de um rollback, os envios seguintes podem não ir ao ar até você promover uma publicação nova.

## Quando algo dá errado

- **Uma aba quebra:** só ela mostra "Esta aba teve um problema", com um texto para copiar. O texto diz o arquivo e a linha do erro.
- **O planner não abre:** a tela mostra o motivo. Também dá para ver em **F12 > Console**.
- **Para conferir tudo:** `node ferramentas/testar.mjs`. Os testes usam o Chrome com um perfil vazio e um Google de mentira, sem tocar nos dados reais.
- **Para testar o arquivo único:** `node ferramentas/testar.mjs unico`.
- **Para ver as telas:** `node ferramentas/testar.mjs fotos`.

## Testar no computador

1. No VS Code, instale a extensão **Live Server**.
2. Clique com o botão direito no `index.html` e em **Open with Live Server**.

- Abrir o `index.html` com dois cliques **não funciona**. Use o Live Server ou, sem ele, o arquivo único.
- O endereço local guarda dados separados do site. Eles só ficam iguais com login nos dois, ou com **Exportar** e **Importar Backup**.
- Com o login feito, as mudanças do teste vão para os **dados reais**.
- O login do Google **não funciona** no endereço local. Teste essa parte no site publicado.

## Sincronização (Supabase)

Já está configurada. As duas constantes ficam em `js/config.js`:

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

## Sono

O medidor aparece na aba **Sono**, no **Início** e no modo Baixa Energia.

- **Registrar:** arraste a lua para a hora em que deitou e o sol para a hora em que acordou, de 15 em 15 minutos. Também dá para digitar os horários.
- **Faixa do medidor:** das 18h às 12h. Para outros horários, digite em **Deitei** e **Acordei**.
- **Marcas da noite:** a lista `MARCAS` fica em `js/abas/sono.js`. Uma marca que sai da lista some da tela, mas continua guardada nas noites que já a tinham.

O desenho fica em `js/componentes/medidor-sono.js`.

## Hábitos

A aba tem a semana, um cartão por hábito, a água e o mês completo.

- **Fita:** dias seguidos marcados se unem. O anel em volta da data mostra quanto do dia foi feito.
- **Semana:** tocar na bolinha marca. Dias futuros ficam travados.
- **Mês completo:** tocar ou arrastar para o lado. **Desfazer** volta a última marcação. A água marca sozinha quando a meta é batida.
- **Água:** veja a parte **Água**, abaixo.
- **Editar:** tocar no nome do item abre nome, cor, dias da semana e, conforme o grupo, produto, dosagem e horário.
- **Sequência:** conta os dias feitos e só recomeça depois de duas faltas seguidas. Dia em que o hábito não vale não é falta.

Nos dados, cada item pode ter `cor` e `dias` (0 = segunda). Os dois são opcionais: sem `dias`, o item vale todos os dias. A conta de **Hoje feito**, no Início, também segue os dias escolhidos (`valeNoDia`, em `js/dados/calculos.js`).

## Água

O cartão com o copo aparece em **Hábitos**, no **Início** (versão curta) e no modo Baixa Energia. Tudo é o mesmo registro.

- **+ copo** e **+ garrafa:** somam 200 ml e 500 ml. Os tamanhos mudam em **Ajustar meta, horários e tamanhos**.
- **Mudar a meta:** em **Hábitos**, no fim do cartão, abrir **Ajustar meta, horários e tamanhos** e digitar a **Meta diária (ml)**. Vale para todos os dias, inclusive os que já passaram.
- **desfazer:** tira o último gole do dia.
- **Horários:** a meta é dividida igualmente entre eles. Tocar marca ou desmarca.
- **Verduras e proteína:** marcações do dia, só em **Hábitos**. Cada uma vale 10 XP, como um hábito, mas não entra no **Hoje feito**.

O desenho fica em `js/componentes/hidratacao.js`. Nos dados, `blk` guarda os ml de cada dia: a chave é o horário ou, nos goles avulsos, `z` e a hora do toque. `hidr.copo` e `hidr.garrafa` são opcionais. As marcações de comida ficam em `chk` (`ag-verdura` e `ag-proteina`).

## Metas

- **O que entra:** só o que tem fim. Rotinas ficam na aba **Hábitos**.
- **Linha do ano:** um coração na data de cada meta. Tocar nele abre a meta. Datas muito próximas dividem o mesmo coração, com um número.
- **Roda da vida:** seis anéis, um por área. Tocar em um anel mostra só as metas daquela área. As barras ajustam a porcentagem, que é uma nota pessoal e não vem das metas.
- **Porcentagem da meta:** com passos, vem dos passos feitos. Sem passos, vem da barra de arrastar.
- **Editar e excluir:** tocar no nome da meta.
- **Como 2027 vai ser:** as palavras aparecem no título, uma de cada vez. Tocar em uma palavra tira da lista.
- **Check-in do mês:** copia uma mensagem com as metas para colar em uma conversa nova no Claude. Nada é enviado sozinho.

Nos dados: `roda` (áreas), `sent` (palavras) e `pct`, em cada meta. As áreas e os desenhos ficam em `js/componentes/progresso-metas.js`. Área nova também entra em `js/assistente/acoes.js`.

As metas de exemplo "Treinar 4x por semana" e "Rotina de skincare constante" eram rotinas e saem sozinhas ao abrir o planner (`semRotinas`, em `js/dados/salvar.js`). Se o nome ou os passos foram mudados, a meta fica.

## Bipolaridade

No alto da aba fica o check-in com o polvinho. Abaixo continuam estado, irritabilidade, sintomas, gatilhos, os gráficos anteriores e o resumo para consulta.

- **Check-in:** quatro passos: sentimento, energia e pensamentos; atividades; sono; texto livre. Só o sentimento é obrigatório.
- **Salvar:** grava em **Salvar**, **Registrar e fechar** ou **Pular e fechar**. O **X** descarta. **Pular** mantém o que já estava salvo.
- **Polvinho:** o rosto, os braços e o movimento seguem o sentimento (com raiva treme, muito triste chora e soluça, muito feliz pula de braços para cima). A cor do corpo é sempre a mesma. Com energia baixa os olhos pesam, e com energia muito ativa ele brilha. No passo do sono, segue a qualidade da noite.
- **Sono:** é o mesmo registro da aba **Sono**.
- **Gráficos:** humor, energia, sono e atividades, em 7, 30 ou 90 dias. Raiva não tem nível: aparece como um losango.
- **Resumo para consulta:** inclui sentimentos, pensamentos e atividades.

O sentimento do check-in não muda o **estado** (Depressão, Estável, Hipomania...), que é marcado à parte e é o que vale para os avisos.

No código: `check-in.js` (passos e listas de opções), `polvo.js` (desenho e humores) e `graficos-humor.js`, em `js/componentes/`. Nos dados, cada dia de `bip` pode ter `sentir`, `vel`, `pens` e `ativ`, todos opcionais. Não mudar as chaves dos humores (`raiva`, `mtriste`, `triste`, `normal`, `feliz`, `mfeliz`).

## Ciclo

À esquerda ficam a roda do ciclo e o calendário do mês. À direita, o registro do dia, em quatro partes: **Ciclo**, **Corpo**, **Emoções** e **Saúde**. No celular, o registro vem embaixo. Cada toque já fica salvo.

- **Roda:** uma bolinha por dia do ciclo. Tocar em uma muda o dia.
- **Começo:** passa a data de início do ciclo para aquele dia. **Final** ajusta os dias de fluxo. Desmarcar volta ao valor anterior.
- **Calendário:** cereja é dia com fluxo anotado; rosa-claro com borda é previsão; o ponto indica registro.
- **Ver todos:** abre a lista completa de sintomas ou emoções. A lista pessoal aparece no alto, em **Minha lista**, e é editada em **Ajustar meu ciclo**.
- **Medicamentos:** são os mesmos da aba **Hábitos**.
- Fertilidade, ovulação e chance de engravidar são estimativas e não servem como método contraceptivo.

No código: `js/abas/ciclo.js` (página e DIU), `js/componentes/registro-ciclo.js` (registro do dia) e `js/dados/listas-ciclo.js` (sintomas e emoções). Cada dia de `log` mantém `fluxo`, `sexo`, `obs`, `nota` e `s` + código do sintoma pessoal. São novos e opcionais: `ini`, `fim`, `sin`, `emo`, `energia`, `org`, `vezes`, `mama`, `ovu` e `grav`. Em `cyc`, `antes` e `perAntes` servem para desfazer. Sintomas e emoções são guardados pelo nome: não renomear os que já existem.

## Google Calendar

O menu **Calendário** tem uma tela só: a semana (ou o mês) e, ao lado, o dia escolhido. Em tela estreita, o dia fica embaixo.

- **Criar:** clicar em um horário vazio (no computador), em **Evento** ou no **+** do painel do dia.
- **Editar e excluir:** clicar no evento. Nos repetidos, **Editar este** e **Excluir este** mudam só aquele dia, e **Excluir todos** apaga a série.
- **Mover e mudar a duração:** arrastar o evento ou puxar a borda de baixo (só com mouse). Evento de dia todo muda por **Editar**.
- **Dia todo:** aparece como uma bolinha ao lado do dia e no alto do painel.
- **Rotina:** trabalho, faculdade e treino aparecem como fundo rosa. Os horários, os respiros, a unha e a sobrancelha ficam em **Ajustar rotina**. **Marcar folga** fica no painel do dia.
- **Compromissos do planner:** eventos antigos, consultas, unha e sobrancelha aparecem tracejados até você clicar em **Enviar para o Google**. Uma consulta remarcada na aba Saúde pode ser enviada de novo e atualiza o mesmo evento.
- **Agendas:** ligar e desligar pela legenda. Agendas de outras pessoas e feriados são só leitura.
- **Sincronização:** o que muda no planner vai na hora para o Google. O que muda no Google aparece em até 60 segundos com a aba aberta, ou ao voltar para ela.

Limites:

- A conexão dura cerca de 1 hora. Depois, é preciso clicar em **Reconectar Google**, porque o site não tem servidor para renovar sozinho.
- Nada vai para o Google sozinho: é preciso clicar em **Enviar para o Google**. A rotina (trabalho, faculdade e treino) nunca vai.
- Unha e sobrancelha entram no aviso de envio só nos próximos 30 dias.
- Um evento apagado direto no Google continua no **Início**. Apagando pela tela do planner, ele sai dos dois.
- A tela **Início** mostra só o que nasceu no planner, não os outros eventos do Google.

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

Tudo fica em `js/google/`. A tela principal é `GoogleCal`, em `tela.js`, aberta por `js/abas/calendario.js`. O que vem do planner fica em `compromissos.js`. O campo `noGoogle`, nos dados, guarda o que já foi enviado, para não duplicar.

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

- Dado novo entra no objeto `SEED` (`js/dados/dados-iniciais.js`) com um valor inicial. Não mudar o formato dos campos existentes.
- A interface usa React 18 com `htm` (não é JSX). Listas editáveis usam o componente `Rows`.
- Aba nova: criar o arquivo em `js/abas/` e incluir em `TABS`, no `js/menu.js`.
- A aba Vision board foi retirada. As frases e fotos antigas continuam guardadas no campo `vision` dos dados e no backup; não apagar esse campo.
- Dois arquivos não podem usar o mesmo nome de função, por causa do arquivo único. O gerador avisa se acontecer.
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

## Skills do Claude Code

Ficam em `%USERPROFILE%\.claude\commands\`, só neste computador. Para usar em outro, copie os arquivos para a mesma pasta de lá.

| Skill | Para que serve |
|---|---|
| `/preview-mockups` | Ver uma ideia antes, em computador e celular |
| `/qa-push` | Conferir tudo e publicar depois do ok |

## Ainda falta testar

- Google Calendar com a conta real: criar, arrastar e excluir um evento, enviar um compromisso do planner, e ver um evento criado no Google aparecer no planner.
- Sincronização entre computador e celular.
- O arquivo único dentro do claude.ai.
- Metas com a conta real: ver se as duas rotinas de exemplo sumiram e colar o check-in do mês em uma conversa do Claude.
- Hábitos com a conta real: marcar no celular e ver a fita, o mês e as marcações antigas no computador.
- Água com a conta real: marcar no Início e ver em Hábitos, no computador e no celular.
- Check-in com a conta real: registrar no celular e ver o polvinho e os gráficos no computador.
- Ciclo com a conta real: ver se os registros antigos aparecem e marcar **Começo** no celular.

## Ideias para depois

- Mostrar os eventos do Google na tela **Início**.
- Trocar o botão **Adicionar ao Google Agenda**, das abas Saúde e Ciclo, por um envio direto.

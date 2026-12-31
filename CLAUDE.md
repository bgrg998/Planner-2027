# Instruções para o Claude

Este é um planner pessoal. A dona pede as mudanças em português e não é programadora.

## Como falar com ela

- Português simples, frases curtas, um passo de cada vez. Diga onde clicar, com o nome do botão.
- Fale do que muda **na tela**, não do código. Não cite arquivos, comandos ou termos técnicos, a menos que ela pergunte.
- Faça você a parte técnica. Peça a ela só o que só ela pode fazer, como senhas, logins e autorizações.
- Se o pedido tiver mais de um sentido, faça **uma** pergunta curta, com opções. Se houver um caminho óbvio, siga e conte o que escolheu.
- Se algo der erro, peça um print ou o texto da caixa "Esta aba teve um problema".

## Como trabalhar

1. Leia a `documentation.md`: ela tem o mapa dos arquivos e as regras.
2. Mude só o que foi pedido, no arquivo da aba certa. Prefira a solução mais simples.
3. Rode `node ferramentas/testar.mjs`. Se criou algo novo, acrescente uma verificação em `testes/`.
4. Se mudou o visual, rode `node ferramentas/testar.mjs fotos` e olhe as imagens.
5. Gere o arquivo único: `node ferramentas/gerar-arquivo-unico.mjs`.
6. Atualize a `documentation.md` se mudou algo que está nela.
7. Mostre o resultado e **peça o ok antes de publicar**. O envio para `main` atualiza o site na hora. Para a conferência completa, use `/qa-push`.

## Nunca

- Mudar o nome das chaves do `localStorage` ou o formato dos dados que já existem: isso apaga ou quebra os registros dela.
- Colocar no projeto chave `secret`, Client Secret, senha, backup ou dado pessoal. O repositório é público.
- Publicar com teste falhando, ou usar `git push --force`.
- Adicionar servidor, `npm`, build ou biblioteca nova sem explicar o motivo e ter o ok.
- Editar `arquivo-unico/planner-2027.html` à mão: ele é gerado.

# Flowpad — plugin para o LearnHarness

Por `B\x65ato\x00`.

Quadro infinito, um por sessão, para montar fluxogramas e mapas do raciocínio enquanto estuda.

## Como usar
- Na sessão (teaching ou practice), clique em **Flowpad** na barra do topo, ou use **Ctrl+Shift+B**.
- **Criar cartão:** clique duas vezes no fundo, ou clique em um tipo na legenda (Conceito, Exemplo, Dúvida, Exercício, Decisão, Resultado).
- **Editar:** clique duas vezes no cartão. Ctrl+Enter ou Esc para terminar.
- **Trocar o tipo:** clique no nome do tipo no topo do cartão.
- **Status:** clique em "+ status" no rodapé (Em andamento → Concluído → nenhum).
- **Ligar cartões:** passe o mouse no cartão e arraste de uma bolinha até outro cartão.
  O tipo da seta nova é o selecionado na segunda linha da legenda (Leva a, Se sim, Se não, Exemplo de, Relacionado).
- **Mudar a seta:** clique nela para trocar o tipo; clique duas vezes no rótulo para renomear.
- **Apagar:** selecione e aperte Delete ou Backspace. Shift + arrastar seleciona vários.
- **Virar cartão:** escreva na caixa "Thinking while reading" e abra o Flowpad; o botão cria um cartão com essa anotação.

O quadro salva sozinho em `<dados do LearnHarness>/plugins/flowpad/data/boards/<id-da-sessão>.json`.

## Instalar
Copie a pasta `flowpad` (com `dist/` dentro) para a pasta de plugins
(Settings → Community plugins → ícone de pasta ao lado de "Installed plugins"),
clique em atualizar a lista e ative o **Flowpad**.

## Desenvolver
```sh
npm ci
npm run build      # gera dist/
npm run typecheck
```
O SDK de tipos (`.sdk/`) é gerado com `npm run sdk` a partir de um checkout do LearnHarness 0.8.0.

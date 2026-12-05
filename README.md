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

- **Idioma:** em Settings → Flowpad, escolha Automático, Português ou English.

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

---

# Flowpad — LearnHarness plugin (English)

An infinite board, one per session, for building flowcharts and maps of your reasoning while you study.

- Open it with **Flowpad** in a session's top bar (teaching or practice) or **Ctrl+Shift+B**.
- **Create a card:** double-click the background, or click a type in the legend.
- **Edit:** double-click a card; Ctrl+Enter or Esc to finish.
- **Connect cards:** hover a card and drag from a dot to another card. Click an arrow to change its type; double-click its label to rename it.
- **Delete:** select and press Delete or Backspace. Shift + drag selects several.
- **Language:** Settings → Flowpad → Automatic, Português or English.

Boards are saved automatically to `<LearnHarness data>/plugins/flowpad/data/boards/<session-id>.json`.
To install, copy the `flowpad` folder (with `dist/`) into the plugins folder and enable **Flowpad** in Settings → Community plugins.

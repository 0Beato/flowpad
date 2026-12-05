# Flowpad

Plugin pro LearnHarness. É um quadro infinito (um por sessão) pra ir montando fluxograma e mapa mental enquanto estuda.

<img width="1440" height="900" alt="image" src="https://github.com/user-attachments/assets/4cff5f5d-6988-4b78-9902-6b739c856aa5" />

## Como usa

Dentro de uma sessão (teaching ou practice) tem o botão Flowpad lá em cima, ou Ctrl+Shift+B.

- Duplo clique no fundo cria um cartão. Também dá pra clicar num tipo na legenda (Conceito, Exemplo, Dúvida, Exercício, Decisão, Resultado).
- Duplo clique no cartão pra editar, Ctrl+Enter ou Esc pra sair.
- Clicando no nome do tipo, no topo do cartão, você troca o tipo.
- O "+ status" no rodapé vai alternando entre Em andamento, Concluído e nada.
- Pra ligar dois cartões, passa o mouse em um e arrasta de uma das bolinhas até o outro. A seta sai do tipo que estiver marcado na segunda linha da legenda.
- Clica na seta pra mudar o tipo dela, duplo clique no texto pra renomear.
- Delete ou Backspace apaga. Shift + arrastar seleciona vários.
- Se você escreveu algo no "Thinking while reading" antes de abrir, o botão "Virar cartão" transforma isso num cartão.

Dá pra trocar o idioma em Settings → Flowpad (Automático, Português ou English).

Salva sozinho, em `<pasta do LearnHarness>/plugins/flowpad/data/boards/<id da sessão>.json`.

## Instalar

Baixa o zip da última release e coloca a pasta `flowpad` na pasta de plugins do LearnHarness (Settings → Community plugins, no ícone de pasta do lado de "Installed plugins"). Depois atualiza a lista e ativa o Flowpad.

## Rodar o código

```sh
npm ci
npm run build
npm run typecheck
```

O build gera a pasta `dist/`. Os tipos do `.sdk/` saem do `npm run sdk`, rodando dentro de um checkout do LearnHarness 0.8.0.

## English

Flowpad is a LearnHarness plugin: an infinite board (one per session) to sketch flowcharts and mind maps while you study. Open it from the Flowpad button in a session or with Ctrl+Shift+B. Double-click to add or edit cards, drag from a card's dots to connect them. You can switch the language to English in Settings → Flowpad.

To install, grab the zip from the latest release and drop the `flowpad` folder into LearnHarness's plugins folder, then enable it in Settings → Community plugins.

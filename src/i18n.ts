/** UI strings for each supported language. */
import type { CardKind, CardStatus, EdgeKind } from "./model.ts";

export type Lang = "pt" | "en";
/** What the learner picked in Settings; "auto" follows the system language. */
export type LangSetting = "auto" | Lang;
export const LANG_SETTINGS: LangSetting[] = ["auto", "pt", "en"];

export const resolveLang = (setting: LangSetting): Lang => {
  if (setting !== "auto") return setting;
  const system = typeof navigator !== "undefined" ? navigator.language : "";
  return system.toLowerCase().startsWith("pt") ? "pt" : "en";
};

export interface Strings {
  cards: Record<CardKind, string>;
  edges: Record<EdgeKind, string>;
  status: Record<CardStatus, string>;
  changeKind: string;
  writeHere: string;
  doubleClickToEdit: string;
  doubleClickToWrite: string;
  changeStatus: string;
  doubleClickToRename: string;
  addCard(kind: string): string;
  newEdges(kind: string): string;
  saving: string;
  saved: string;
  saveError: string;
  noteToCard(preview: string): string;
  noteHint: string;
  noteDone: string;
  noteButton: string;
  close: string;
  closeTitle: string;
  emptyTitle: string;
  emptyCreate: string;
  emptyConnect: string;
  help: string;
  opening: string;
  openError(message: string): string;
  settingsLanguage: string;
  settingsLanguageHint: string;
  settingsOptions: Record<LangSetting, string>;
}

const pt: Strings = {
  cards: { conceito: "Conceito", exemplo: "Exemplo", duvida: "Dúvida", exercicio: "Exercício", decisao: "Decisão", resultado: "Resultado" },
  edges: { segue: "Leva a", sim: "Se sim", nao: "Se não", exemplo: "Exemplo de", relacao: "Relacionado" },
  status: { none: "+ status", andamento: "Em andamento", concluido: "Concluído" },
  changeKind: "Trocar tipo do cartão",
  writeHere: "Escreva aqui…",
  doubleClickToEdit: "Clique duas vezes para editar",
  doubleClickToWrite: "Clique duas vezes para escrever",
  changeStatus: "Mudar status",
  doubleClickToRename: "Clique duas vezes para renomear",
  addCard: kind => `Adicionar cartão “${kind}”`,
  newEdges: kind => `Novas setas: “${kind}”`,
  saving: "Salvando…",
  saved: "Salvo",
  saveError: "Erro ao salvar",
  noteToCard: preview => `Criar cartão com: “${preview}”`,
  noteHint: "Escreva na caixa “Thinking while reading” e abra o Flowpad de novo",
  noteDone: "Nota virou cartão ✓",
  noteButton: "Virar cartão",
  close: "Fechar Flowpad",
  closeTitle: "Fechar Flowpad (Esc)",
  emptyTitle: "Quadro vazio",
  emptyCreate: "Clique duas vezes no fundo para criar um cartão, ou escolha um tipo na legenda.",
  emptyConnect: "Arraste das bolinhas de um cartão até outro para ligar com uma seta.",
  help: "Duplo clique: criar / editar · Delete: apagar · Shift + arrastar: selecionar vários · Clique na seta para mudar o tipo",
  opening: "Abrindo Flowpad…",
  openError: message => `Não foi possível abrir o Flowpad: ${message}`,
  settingsLanguage: "Idioma",
  settingsLanguageHint: "Idioma dos textos do Flowpad.",
  settingsOptions: { auto: "Automático (idioma do sistema)", pt: "Português", en: "English" },
};

const en: Strings = {
  cards: { conceito: "Concept", exemplo: "Example", duvida: "Question", exercicio: "Exercise", decisao: "Decision", resultado: "Result" },
  edges: { segue: "Leads to", sim: "If yes", nao: "If no", exemplo: "Example of", relacao: "Related" },
  status: { none: "+ status", andamento: "In progress", concluido: "Done" },
  changeKind: "Change card type",
  writeHere: "Write here…",
  doubleClickToEdit: "Double-click to edit",
  doubleClickToWrite: "Double-click to write",
  changeStatus: "Change status",
  doubleClickToRename: "Double-click to rename",
  addCard: kind => `Add a “${kind}” card`,
  newEdges: kind => `New arrows: “${kind}”`,
  saving: "Saving…",
  saved: "Saved",
  saveError: "Could not save",
  noteToCard: preview => `Create a card with: “${preview}”`,
  noteHint: "Write in the “Thinking while reading” box and open Flowpad again",
  noteDone: "Note turned into a card ✓",
  noteButton: "Make a card",
  close: "Close Flowpad",
  closeTitle: "Close Flowpad (Esc)",
  emptyTitle: "Empty board",
  emptyCreate: "Double-click the background to create a card, or pick a type in the legend.",
  emptyConnect: "Drag from a card's dots to another card to connect them with an arrow.",
  help: "Double-click: create / edit · Delete: remove · Shift + drag: select several · Click an arrow to change its type",
  opening: "Opening Flowpad…",
  openError: message => `Could not open Flowpad: ${message}`,
  settingsLanguage: "Language",
  settingsLanguageHint: "Language of Flowpad's text.",
  settingsOptions: { auto: "Automatic (system language)", pt: "Português", en: "English" },
};

export const STRINGS: Record<Lang, Strings> = { pt, en };

/** Arrow labels are saved in the board. A label that is still a default one, in
 * any language, follows the current language instead of the saved text. */
export const isDefaultEdgeLabel = (kind: EdgeKind, label: string): boolean =>
  Object.values(STRINGS).some(s => s.edges[kind] === label);

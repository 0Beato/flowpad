/** Board model shared by the frontend and backend. Plain JSON, versioned. */

export const BOARD_VERSION = 1;

export type CardKind = "conceito" | "exemplo" | "duvida" | "exercicio" | "decisao" | "resultado";
export type EdgeKind = "segue" | "sim" | "nao" | "exemplo" | "relacao";
export type CardStatus = "none" | "andamento" | "concluido";

export interface CardData {
  kind: CardKind;
  text: string;
  status: CardStatus;
  num: number;
}
export interface SavedNode {
  id: string;
  position: { x: number; y: number };
  data: CardData;
}
export interface SavedEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  data: { kind: EdgeKind; label: string };
}
export interface Board {
  version: number;
  nodes: SavedNode[];
  edges: SavedEdge[];
  viewport?: { x: number; y: number; zoom: number };
  nextNum: number;
}

export const CARD_KINDS: CardKind[] = ["conceito", "exemplo", "duvida", "exercicio", "decisao", "resultado"];
export const EDGE_KINDS: EdgeKind[] = ["segue", "sim", "nao", "exemplo", "relacao"];
export const STATUSES: CardStatus[] = ["none", "andamento", "concluido"];

export const emptyBoard = (): Board => ({ version: BOARD_VERSION, nodes: [], edges: [], nextNum: 1 });

const MAX_NODES = 3000;
const MAX_EDGES = 6000;
const MAX_TEXT = 20000;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const str = (v: unknown, max = 200): v is string => typeof v === "string" && v.length <= max;

/** Validate untrusted JSON into a Board; throws on anything malformed. */
export function parseBoard(value: unknown): Board {
  if (!isObj(value)) throw new Error("Quadro inválido.");
  if (value.version !== BOARD_VERSION) throw new Error(`Versão de quadro desconhecida: ${String(value.version)}`);
  if (!Array.isArray(value.nodes) || !Array.isArray(value.edges)) throw new Error("Quadro sem nodes/edges.");
  if (value.nodes.length > MAX_NODES || value.edges.length > MAX_EDGES) throw new Error("Quadro grande demais.");
  const ids = new Set<string>();
  const nodes: SavedNode[] = value.nodes.map(n => {
    if (!isObj(n) || !str(n.id) || !isObj(n.position) || !num(n.position.x) || !num(n.position.y) || !isObj(n.data))
      throw new Error("Cartão inválido.");
    const d = n.data;
    if (!CARD_KINDS.includes(d.kind as CardKind) || !str(d.text, MAX_TEXT) || !STATUSES.includes(d.status as CardStatus) || !num(d.num))
      throw new Error("Dados de cartão inválidos.");
    ids.add(n.id);
    return { id: n.id, position: { x: n.position.x, y: n.position.y },
      data: { kind: d.kind as CardKind, text: d.text as string, status: d.status as CardStatus, num: d.num as number } };
  });
  const edges: SavedEdge[] = value.edges.map(e => {
    if (!isObj(e) || !str(e.id) || !str(e.source) || !str(e.target) || !isObj(e.data)) throw new Error("Seta inválida.");
    if (!ids.has(e.source as string) || !ids.has(e.target as string)) throw new Error("Seta aponta para cartão inexistente.");
    const d = e.data;
    if (!EDGE_KINDS.includes(d.kind as EdgeKind) || !str(d.label)) throw new Error("Dados de seta inválidos.");
    const handle = (h: unknown) => (h === undefined || h === null ? null : str(h, 20) ? h : null);
    return { id: e.id as string, source: e.source as string, target: e.target as string,
      sourceHandle: handle(e.sourceHandle), targetHandle: handle(e.targetHandle),
      data: { kind: d.kind as EdgeKind, label: d.label as string } };
  });
  let viewport: Board["viewport"];
  if (isObj(value.viewport) && num(value.viewport.x) && num(value.viewport.y) && num(value.viewport.zoom))
    viewport = { x: value.viewport.x, y: value.viewport.y, zoom: value.viewport.zoom };
  const maxNum = nodes.reduce((m, n) => Math.max(m, n.data.num), 0);
  const nextNum = num(value.nextNum) ? Math.max(value.nextNum, maxNum + 1) : maxNum + 1;
  return { version: BOARD_VERSION, nodes, edges, viewport, nextNum };
}

/** Session ids are used as file names: keep them strictly safe. */
export function parseSessionId(value: unknown): string {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(value)) throw new Error("sessionId inválido.");
  return value;
}

export interface Settings {
  language: "auto" | "pt" | "en";
}
export const defaultSettings = (): Settings => ({ language: "auto" });

/** Validate untrusted JSON into Settings; throws on anything malformed. */
export function parseSettings(value: unknown): Settings {
  if (!isObj(value) || !["auto", "pt", "en"].includes(value.language as string)) throw new Error("Invalid settings.");
  return { language: value.language as Settings["language"] };
}

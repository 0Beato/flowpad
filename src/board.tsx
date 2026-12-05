import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  Background, BackgroundVariant, BaseEdge, ConnectionMode, Controls, EdgeLabelRenderer, Handle, MarkerType, MiniMap, Panel,
  Position, ReactFlow, ReactFlowProvider, addEdge, getBezierPath, useEdgesState, useNodesState, useReactFlow,
  type Connection, type Edge, type EdgeProps, type Node, type NodeProps, type Viewport,
} from "@xyflow/react";
import { BOARD_VERSION, CARD_KINDS, EDGE_KINDS, STATUSES, type Board, type CardData, type CardKind, type EdgeKind } from "./model.ts";
import { CARDS, EDGES, ICON_CLOSE, ICON_NOTE, STATUS_LABEL } from "./meta.tsx";

type CardNode = Node<CardData & Record<string, unknown>, "card">;
type EdgeData = { kind: EdgeKind; label: string } & Record<string, unknown>;
type LabeledEdge = Edge<EdgeData, "rotulo">;

const CARD_W = 250;
const CARD_H = 130;
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

interface Api {
  updateCard(id: string, patch: Partial<CardData>): void;
  updateEdge(id: string, patch: Partial<EdgeData>): void;
  /** True once for a card that was just created, so it opens in edit mode. */
  takeAutoEdit(id: string): boolean;
}
const ApiContext = createContext<Api | null>(null);
const useApi = () => {
  const api = useContext(ApiContext);
  if (!api) throw new Error("Flowpad: API ausente.");
  return api;
};

function decorate(edge: LabeledEdge): LabeledEdge {
  const meta = EDGES[edge.data!.kind];
  return { ...edge, type: "rotulo", markerEnd: { type: MarkerType.ArrowClosed, color: meta.color, width: 18, height: 18 } };
}

// ───────────────────────── Card ─────────────────────────

const CardView = memo(function CardView({ id, data, selected }: NodeProps<CardNode>) {
  const api = useApi();
  const [editing, setEditing] = useState(() => api.takeAutoEdit(id));
  const [menu, setMenu] = useState(false);
  const meta = CARDS[data.kind];
  const nextStatus = STATUSES[(STATUSES.indexOf(data.status) + 1) % STATUSES.length]!;
  const textRef = useRef<HTMLTextAreaElement | null>(null);
  useEffect(() => { if (!selected) setMenu(false); }, [selected]);
  // React Flow keeps a new node hidden until it is measured, so autoFocus can miss.
  // Retry for a few frames until the textarea is visible and focused.
  useEffect(() => {
    if (!editing) return;
    let frames = 0, raf = 0;
    const tryFocus = () => {
      const el = textRef.current;
      if (el && document.activeElement !== el) el.focus({ preventScroll: true });
      if ((!el || document.activeElement !== el) && frames++ < 30) raf = requestAnimationFrame(tryFocus);
    };
    tryFocus();
    return () => cancelAnimationFrame(raf);
  }, [editing]);
  return (
    <div className={`qd-card${selected ? " is-selected" : ""}${editing ? " is-editing" : ""}`}
      style={{ "--qd-c": meta.color } as CSSProperties}
      onDoubleClick={e => { e.stopPropagation(); setEditing(true); }}>
      {(["top", "right", "bottom", "left"] as const).map(side => (
        <Handle key={side} id={side} type="source" position={side as Position} className="qd-handle" />
      ))}
      <div className="qd-card-head">
        <button type="button" className="qd-kind nodrag" title="Trocar tipo do cartão" onClick={() => setMenu(m => !m)}>
          <span className="qd-kind-icon">{meta.icon}</span>
          <span>{meta.label}</span>
          <span className="qd-caret">▾</span>
        </button>
        {menu && (
          <div className="qd-menu nodrag nowheel" role="menu">
            {CARD_KINDS.map(kind => (
              <button key={kind} type="button" role="menuitem" style={{ "--qd-c": CARDS[kind].color } as CSSProperties}
                className={kind === data.kind ? "is-active" : ""}
                onClick={() => { api.updateCard(id, { kind }); setMenu(false); }}>
                <span className="qd-kind-icon">{CARDS[kind].icon}</span>{CARDS[kind].label}
              </button>
            ))}
          </div>
        )}
      </div>
      {editing ? (
        <textarea className="qd-text-edit nodrag nowheel nopan" value={data.text} placeholder="Escreva aqui…"
          ref={el => { if (el) { el.style.height = "auto"; el.style.height = `${el.scrollHeight}px`; } textRef.current = el; }}
          onFocus={e => { const v = e.currentTarget.value; e.currentTarget.setSelectionRange(v.length, v.length); }}
          onChange={e => api.updateCard(id, { text: e.target.value })}
          onBlur={() => setEditing(false)}
          onKeyDown={e => {
            if (e.key === "Escape" || (e.key === "Enter" && (e.ctrlKey || e.metaKey))) {
              e.preventDefault(); e.stopPropagation(); e.currentTarget.blur();
            }
          }} />
      ) : (
        <div className="qd-text" title="Clique duas vezes para editar">
          {data.text || <span className="qd-placeholder">Clique duas vezes para escrever</span>}
        </div>
      )}
      <div className="qd-card-foot">
        <button type="button" className={`qd-status nodrag s-${data.status}`} title="Mudar status"
          onClick={() => api.updateCard(id, { status: nextStatus })}>
          {data.status !== "none" && <span className="qd-dot" />}{STATUS_LABEL[data.status]}
        </button>
        <span className="qd-num">#{data.num}</span>
      </div>
    </div>
  );
});

// ───────────────────────── Edge ─────────────────────────

const EdgeView = memo(function EdgeView(props: EdgeProps<LabeledEdge>) {
  const { id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, selected, markerEnd } = props;
  const api = useApi();
  const [editing, setEditing] = useState(false);
  const kind = data?.kind ?? "segue";
  const meta = EDGES[kind];
  const label = data?.label ?? meta.label;
  const [path, lx, ly] = getBezierPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition });
  return (
    <>
      <BaseEdge id={id} path={path} markerEnd={markerEnd} interactionWidth={18}
        className={meta.animated ? "qd-edge-animated" : undefined}
        style={{ stroke: meta.color, strokeWidth: selected ? 2.6 : 1.7, strokeDasharray: meta.dashed ? "6 5" : undefined }} />
      <EdgeLabelRenderer>
        <div className={`qd-edge-label nodrag nopan${selected ? " is-selected" : ""}`}
          style={{ transform: `translate(-50%, -50%) translate(${lx}px, ${ly}px)`, "--qd-c": meta.color } as CSSProperties}
          onDoubleClick={e => { e.stopPropagation(); setEditing(true); }} title="Clique duas vezes para renomear">
          {editing ? (
            <input className="qd-edge-input" autoFocus defaultValue={label} maxLength={60}
              onBlur={e => { api.updateEdge(id, { label: e.currentTarget.value.trim() }); setEditing(false); }}
              onKeyDown={e => {
                if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); e.currentTarget.blur(); }
              }} />
          ) : label ? <span>{label}</span> : <span className="qd-placeholder">…</span>}
          {selected && !editing && (
            <div className="qd-edge-kinds">
              {EDGE_KINDS.map(k => (
                <button key={k} type="button" title={EDGES[k].label} className={k === kind ? "is-active" : ""}
                  style={{ "--qd-c": EDGES[k].color } as CSSProperties}
                  onClick={e => {
                    e.stopPropagation();
                    // Keep a custom label; swap the default one.
                    const nextLabel = label === meta.label ? EDGES[k].label : label;
                    api.updateEdge(id, { kind: k, label: nextLabel });
                  }}>
                  <EdgeSample kind={k} />
                </button>
              ))}
            </div>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
});

function EdgeSample({ kind }: { kind: EdgeKind }) {
  const meta = EDGES[kind];
  return (
    <svg width="22" height="8" viewBox="0 0 22 8" aria-hidden="true">
      <line x1="1" y1="4" x2="21" y2="4" stroke={meta.color} strokeWidth="2.2" strokeDasharray={meta.dashed ? "4 3" : undefined} />
    </svg>
  );
}

const nodeTypes = { card: CardView };
const edgeTypes = { rotulo: EdgeView };

// ───────────────────────── Board ─────────────────────────

export interface BoardProps {
  initial: Board;
  /** Text from "Thinking while reading" (or the composer) when the board was opened. */
  note: { text: string; source: "leitura" | "mensagem" } | null;
  colorMode: "light" | "dark";
  save(board: Board): Promise<void>;
  onClose(): void;
}

type SaveState = { kind: "idle" | "saving" | "saved" } | { kind: "error"; message: string };

function BoardInner({ initial, note, colorMode, save, onClose }: BoardProps) {
  const rf = useReactFlow<CardNode, LabeledEdge>();
  const wrapper = useRef<HTMLDivElement>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<CardNode>(
    initial.nodes.map(n => ({ id: n.id, type: "card", position: n.position, data: { ...n.data } })));
  const [edges, setEdges, onEdgesChange] = useEdgesState<LabeledEdge>(
    initial.edges.map(e => decorate({ id: e.id, source: e.source, target: e.target, sourceHandle: e.sourceHandle ?? null,
      targetHandle: e.targetHandle ?? null, data: { ...e.data } })));
  const [edgeKind, setEdgeKind] = useState<EdgeKind>("segue");
  const [cardKind, setCardKind] = useState<CardKind>("conceito");
  const [noteUsed, setNoteUsed] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>({ kind: "idle" });
  const nextNum = useRef(initial.nextNum);
  const viewport = useRef<Viewport | undefined>(initial.viewport);
  const autoEdit = useRef(new Set<string>());
  const [viewportTick, setViewportTick] = useState(0);

  const api = useMemo<Api>(() => ({
    updateCard: (id, patch) => setNodes(ns => ns.map(n => (n.id === id ? { ...n, data: { ...n.data, ...patch } } : n))),
    updateEdge: (id, patch) => setEdges(es => es.map(e => (e.id === id ? decorate({ ...e, data: { ...e.data!, ...patch } }) : e))),
    takeAutoEdit: id => autoEdit.current.delete(id),
  }), [setNodes, setEdges]);

  // ── persistence (debounced, flushed on unmount) ──
  const serialize = useCallback((): Board => ({
    version: BOARD_VERSION,
    nodes: nodes.map(n => ({ id: n.id, position: { x: Math.round(n.position.x), y: Math.round(n.position.y) },
      data: { kind: n.data.kind, text: n.data.text, status: n.data.status, num: n.data.num } })),
    edges: edges.map(e => ({ id: e.id, source: e.source, target: e.target, sourceHandle: e.sourceHandle ?? null,
      targetHandle: e.targetHandle ?? null, data: { kind: e.data!.kind, label: e.data!.label } })),
    viewport: viewport.current,
    nextNum: nextNum.current,
  }), [nodes, edges]);
  const lastSaved = useRef(JSON.stringify(serialize()));
  const pending = useRef<{ timer: ReturnType<typeof setTimeout>; board: Board; json: string } | null>(null);
  const saveRef = useRef(save);
  saveRef.current = save;
  const run = useCallback((board: Board, json: string) => {
    setSaveState({ kind: "saving" });
    saveRef.current(board).then(
      () => { lastSaved.current = json; setSaveState({ kind: "saved" }); },
      (error: unknown) => setSaveState({ kind: "error", message: error instanceof Error ? error.message : String(error) }),
    );
  }, []);
  useEffect(() => {
    const board = serialize();
    const json = JSON.stringify(board);
    if (json === lastSaved.current) return;
    if (pending.current) clearTimeout(pending.current.timer);
    const timer = setTimeout(() => { pending.current = null; run(board, json); }, 500);
    pending.current = { timer, board, json };
  }, [serialize, viewportTick, run]);
  useEffect(() => () => {
    const p = pending.current;
    if (p) { clearTimeout(p.timer); pending.current = null; void saveRef.current(p.board).catch(() => {}); }
  }, []);

  // ── creation helpers ──
  const createCard = useCallback((kind: CardKind, at?: { x: number; y: number }, text = "", edit = true) => {
    let position = at;
    if (!position) {
      const rect = wrapper.current?.getBoundingClientRect();
      const c = rect ? rf.screenToFlowPosition({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }) : { x: 0, y: 0 };
      position = { x: c.x - CARD_W / 2, y: c.y - CARD_H / 2 };
    }
    // Nudge so repeated clicks don't stack cards exactly on top of each other.
    const taken = (p: { x: number; y: number }) => rf.getNodes().some(n => Math.abs(n.position.x - p.x) < 12 && Math.abs(n.position.y - p.y) < 12);
    while (taken(position)) position = { x: position.x + 28, y: position.y + 28 };
    const id = uid();
    if (edit) autoEdit.current.add(id);
    const num = nextNum.current++;
    setNodes(ns => [...ns.map(n => (n.selected ? { ...n, selected: false } : n)),
      { id, type: "card", position, selected: true, data: { kind, text, status: "none", num } }]);
    setCardKind(kind);
    return id;
  }, [rf, setNodes]);

  const onConnect = useCallback((c: Connection) => {
    if (c.source === c.target) return;
    setEdges(es => addEdge(decorate({ ...c, id: uid(), sourceHandle: c.sourceHandle ?? null, targetHandle: c.targetHandle ?? null,
      data: { kind: edgeKind, label: EDGES[edgeKind].label } }), es));
  }, [edgeKind, setEdges]);

  const onPaneDoubleClick = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!target.classList.contains("react-flow__pane")) return;
    const p = rf.screenToFlowPosition({ x: e.clientX, y: e.clientY });
    createCard(cardKind, { x: p.x - CARD_W / 2, y: p.y - 30 });
  }, [rf, createCard, cardKind]);

  const noteText = note?.text.trim() ?? "";
  const statusText = saveState.kind === "saving" ? "Salvando…" : saveState.kind === "saved" ? "Salvo" :
    saveState.kind === "error" ? "Erro ao salvar" : "";

  return (
    <ApiContext.Provider value={api}>
      <div ref={wrapper} className="qd-root" onDoubleClick={onPaneDoubleClick}>
        <ReactFlow<CardNode, LabeledEdge>
          nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect}
          nodeTypes={nodeTypes} edgeTypes={edgeTypes} colorMode={colorMode}
          connectionMode={ConnectionMode.Loose}
          defaultViewport={initial.viewport ?? { x: 0, y: 0, zoom: 1 }}
          fitView={!initial.viewport && initial.nodes.length > 0} fitViewOptions={{ padding: 0.25, maxZoom: 1 }}
          minZoom={0.1} maxZoom={2.5} zoomOnDoubleClick={false}
          deleteKeyCode={["Backspace", "Delete"]} multiSelectionKeyCode={["Meta", "Control"]}
          selectionKeyCode="Shift" panOnScroll={false}
          connectionLineStyle={{ stroke: EDGES[edgeKind].color, strokeWidth: 2 }}
          onMoveEnd={(_, vp) => { viewport.current = vp; setViewportTick(t => t + 1); }}
          proOptions={{ hideAttribution: true }}>
          <Background variant={BackgroundVariant.Dots} gap={22} size={1.4} />

          <Panel position="top-left" className="qd-legend">
            <div className="qd-legend-row">
              {CARD_KINDS.map(kind => (
                <button key={kind} type="button" className={`qd-chip${kind === cardKind ? " is-active" : ""}`}
                  style={{ "--qd-c": CARDS[kind].color } as CSSProperties}
                  title={`Adicionar cartão “${CARDS[kind].label}”`} onClick={() => createCard(kind)}>
                  <span className="qd-kind-icon">{CARDS[kind].icon}</span>{CARDS[kind].label}
                </button>
              ))}
            </div>
            <div className="qd-legend-row">
              {EDGE_KINDS.map(kind => (
                <button key={kind} type="button" className={`qd-chip qd-chip-edge${kind === edgeKind ? " is-active" : ""}`}
                  style={{ "--qd-c": EDGES[kind].color } as CSSProperties}
                  title={`Novas setas: “${EDGES[kind].label}”`} onClick={() => setEdgeKind(kind)}>
                  <EdgeSample kind={kind} />{EDGES[kind].label}
                </button>
              ))}
            </div>
          </Panel>

          <Panel position="top-right" className="qd-actions">
            {statusText && (
              <span className={`qd-save s-${saveState.kind}`} title={saveState.kind === "error" ? saveState.message : undefined}>
                {statusText}
              </span>
            )}
            <button type="button" className="qd-btn"
              disabled={!noteText || noteUsed}
              title={noteText ? `Criar cartão com: “${noteText.slice(0, 140)}${noteText.length > 140 ? "…" : ""}”`
                : "Escreva na caixa “Thinking while reading” e abra o Flowpad de novo"}
              onClick={() => { createCard(cardKind, undefined, noteText, false); setNoteUsed(true); }}>
              {ICON_NOTE}{noteUsed ? "Nota virou cartão ✓" : "Virar cartão"}
            </button>
            <button type="button" className="qd-btn qd-icon-btn" title="Fechar Flowpad (Esc)" aria-label="Fechar Flowpad" onClick={onClose}>
              {ICON_CLOSE}
            </button>
          </Panel>

          {nodes.length === 0 && (
            <Panel position="top-center" className="qd-empty">
              <strong>Quadro vazio</strong>
              <span>Clique duas vezes no fundo para criar um cartão, ou escolha um tipo na legenda.</span>
              <span>Arraste das bolinhas de um cartão até outro para ligar com uma seta.</span>
            </Panel>
          )}

          <Panel position="bottom-center" className="qd-help">
            Duplo clique: criar / editar · Delete: apagar · Shift + arrastar: selecionar vários · Clique na seta para mudar o tipo
          </Panel>

          <Controls showInteractive={false} position="bottom-left" />
          <MiniMap position="bottom-right" pannable zoomable
            nodeColor={n => CARDS[(n.data as unknown as CardData).kind]?.color ?? "#888"} nodeBorderRadius={6}
            maskColor={colorMode === "dark" ? "rgba(0,0,0,0.55)" : "rgba(240,240,240,0.65)"} />
        </ReactFlow>
      </div>
    </ApiContext.Provider>
  );
}

export function BoardApp(props: BoardProps) {
  return <ReactFlowProvider><BoardInner {...props} /></ReactFlowProvider>;
}

export function Loading({ error }: { error?: string }) {
  return <div className="qd-root qd-loading">{error ? `Não foi possível abrir o Flowpad: ${error}` : "Abrindo Flowpad…"}</div>;
}

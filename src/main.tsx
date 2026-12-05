import { createRoot, type Root } from "react-dom/client";
import type { PluginAction, PluginActionContext, PluginFrontendContext, PluginSurfaceProps, PluginWidgetHandle } from "learnharness-plugin-api";
import { parseBoard, type Board } from "./model.ts";
import { BoardApp, Loading, type BoardProps } from "./board.tsx";

type SessionAction = Extract<PluginActionContext, { surface: "session" }>;

const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="7" height="5" rx="1.2"/><rect x="14.5" y="4" width="7" height="5" rx="1.2"/><rect x="8.5" y="15" width="7" height="5" rx="1.2"/><path d="M6 9v3h6v3M18 9v3h-6"/></svg>`;

interface OpenBoard {
  sessionId: string;
  handle?: PluginWidgetHandle<PluginSurfaceProps>;
  closed: boolean;
}

/** What the learner had typed when they opened the board. */
function noteFrom(context: SessionAction): BoardProps["note"] {
  const view = context.view;
  if (!view) return null;
  const input = view.input;
  if ((input.type === "answer" || input.type === "plugin-question-answer") && input.draft.readingThinking.trim())
    return { text: input.draft.readingThinking, source: "leitura" };
  if (view.composer.text.trim()) return { text: view.composer.text, source: "mensagem" };
  return null;
}

const colorMode = (): "light" | "dark" =>
  typeof document !== "undefined" && document.documentElement.classList.contains("light") ? "light" : "dark";

export async function activate(ctx: PluginFrontendContext): Promise<() => void> {
  let disposed = false;
  let open: OpenBoard | undefined;
  const cache = new Map<string, Board>();
  const cleanups: (() => void)[] = [];

  async function load(sessionId: string): Promise<Board> {
    const cached = cache.get(sessionId);
    if (cached) return cached;
    const board = parseBoard(await ctx.call("load-board", { sessionId }));
    cache.set(sessionId, board);
    return board;
  }
  async function save(sessionId: string, board: Board): Promise<void> {
    cache.set(sessionId, board);
    await ctx.call("save-board", { sessionId, board });
  }

  function close(board: OpenBoard): void {
    if (board.closed) return;
    board.closed = true;
    if (open === board) open = undefined;
    board.handle?.dispose();
  }

  function toggle(context: SessionAction): void {
    if (open && open.sessionId === context.sessionId) { close(open); return; }
    if (open) close(open);
    const sessionId = context.sessionId;
    const note = noteFrom(context);
    const board: OpenBoard = { sessionId, closed: false };
    open = board;
    try {
      board.handle = ctx.ui.openSurface(context.surfaceTarget, {
        title: "Flowpad", background: "opaque",
        content(container, signal) {
          if (board.closed || signal.aborted) return;
          container.classList.add("qd-host");
          let root: Root | undefined = createRoot(container);
          let mode = colorMode();
          let loaded: Board | undefined;
          const render = (error?: string) => {
            if (!root) return;
            if (!loaded) { root.render(<Loading error={error} />); return; }
            root.render(<BoardApp initial={loaded} note={note} colorMode={mode}
              save={b => save(sessionId, b)} onClose={() => close(board)} />);
          };
          render();
          load(sessionId).then(b => { loaded = b; render(); }, (e: unknown) => render(e instanceof Error ? e.message : String(e)));
          // Follow the app's light/dark switch live.
          const observer = new MutationObserver(() => {
            const next = colorMode();
            if (next !== mode) { mode = next; render(); }
          });
          observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
          return () => {
            observer.disconnect();
            // Unmounting flushes any pending save inside the board.
            root?.unmount();
            root = undefined;
          };
        },
        onClose: () => close(board),
      }, { signal: ctx.signal });
      if (board.closed) board.handle.dispose();
    } catch (error) { close(board); throw error; }
  }

  const action: PluginAction = {
    id: "flowpad",
    name: "Flowpad",
    icon: ICON,
    shortcut: { scope: { sessions: ["teaching", "practice"] }, defaultBinding: "mod+shift+b" },
    run(context) { if (context.surface === "session") toggle(context); },
  };

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (open) close(open);
    for (const cleanup of cleanups.splice(0)) cleanup();
    cache.clear();
  };
  ctx.cleanup(dispose);
  try {
    cleanups.push(ctx.registerAction(action));
    cleanups.push(ctx.placeAction({ id: "session-flowpad", actionId: "flowpad", location: "top-bar", sessions: ["teaching", "practice"] }));
  } catch (error) { dispose(); throw error; }
  return dispose;
}

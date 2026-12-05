import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { PluginBackendContext } from "learnharness-plugin-api";
import { emptyBoard, parseBoard, parseSessionId } from "./model.ts";

/** Stores one board per session as data/boards/<sessionId>.json (atomic writes). */
export function activate(ctx: PluginBackendContext): () => void {
  const dir = path.join(ctx.dataDirectory, "boards");
  let disposed = false;
  const assertActive = () => {
    if (disposed || ctx.signal.aborted) throw new Error("O plugin Flowpad está desativado.");
  };
  const fileFor = (sessionId: string) => path.join(dir, `${sessionId}.json`);

  const load = ctx.handle("load-board", input => {
    assertActive();
    const sessionId = parseSessionId((input as { sessionId?: unknown } | null)?.sessionId);
    let raw: string;
    try { raw = fs.readFileSync(fileFor(sessionId), "utf8"); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return emptyBoard();
      throw error;
    }
    return parseBoard(JSON.parse(raw));
  });

  const save = ctx.handle("save-board", input => {
    assertActive();
    if (!input || typeof input !== "object") throw new Error("Esperado { sessionId, board }.");
    const { sessionId: rawId, board: rawBoard } = input as { sessionId?: unknown; board?: unknown };
    const sessionId = parseSessionId(rawId);
    const board = parseBoard(rawBoard);
    const json = JSON.stringify(board);
    if (json.length > 8 * 1024 * 1024) throw new Error("Quadro grande demais para salvar.");
    fs.mkdirSync(dir, { recursive: true });
    const temporary = path.join(dir, `.${sessionId}-${randomUUID()}.tmp`);
    try {
      fs.writeFileSync(temporary, json + "\n", { flag: "wx", mode: 0o600 });
      fs.renameSync(temporary, fileFor(sessionId));
    } finally { fs.rmSync(temporary, { force: true }); }
    return { ok: true, nodes: board.nodes.length, edges: board.edges.length };
  });

  return () => {
    if (disposed) return;
    disposed = true;
    load(); save();
  };
}

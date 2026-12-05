import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { PluginBackendContext } from "learnharness-plugin-api";
import { defaultSettings, emptyBoard, parseBoard, parseSessionId, parseSettings } from "./model.ts";

/** Stores one board per session as data/boards/<sessionId>.json, and the plugin
 * settings as data/settings.json (atomic writes). */
export function activate(ctx: PluginBackendContext): () => void {
  const dir = path.join(ctx.dataDirectory, "boards");
  let disposed = false;
  const assertActive = () => {
    if (disposed || ctx.signal.aborted) throw new Error("O plugin Flowpad está desativado.");
  };
  const fileFor = (sessionId: string) => path.join(dir, `${sessionId}.json`);
  const settingsFile = path.join(ctx.dataDirectory, "settings.json");

  const writeAtomic = (file: string, json: string) => {
    const folder = path.dirname(file);
    fs.mkdirSync(folder, { recursive: true });
    const temporary = path.join(folder, `.${path.basename(file, ".json")}-${randomUUID()}.tmp`);
    try {
      fs.writeFileSync(temporary, json + "\n", { flag: "wx", mode: 0o600 });
      fs.renameSync(temporary, file);
    } finally { fs.rmSync(temporary, { force: true }); }
  };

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
    writeAtomic(fileFor(sessionId), json);
    return { ok: true, nodes: board.nodes.length, edges: board.edges.length };
  });

  const loadSettings = ctx.handle("load-settings", () => {
    assertActive();
    let raw: string;
    try { raw = fs.readFileSync(settingsFile, "utf8"); }
    catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return defaultSettings();
      throw error;
    }
    try { return parseSettings(JSON.parse(raw)); }
    catch { return defaultSettings(); }
  });

  const saveSettings = ctx.handle("save-settings", input => {
    assertActive();
    const settings = parseSettings(input);
    writeAtomic(settingsFile, JSON.stringify(settings));
    return settings;
  });

  return () => {
    if (disposed) return;
    disposed = true;
    load(); save(); loadSettings(); saveSettings();
  };
}

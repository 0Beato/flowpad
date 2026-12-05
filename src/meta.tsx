import type { ReactNode } from "react";
import type { CardKind, CardStatus, EdgeKind } from "./model.ts";

const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

export const CARDS: Record<CardKind, { label: string; color: string; icon: ReactNode }> = {
  conceito: { label: "Conceito", color: "#3b82f6",
    icon: svg(<><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3Z" /></>) },
  exemplo: { label: "Exemplo", color: "#22c55e",
    icon: svg(<><path d="m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14" /></>) },
  duvida: { label: "Dúvida", color: "#a855f7",
    icon: svg(<><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01" /></>) },
  exercicio: { label: "Exercício", color: "#f97316",
    icon: svg(<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></>) },
  decisao: { label: "Decisão", color: "#eab308",
    icon: svg(<><path d="M12 2.5 21.5 12 12 21.5 2.5 12Z" /><path d="M12 8v4M12 16h.01" /></>) },
  resultado: { label: "Resultado", color: "#14b8a6",
    icon: svg(<><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>) },
};

export const EDGES: Record<EdgeKind, { label: string; color: string; dashed: boolean; animated: boolean }> = {
  segue: { label: "Leva a", color: "#14b8a6", dashed: false, animated: false },
  sim: { label: "Se sim", color: "#22c55e", dashed: false, animated: false },
  nao: { label: "Se não", color: "#ef4444", dashed: false, animated: false },
  exemplo: { label: "Exemplo de", color: "#f59e0b", dashed: true, animated: false },
  relacao: { label: "Relacionado", color: "#8b5cf6", dashed: true, animated: true },
};

export const STATUS_LABEL: Record<CardStatus, string> = {
  none: "+ status",
  andamento: "Em andamento",
  concluido: "Concluído",
};

export const ICON_NOTE = svg(<><path d="M4 4h16v12H8l-4 4Z" /><path d="M8 9h8M8 12h5" /></>);
export const ICON_CLOSE = svg(<path d="M6 6l12 12M18 6 6 18" />);

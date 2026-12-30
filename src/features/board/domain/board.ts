/**
 * "İlham panom" (REQ-026, BR-PNO-001): what a visitor set aside, kept only on their own device
 * (localStorage, named in the cookie policy) and never sent to the server.
 */
export const BOARD_KEY = "ilham-panom";
export const BOARD_LIMIT = 40;

export type BoardKind = "works" | "designs" | "colors";
export type Board = Record<BoardKind, readonly string[]>;

export const emptyBoard: Board = { works: [], designs: [], colors: [] };

const valid: Record<BoardKind, RegExp> = {
  works: /^[a-z0-9-]{1,80}$/,
  colors: /^[a-z0-9-]{1,80}$/,
  designs: /^1[a-z0-9-]{20,120}$/,
};

/** Reads whatever is stored; anything unexpected (old format, edited by hand) is dropped. */
export function parseBoard(stored: string | null): Board {
  if (!stored) return emptyBoard;
  try {
    const data: unknown = JSON.parse(stored);
    if (typeof data !== "object" || data === null) return emptyBoard;
    const list = (kind: BoardKind) => {
      const value: unknown = (data as Record<string, unknown>)[kind];
      if (!Array.isArray(value)) return [];
      const items = value.filter(
        (item): item is string => typeof item === "string" && valid[kind].test(item),
      );
      return [...new Set(items)].slice(0, BOARD_LIMIT);
    };
    return { works: list("works"), designs: list("designs"), colors: list("colors") };
  } catch {
    return emptyBoard;
  }
}

export const boardSize = (board: Board): number =>
  board.works.length + board.designs.length + board.colors.length;

/** Adds to the front or takes away; `null` when the board is full (BR-PNO-001). */
export function toggleOnBoard(board: Board, kind: BoardKind, id: string): Board | null {
  const items = board[kind];
  if (items.includes(id)) return { ...board, [kind]: items.filter((item) => item !== id) };
  if (boardSize(board) >= BOARD_LIMIT) return null;
  return { ...board, [kind]: [id, ...items] };
}

/** WhatsApp text: numbers and links, so the studio opens exactly what the visitor picked. */
export function boardMessage(
  greeting: string,
  lines: {
    works: readonly { label: string; url: string }[];
    designs: readonly string[];
    colors: readonly string[];
  },
): string {
  return [
    `${greeting} İlham panomdakiler:`,
    ...lines.works.map(({ label, url }) => `• ${label} ${url}`),
    ...lines.designs.map((url, index) => `• Tasarımım ${String(index + 1)}: ${url}`),
    ...(lines.colors.length > 0 ? [`• Renkler: ${lines.colors.join(", ")}`] : []),
  ].join("\n");
}

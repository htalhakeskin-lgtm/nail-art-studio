"use client";

import { useSyncExternalStore } from "react";

import {
  type Board,
  BOARD_KEY,
  type BoardKind,
  emptyBoard,
  parseBoard,
  toggleOnBoard,
} from "./domain/board";

const CHANGED = "panom-degisti";

let cache: { raw: string | null; board: Board } = { raw: null, board: emptyBoard };

function read(): Board {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(BOARD_KEY);
  } catch {
    // Storage can be blocked; the board then simply stays empty.
  }
  if (raw !== cache.raw) cache = { raw, board: parseBoard(raw) };
  return cache.board;
}

function write(board: Board): boolean {
  try {
    localStorage.setItem(BOARD_KEY, JSON.stringify(board));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(CHANGED));
  return true;
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange); // another tab
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The board of this device; empty on the server and during hydration. */
export const useBoard = (): Board => useSyncExternalStore(subscribe, read, () => emptyBoard);

/** False when the board is full or the browser refuses to store. */
export function toggleBoardItem(kind: BoardKind, id: string): boolean {
  const next = toggleOnBoard(read(), kind, id);
  return next ? write(next) : false;
}

export function clearBoard(): void {
  write(emptyBoard);
}

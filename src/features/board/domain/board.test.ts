import { describe, expect, it } from "vitest";

import {
  BOARD_LIMIT,
  boardMessage,
  boardSize,
  emptyBoard,
  parseBoard,
  toggleOnBoard,
} from "./board";

describe("inspiration board (REQ-026)", () => {
  it.each([null, "", "null", "[]", "{bozuk", '{"works":"a"}', '{"works":[1,{"a":1},"<b>"]}'])(
    "treats %s as an empty board",
    (stored) => {
      expect(parseBoard(stored)).toEqual(emptyBoard);
    },
  );

  it("keeps known entries once and in order", () => {
    const stored = JSON.stringify({ works: ["b", "a", "b"], colors: ["kobalt"] });
    expect(parseBoard(stored)).toEqual({ works: ["b", "a"], designs: [], colors: ["kobalt"] });
  });

  it("adds to the front and takes away with the same call", () => {
    const one = toggleOnBoard(emptyBoard, "works", "a");
    const two = one && toggleOnBoard(one, "works", "b");
    expect(two?.works).toEqual(["b", "a"]);
    expect(two && toggleOnBoard(two, "works", "a")?.works).toEqual(["b"]);
  });

  it("BR-PNO-001: a full board takes nothing new but still lets go", () => {
    const full = {
      ...emptyBoard,
      works: Array.from({ length: BOARD_LIMIT }, (_, index) => `is-${String(index)}`),
    };
    expect(boardSize(full)).toBe(BOARD_LIMIT);
    expect(toggleOnBoard(full, "colors", "kobalt")).toBeNull();
    expect(toggleOnBoard(full, "works", "is-3")?.works).toHaveLength(BOARD_LIMIT - 1);
  });

  it("writes work numbers, links and colour names, never a price", () => {
    const text = boardMessage("Merhaba.", {
      works: [{ label: "No. 022 Girdap", url: "https://x.test/galeri/girdap" }],
      designs: ["https://x.test/tasarla?t=1"],
      colors: ["Kobalt", "Beton"],
    });
    expect(text).toBe(
      "Merhaba. İlham panomdakiler:\n• No. 022 Girdap https://x.test/galeri/girdap\n• Tasarımım 1: https://x.test/tasarla?t=1\n• Renkler: Kobalt, Beton",
    );
    expect(text).not.toContain("₺");
  });
});

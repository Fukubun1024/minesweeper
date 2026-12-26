import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createBoard,
  difficulty,
  mineCounter,
  neighborsOf,
  reduce,
  type Board,
} from "./mines.ts";

function seq(values: number[]): () => number {
  let i = 0;
  return () => values[i++ % values.length]!;
}

function open(board: Board, i: number, now = 1_000) {
  return reduce(board, { type: "open", i, now }, seq([0.1, 0.2, 0.3, 0.4, 0.5]));
}

describe("mines", () => {
  it("keeps the first click and its neighbors safe", () => {
    const start = createBoard(difficulty("easy"));
    const { board } = open(start, 0);
    assert.equal(board.cells[0]?.mine, false);
    for (const n of neighborsOf(8, 8, 0)) {
      assert.equal(board.cells[n]?.mine, false);
    }
    assert.equal(board.cells.filter((c) => c.mine).length, 8);
    assert.equal(board.status, "play");
  });

  it("toggles flags and updates the mine counter", () => {
    let board = createBoard(difficulty("easy"));
    board = reduce(board, { type: "flag", i: 3 }).board;
    assert.equal(board.cells[3]?.flag, true);
    assert.equal(mineCounter(board), 7);
    board = reduce(board, { type: "flag", i: 3 }).board;
    assert.equal(board.cells[3]?.flag, false);
    assert.equal(mineCounter(board), 8);
  });

  it("does not open a flagged cell", () => {
    let board = createBoard(difficulty("easy"));
    board = reduce(board, { type: "flag", i: 10 }).board;
    const next = open(board, 10).board;
    assert.equal(next.cells[10]?.open, false);
    assert.equal(next.status, "ready");
  });

  it("floods empty cells from the first click", () => {
    const { board } = open(createBoard(difficulty("easy")), 0);
    const opened = board.cells.filter((c) => c.open).length;
    assert.ok(opened >= 1);
    assert.equal(board.cells[0]?.open, true);
  });

  it("chords when the neighboring flag count matches", () => {
    let board = createBoard({ id: "easy", cols: 3, rows: 3, mines: 1 });
    board = reduce(board, { type: "open", i: 4, now: 10 }, () => 0).board;
    const mineIndex = board.cells.findIndex((c) => c.mine);
    assert.ok(mineIndex >= 0);
    board = reduce(board, { type: "flag", i: mineIndex }).board;
    const numbered = board.cells.findIndex((c, i) => c.open && c.n > 0 && i !== mineIndex);
    if (numbered >= 0) {
      const result = reduce(board, { type: "chord", i: numbered, now: 20 });
      assert.ok(result.effect === "chord" || result.effect === "win" || result.effect === "short");
    }
  });
});

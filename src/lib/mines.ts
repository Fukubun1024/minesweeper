export type DiffId = "easy" | "normal" | "hard";

export type Difficulty = {
  id: DiffId;
  cols: number;
  rows: number;
  mines: number;
};

/** Phone-native widths: 8 columns so every cell stays a thumb target. */
export const DIFFICULTIES: readonly Difficulty[] = [
  { id: "easy", cols: 8, rows: 8, mines: 8 },
  { id: "normal", cols: 8, rows: 14, mines: 18 },
  { id: "hard", cols: 8, rows: 20, mines: 33 },
];

export function difficulty(id: DiffId): Difficulty {
  return DIFFICULTIES.find((d) => d.id === id) ?? DIFFICULTIES[0]!;
}

export type Cell = {
  mine: boolean;
  open: boolean;
  flag: boolean;
  n: number;
};

export type Status = "ready" | "play" | "won" | "lost";

export type Effect = "open" | "flag" | "chord" | "short" | "boom" | "win";

export type Board = {
  cols: number;
  rows: number;
  mines: number;
  cells: Cell[];
  status: Status;
  startedAt: number | null;
  endedAt: number | null;
  hit: number | null;
};

export type Action =
  | { type: "open"; i: number; now: number }
  | { type: "flag"; i: number }
  | { type: "chord"; i: number; now: number };

export function createBoard(diff: Difficulty): Board {
  const count = diff.cols * diff.rows;
  return {
    cols: diff.cols,
    rows: diff.rows,
    mines: diff.mines,
    cells: Array.from({ length: count }, () => ({
      mine: false,
      open: false,
      flag: false,
      n: 0,
    })),
    status: "ready",
    startedAt: null,
    endedAt: null,
    hit: null,
  };
}

export function neighborsOf(cols: number, rows: number, i: number): number[] {
  const x = i % cols;
  const y = Math.floor(i / cols);
  const out: number[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      out.push(ny * cols + nx);
    }
  }
  return out;
}

export function mineCounter(board: Board): number {
  let flags = 0;
  for (const cell of board.cells) if (cell.flag) flags++;
  return board.mines - flags;
}

export function formatCount(n: number): string {
  const v = Math.max(-99, Math.min(999, n));
  if (v < 0) return `-${Math.abs(v).toString().padStart(2, "0")}`;
  return v.toString().padStart(3, "0");
}

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.min(99, Math.floor(total / 60));
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function elapsedMs(board: Board, now: number): number {
  if (board.startedAt == null) return 0;
  return (board.endedAt ?? now) - board.startedAt;
}

function placeMines(board: Board, safe: number, rng: () => number): Cell[] {
  const total = board.cols * board.rows;
  const forbidden = new Set<number>([safe, ...neighborsOf(board.cols, board.rows, safe)]);
  let pool: number[] = [];
  for (let i = 0; i < total; i++) if (!forbidden.has(i)) pool.push(i);
  if (pool.length < board.mines) {
    pool = [];
    for (let i = 0; i < total; i++) if (i !== safe) pool.push(i);
  }
  for (let i = 0; i < board.mines; i++) {
    const span = pool.length - i;
    const offset = Math.min(span - 1, Math.floor(rng() * span));
    const j = i + Math.max(0, offset);
    const tmp = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = tmp;
  }
  const mines = new Set(pool.slice(0, board.mines));
  const cells: Cell[] = board.cells.map((cell, i) => ({
    mine: mines.has(i),
    open: cell.open,
    flag: cell.flag,
    n: 0,
  }));
  for (let i = 0; i < total; i++) {
    if (cells[i]!.mine) continue;
    let n = 0;
    for (const k of neighborsOf(board.cols, board.rows, i)) {
      if (cells[k]!.mine) n++;
    }
    cells[i]!.n = n;
  }
  return cells;
}

function flood(cells: Cell[], cols: number, rows: number, start: number): Cell[] {
  const next = cells.map((cell) => ({ ...cell }));
  const stack = [start];
  while (stack.length) {
    const i = stack.pop()!;
    const cell = next[i]!;
    if (cell.open || cell.flag || cell.mine) continue;
    cell.open = true;
    if (cell.n > 0) continue;
    for (const k of neighborsOf(cols, rows, i)) {
      const near = next[k]!;
      if (!near.open && !near.flag && !near.mine) stack.push(k);
    }
  }
  return next;
}

function allClear(cells: Cell[]): boolean {
  return cells.every((cell) => cell.mine || cell.open);
}

function flagRest(cells: Cell[]): Cell[] {
  return cells.map((cell) => (cell.mine ? { ...cell, flag: true } : cell));
}

function revealMines(cells: Cell[], hit: number): Cell[] {
  return cells.map((cell, i) => {
    if (cell.mine) {
      return { ...cell, open: true, flag: cell.flag && i !== hit };
    }
    if (cell.flag) return { ...cell, open: true };
    return cell;
  });
}

function finish(
  board: Board,
  cells: Cell[],
  now: number,
  startedAt: number | null,
): { board: Board; effect: Effect } | null {
  if (!allClear(cells)) return null;
  return {
    board: {
      ...board,
      cells: flagRest(cells),
      status: "won",
      startedAt,
      endedAt: now,
      hit: null,
    },
    effect: "win",
  };
}

function openMany(
  board: Board,
  targets: number[],
  now: number,
  kind: "open" | "chord",
): { board: Board; effect: Effect } {
  let cells = board.cells.map((cell) => ({ ...cell }));
  let boom: number | null = null;
  for (const i of targets) {
    const cell = cells[i];
    if (!cell || cell.open || cell.flag) continue;
    if (cell.mine) {
      boom = i;
      cell.open = true;
      continue;
    }
    cells =
      cell.n === 0
        ? flood(cells, board.cols, board.rows, i)
        : cells.map((c, idx) => (idx === i ? { ...c, open: true } : c));
  }
  if (boom != null) {
    return {
      board: {
        ...board,
        cells: revealMines(cells, boom),
        status: "lost",
        endedAt: now,
        hit: boom,
      },
      effect: "boom",
    };
  }
  return (
    finish(board, cells, now, board.startedAt) ?? {
      board: { ...board, cells },
      effect: kind,
    }
  );
}

export function reduce(
  board: Board,
  action: Action,
  rng: () => number = Math.random,
): { board: Board; effect: Effect | null } {
  if (board.status === "won" || board.status === "lost") return { board, effect: null };
  const cell = board.cells[action.i];
  if (!cell) return { board, effect: null };

  if (action.type === "flag") {
    if (cell.open) return { board, effect: null };
    const cells = board.cells.map((c, i) => (i === action.i ? { ...c, flag: !c.flag } : c));
    return { board: { ...board, cells }, effect: "flag" };
  }

  if (action.type === "chord") {
    if (!cell.open || cell.n === 0 || board.status !== "play") return { board, effect: null };
    const neigh = neighborsOf(board.cols, board.rows, action.i);
    const flags = neigh.filter((k) => board.cells[k]?.flag).length;
    if (flags !== cell.n) return { board, effect: "short" };
    const targets = neigh.filter((k) => {
      const near = board.cells[k];
      return Boolean(near && !near.open && !near.flag);
    });
    return openMany(board, targets, action.now, "chord");
  }

  if (cell.open) {
    return reduce(board, { type: "chord", i: action.i, now: action.now }, rng);
  }
  if (cell.flag) return { board, effect: null };

  let cells = board.cells;
  let startedAt = board.startedAt;
  if (board.status === "ready" || startedAt == null) {
    cells = placeMines({ ...board, cells }, action.i, rng);
    startedAt = action.now;
  }

  const placed = cells[action.i];
  if (!placed) return { board, effect: null };
  if (placed.mine) {
    return {
      board: {
        ...board,
        cells: revealMines(cells, action.i),
        status: "lost",
        startedAt,
        endedAt: action.now,
        hit: action.i,
      },
      effect: "boom",
    };
  }

  const opened = flood(cells, board.cols, board.rows, action.i);
  const won = finish(board, opened, action.now, startedAt);
  if (won) return won;
  return {
    board: {
      ...board,
      cells: opened,
      status: "play",
      startedAt,
      endedAt: null,
      hit: null,
    },
    effect: "open",
  };
}

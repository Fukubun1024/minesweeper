import { useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { diffLabel, diffMeta, t } from "@/lib/i18n";
import {
  createBoard,
  DIFFICULTIES,
  difficulty,
  elapsedMs,
  formatClock,
  formatCount,
  mineCounter,
  reduce,
  type Board,
  type DiffId,
  type Effect,
} from "@/lib/mines";
import { loadSave, writeSave, type FitMode, type InputMode, type Lang, type Save } from "@/lib/pocket-save";
import { buzz, playEffect } from "@/lib/sound";
import { Sparrow } from "./Sparrow";

const LONG_PRESS_MS = 380;

function cellLabel(
  lang: Lang,
  board: Board,
  i: number,
): string {
  const cell = board.cells[i]!;
  const text = t(lang);
  if (cell.flag && !cell.open) return text.cellFlag;
  if (!cell.open) return text.cellClosed;
  if (cell.mine) return text.cellMine;
  if (cell.n === 0) return text.cellEmpty;
  return text.cellNumber(cell.n);
}

export function PocketGame() {
  const [save, setSave] = useState<Save>(() => loadSave());
  const [board, setBoard] = useState<Board>(() => createBoard(difficulty(loadSave().diff)));
  const [now, setNow] = useState(() => Date.now());
  const [flash, setFlash] = useState<Effect | null>(null);
  const [newBest, setNewBest] = useState(false);
  const press = useRef<{ i: number; timer: number; flagged: boolean; x: number; y: number } | null>(null);
  const text = t(save.lang);
  const diff = difficulty(save.diff);

  useEffect(() => {
    writeSave(save);
    document.documentElement.lang = save.lang;
    document.title = `${t(save.lang).title} · Minesweeper`;
  }, [save]);

  useEffect(() => {
    if (board.status !== "play") return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [board.status]);

  const clock = formatClock(elapsedMs(board, now));
  const remaining = formatCount(mineCounter(board));
  const best = save.best[save.diff];
  const statusLine =
    board.status === "won" ? text.won : board.status === "lost" ? text.lost : board.status === "play" ? text.play : text.ready;

  function persist(next: Save) {
    setSave(next);
  }

  function reset(nextDiff: DiffId = save.diff) {
    setBoard(createBoard(difficulty(nextDiff)));
    setNow(Date.now());
    setFlash(null);
    setNewBest(false);
    if (nextDiff !== save.diff) persist({ ...save, diff: nextDiff });
  }

  function apply(effectBoard: { board: Board; effect: Effect | null }) {
    setBoard(effectBoard.board);
    setFlash(effectBoard.effect);
    playEffect(effectBoard.effect, save.sound);
    buzz(effectBoard.effect);
    if (effectBoard.board.status === "won" && effectBoard.board.startedAt != null && effectBoard.board.endedAt != null) {
      const time = effectBoard.board.endedAt - effectBoard.board.startedAt;
      const prev = save.best[save.diff];
      if (prev == null || time < prev) {
        persist({ ...save, best: { ...save.best, [save.diff]: time } });
        setNewBest(true);
      }
    }
  }

  function act(i: number, kind: "open" | "flag") {
    const nowMs = Date.now();
    setNow(nowMs);
    if (kind === "flag") {
      apply(reduce(board, { type: "flag", i }));
      return;
    }
    apply(reduce(board, { type: "open", i, now: nowMs }));
  }

  function onPointerDown(i: number, event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (board.status === "won" || board.status === "lost") return;
    const timer = window.setTimeout(() => {
      if (!press.current || press.current.i !== i) return;
      press.current.flagged = true;
      act(i, "flag");
    }, LONG_PRESS_MS);
    press.current = { i, timer, flagged: false, x: event.clientX, y: event.clientY };
  }

  function clearPress() {
    if (press.current) window.clearTimeout(press.current.timer);
    press.current = null;
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    const current = press.current;
    if (!current) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (dx * dx + dy * dy > 144) clearPress();
  }

  function onPointerUp(i: number, event: PointerEvent<HTMLButtonElement>) {
    const current = press.current;
    clearPress();
    if (!current || current.i !== i || current.flagged) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const cell = board.cells[i];
    if (!cell) return;
    if (save.mode === "flag" && !cell.open) act(i, "flag");
    else act(i, "open");
  }

  function onContextMenu(i: number, event: MouseEvent) {
    event.preventDefault();
    if (board.status === "won" || board.status === "lost") return;
    act(i, "flag");
  }

  const gridStyle = useMemo(
    () =>
      ({
        "--cols": String(board.cols),
        "--rows": String(board.rows),
      }) as CSSProperties,
    [board.cols, board.rows],
  );

  return (
    <div className={`app fit-${save.fit} status-${board.status} ${flash ? `flash-${flash}` : ""}`}>
      <header className="topbar">
        <div>
          <p className="eyebrow">Grok Build</p>
          <h1>{text.title}</h1>
          <p className="tagline">{text.tagline}</p>
        </div>
        <div className="top-actions">
          <button type="button" className="ghost" onClick={() => persist({ ...save, lang: save.lang === "ja" ? "en" : "ja" })}>
            {text.lang}
          </button>
          <button type="button" className="ghost" onClick={() => persist({ ...save, sound: !save.sound })}>
            {save.sound ? text.soundOn : text.soundOff}
          </button>
        </div>
      </header>

      <main className="stage">
        <aside className="companion">
          <Sparrow mood={board.status === "ready" ? "think" : board.status} />
          <p className="status-line">{statusLine}</p>
          <dl className="stats">
            <div>
              <dt>{text.mines}</dt>
              <dd className="mono">{remaining}</dd>
            </div>
            <div>
              <dt>{text.time}</dt>
              <dd className="mono">{clock}</dd>
            </div>
            <div>
              <dt>{text.best}</dt>
              <dd className="mono">{best == null ? text.noBest : formatClock(best)}</dd>
            </div>
          </dl>
          <div className="diff-row" role="group" aria-label={text.title}>
            {DIFFICULTIES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={item.id === save.diff ? "chip active" : "chip"}
                onClick={() => reset(item.id)}
              >
                <strong>{diffLabel(save.lang, item.id)}</strong>
                <span>{diffMeta(save.lang, item.id)}</span>
              </button>
            ))}
          </div>
          <button type="button" className="new-game" onClick={() => reset()}>
            {text.newGame}
          </button>
          <p className="hint desktop-only">{text.desktopHint}</p>
          <p className="hint mobile-only">{text.hint}</p>
        </aside>

        <section className="board-wrap">
          <div className="hud">
            <div className="hud-stat">
              <span>{text.mines}</span>
              <strong className="mono">{remaining}</strong>
            </div>
            <button type="button" className="reset" onClick={() => reset()} aria-label={text.newGame}>
              {board.status === "won" ? "☀" : board.status === "lost" ? "☂" : "●"}
            </button>
            <div className="hud-stat">
              <span>{text.time}</span>
              <strong className="mono">{clock}</strong>
            </div>
          </div>

          <div className="board-scroll">
            <div
              className="board"
              style={gridStyle}
              role="grid"
              aria-label={`${diffLabel(save.lang, save.diff)} ${diff.cols}×${diff.rows}`}
            >
              {board.cells.map((cell, i) => {
                const classes = [
                  "cell",
                  cell.open ? "open" : "closed",
                  cell.flag && !cell.open ? "flag" : "",
                  cell.open && cell.mine ? "mine" : "",
                  cell.open && !cell.mine && cell.n > 0 ? `n${cell.n}` : "",
                  board.hit === i ? "hit" : "",
                  board.status === "lost" && cell.flag && !cell.mine ? "wrong" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <button
                    key={i}
                    type="button"
                    className={classes}
                    aria-label={cellLabel(save.lang, board, i)}
                    onPointerDown={(event) => onPointerDown(i, event)}
                    onPointerMove={onPointerMove}
                    onPointerUp={(event) => onPointerUp(i, event)}
                    onPointerCancel={clearPress}
                    onContextMenu={(event) => onContextMenu(i, event)}
                  >
                    {cell.flag && !cell.open ? "⚑" : null}
                    {cell.open && cell.mine ? "✹" : null}
                    {cell.open && !cell.mine && cell.n > 0 ? cell.n : null}
                    {board.status === "lost" && cell.flag && !cell.mine ? "×" : null}
                  </button>
                );
              })}
            </div>
          </div>

          {(board.status === "won" || board.status === "lost") && (
            <div className={`banner ${board.status}`} role="status">
              <p>{board.status === "won" ? text.winTitle : text.loseTitle}</p>
              <strong className="mono">{clock}</strong>
              {newBest ? <span>{text.newBest}</span> : null}
              <button type="button" onClick={() => reset()}>
                {text.playAgain}
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="dock">
        <div className="mode-toggle" role="group" aria-label={`${text.open} / ${text.flag}`}>
          <button
            type="button"
            className={save.mode === "open" ? "active" : ""}
            onClick={() => persist({ ...save, mode: "open" satisfies InputMode })}
          >
            {text.open}
          </button>
          <button
            type="button"
            className={save.mode === "flag" ? "active" : ""}
            onClick={() => persist({ ...save, mode: "flag" })}
          >
            {text.flag}
          </button>
        </div>
        <div className="fit-toggle" role="group">
          <button
            type="button"
            className={save.fit === "thumb" ? "active" : ""}
            onClick={() => persist({ ...save, fit: "thumb" satisfies FitMode })}
          >
            {text.thumb}
          </button>
          <button
            type="button"
            className={save.fit === "all" ? "active" : ""}
            onClick={() => persist({ ...save, fit: "all" })}
          >
            {text.fitAll}
          </button>
        </div>
      </footer>
    </div>
  );
}

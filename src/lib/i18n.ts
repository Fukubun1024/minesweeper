import type { DiffId } from "@/lib/mines";
import type { Lang } from "@/lib/pocket-save";

export const copy = {
  ja: {
    title: "マインスイーパー",
    tagline: "文鳥と、親指で掃海。",
    easy: "かんたん",
    normal: "ふつう",
    hard: "むずかしい",
    easyMeta: "8×8 · 8",
    normalMeta: "8×14 · 18",
    hardMeta: "8×20 · 33",
    mines: "残り",
    time: "時間",
    best: "ベスト",
    noBest: "—",
    newGame: "はじめから",
    open: "ひらく",
    flag: "はた",
    thumb: "親指サイズ",
    fitAll: "全体表示",
    soundOn: "音オン",
    soundOff: "音オフ",
    lang: "English",
    ready: "どこか一マス、ひらいてみよう。",
    play: "数字は、まわりの地雷の数。",
    won: "掃海完了。おみごと。",
    lost: "地雷を踏んだ。もう一度。",
    hint: "タップで操作。長押し、または「はた」で旗。数字をもう一度押すと、まわりをまとめてひらく。",
    desktopHint: "左クリックでひらく。右クリックで旗。数字をクリックするとコード。",
    winTitle: "クリア",
    loseTitle: "ざんねん",
    playAgain: "もう一局",
    newBest: "自己ベスト更新",
    cellClosed: "閉じたマス",
    cellFlag: "旗",
    cellMine: "地雷",
    cellEmpty: "空きマス",
    cellNumber: (n: number) => `まわりの地雷 ${n}`,
  },
  en: {
    title: "Minesweeper",
    tagline: "A pocket sweep with a Java sparrow.",
    easy: "Easy",
    normal: "Normal",
    hard: "Hard",
    easyMeta: "8×8 · 8",
    normalMeta: "8×14 · 18",
    hardMeta: "8×20 · 33",
    mines: "Left",
    time: "Time",
    best: "Best",
    noBest: "—",
    newGame: "New game",
    open: "Open",
    flag: "Flag",
    thumb: "Thumb size",
    fitAll: "Fit board",
    soundOn: "Sound on",
    soundOff: "Sound off",
    lang: "日本語",
    ready: "Open any cell to begin.",
    play: "Each number counts nearby mines.",
    won: "Field cleared. Nicely done.",
    lost: "That was a mine. Try again.",
    hint: "Tap to play. Long-press or Flag mode to mark. Tap a number again to chord.",
    desktopHint: "Left-click to open. Right-click to flag. Click a number to chord.",
    winTitle: "Cleared",
    loseTitle: "Boom",
    playAgain: "Play again",
    newBest: "New best time",
    cellClosed: "Closed cell",
    cellFlag: "Flag",
    cellMine: "Mine",
    cellEmpty: "Empty cell",
    cellNumber: (n: number) => `${n} nearby mines`,
  },
} as const;

export function t(lang: Lang) {
  return copy[lang];
}

export function diffLabel(lang: Lang, id: DiffId): string {
  return copy[lang][id];
}

export function diffMeta(lang: Lang, id: DiffId): string {
  if (id === "easy") return copy[lang].easyMeta;
  if (id === "normal") return copy[lang].normalMeta;
  return copy[lang].hardMeta;
}

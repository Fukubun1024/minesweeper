# Minesweeper · マインスイーパー

A mobile-first Minesweeper you can play with your thumbs. Eight-column boards keep every cell large enough to tap, with a Java sparrow companion, a mine counter, a timer, and clear win/loss feedback.

親指で遊べる、スマホ向けマインスイーパーです。盤面は常に 8 列なので、どのマスも押しやすい大きさです。文鳥の相棒、残り地雷カウンター、タイマー、勝ち負けのフィードバック付きです。

This project was designed and iterated in **Grok Build**. The playable rules live in TypeScript, and the interface is a small React + Vite app.

このプロジェクトは **Grok Build** で設計・改善しました。ルールは TypeScript、画面は React + Vite の小さなアプリです。

## Features · 特徴

- Three phone-native difficulties: Easy 8×8 / Normal 8×14 / Hard 8×20  
  難易度は 3 段階。かんたん 8×8、ふつう 8×14、むずかしい 8×20
- First tap is always safe, including neighboring cells  
  最初のタップとその周囲は必ず安全
- Reveal / Flag mode toggle, plus long-press to flag on touch screens  
  「ひらく / はた」切り替えと、長押しでの旗立て
- Desktop mouse play: left click to open, right click to flag, click a number to chord  
  PC では左クリックで開き、右クリックで旗、数字クリックで周囲をまとめて開く
- Mine counter, timer, best times, sound toggle, and local save  
  残り地雷、タイマー、ベストタイム、効果音、端末内セーブ
- Thumb-size cells or fit-the-whole-board layout  
  親指サイズ表示と、盤面全体を収める表示
- Japanese and English UI  
  日本語 / English の切り替え

## Play locally · ローカルで遊ぶ

```bash
npm install
npm run dev
```

Then open [http://localhost:8080](http://localhost:8080).

ブラウザで `http://localhost:8080` を開いてください。

## Scripts · コマンド

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Typecheck and build for production |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Run the TypeScript checker |
| `npm test` | Run the game-logic tests |

## Built with Grok Build · Grok Build での作り方

Grok Build edits a local folder from the terminal. After cloning this repo:

Grok Build は、手元のフォルダをターミナルから編集するツールです。このリポジトリを取得したあと:

macOS / Linux:

```bash
curl -fsSL https://x.ai/cli/install.sh | bash
```

Windows PowerShell:

```powershell
irm https://x.ai/cli/install.ps1 | iex
```

Then, in the project folder:

```bash
npm install
grok
```

Sign in on first launch, then ask for changes in plain language, such as “make the flag button easier to reach” or 「盤面の余白を詰めて」.

初回はブラウザでログインします。あとは「旗ボタンをもっと押しやすくして」のように頼めます。

## License

[MIT](./LICENSE)

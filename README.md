# マインスイーパー

スマホ向けマインスイーパー。Grok のアプリ作成で作ったソースです。

## 手元で動かす

```bash
npm install
npm run dev
```

ブラウザで表示された URL を開きます。

## Grok Build で編集する

1. Grok Build を入れる（macOS / Linux）

```bash
curl -fsSL https://x.ai/cli/install.sh | bash
```

Windows の PowerShell:

```powershell
irm https://x.ai/cli/install.ps1 | iex
```

2. このフォルダで起動する

```bash
git clone https://github.com/Fukubun1024/minesweeper.git
cd minesweeper
npm install
grok
```

初回はブラウザでログインします。あとは「盤面の余白を詰めて」のように頼めます。

キャラ画像（`public/buncho.png` と `public/buncho-face.png`）はこのリポジトリに入っていません。アプリ作成側の書き出し zip から `public/` にコピーしてください。

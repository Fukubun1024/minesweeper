# マインスイーパー

スマホ向けマインスイーパーです。

このリポジトリにはまだ `package.json` とこの説明しかありません。動くソース一式は、Grok のチャットからダウンロードした zip を解凍して使ってください。

## Grok Build で編集する

Grok Build は手元のフォルダを編集するコマンドです。

macOS / Linux:

```bash
curl -fsSL https://x.ai/cli/install.sh | bash
```

Windows の PowerShell:

```powershell
irm https://x.ai/cli/install.ps1 | iex
```

zip を解凍したフォルダで:

```bash
npm install
grok
```

初回はブラウザでログインします。あとは「盤面の余白を詰めて」のように頼めます。

ブラウザで確認するときは `npm run dev` です。

# BUILD-REPORT — BundleProbe MVP

## 作ったもの

| ファイル | 役割 |
|---|---|
| `src/api.ts` | `fetchBundleSize(name, version?)` — bundlephobia REST API を native fetch で叩き `PackageSize` を返す |
| `src/server.ts` | MCP サーバー: `check_size` / `compare_alternatives` ツールを stdio JSON-RPC で公開 |
| `src/cli.ts` | エントリーポイント。引数あり → CLI (console.table)、引数なし → MCP サーバーモード |
| `tests/api.test.ts` | Jest 4テスト（fetch をモック、オフライン完結） |
| `tests/fixtures/lodash.json` | モック用 lodash フィクスチャ |
| `dist/` | `tsc` でコンパイルした ESM JS（`package.json` の `bin` が `dist/cli.js` を指す） |

## 動かし方

```bash
npm install
npm run build

# CLI モード
node dist/cli.js lodash ramda
node dist/cli.js @babel/core@7.0.0

# MCP サーバーモード（stdin に MCP JSON-RPC を流す）
node dist/cli.js

# テスト（オフライン・CI 対応）
npm test
```

### npx で使う（公開後）

```bash
npx bundle-probe lodash ramda
```

### Claude Desktop での MCP 設定

```json
{
  "mcpServers": {
    "bundle-probe": {
      "command": "npx",
      "args": ["-y", "bundle-probe"]
    }
  }
}
```

## テスト結果

```
PASS tests/api.test.ts
  fetchBundleSize
    ✓ returns parsed bundle size for lodash
    ✓ appends version to request URL when provided
    ✓ encodes scoped package names in the URL
    ✓ throws on non-ok HTTP response
Tests: 4 passed
```

## 既知の制限

1. **レート制限** — bundlephobia は ~100 req/min。並列リクエスト多発時は 429 が返る（エラー行として table に表示される）
2. **フィールド絞り込み** — `size`, `gzip`, `hasJsSideEffects` のみ。bundlephobia はほかに `dependencyCount` 等も持つが仕様外
3. **キャッシュなし** — 同じパッケージを何度叩いても都度 HTTP リクエスト
4. **`--help` フラグなし** — 引数はすべてパッケージ名として扱う
5. **npx 公開前** — npm 未 publish のため `npx bundle-probe` は現時点でローカルビルドのみ動作

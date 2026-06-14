# BundleProbe

Check npm package bundle sizes powered by the [bundlephobia](https://bundlephobia.com) public API.

Works as an **MCP server** (for Claude Desktop / any MCP client) or a **CLI tool** (`npx bundle-probe`).

---

## CLI usage

```bash
# Check one package
npx bundle-probe lodash

# Check multiple packages (comparison)
npx bundle-probe lodash ramda underscore

# Pin a specific version
npx bundle-probe lodash@4.0.0

# Scoped packages
npx bundle-probe @babel/core
```

Output example:
```
┌─────────┬──────────┬─────────┬───────────┬───────────┬─────────────┐
│ (index) │ package  │ version │ size (kB) │ gzip (kB) │ sideEffects │
├─────────┼──────────┼─────────┼───────────┼───────────┼─────────────┤
│ 0       │ lodash   │ 4.17.21 │ 70.8      │ 25.2      │ true        │
└─────────┴──────────┴─────────┴───────────┴───────────┴─────────────┘
```

---

## MCP server usage

Add to `~/.claude/claude_desktop_config.json` (or your MCP client config):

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

### Available tools

#### `check_size`
Returns gzip size, minified size, and tree-shaking status for a single package.

```json
{ "name": "lodash", "version": "4.17.21" }
```

#### `compare_alternatives`
Fetches all packages in parallel and returns a size comparison array.

```json
{ "names": ["lodash", "ramda", "underscore"] }
```

---

## Development

```bash
npm install
npm run build   # TypeScript → dist/
npm test        # Jest (fully offline — mocks bundlephobia)
```

## Limitations

- Rate-limited to ~100 req/min by bundlephobia (lenient, rarely hit in practice)
- Only exposes `size`, `gzip`, and `hasJsSideEffects` — full bundlephobia response has more fields
- No caching layer (add one if you hammer the API)

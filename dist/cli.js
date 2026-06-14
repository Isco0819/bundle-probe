#!/usr/bin/env node
import { fetchBundleSize } from './api.js';
import { runServer } from './server.js';
function parsePackage(input) {
    // Find the @ separating name from version, skipping a leading @ for scoped packages
    const atIdx = input.indexOf('@', 1);
    if (atIdx === -1)
        return { name: input };
    return { name: input.slice(0, atIdx), version: input.slice(atIdx + 1) };
}
const args = process.argv.slice(2);
if (args.length === 0) {
    // No CLI args → MCP server mode (stdin/stdout JSON-RPC)
    runServer().catch((err) => {
        console.error(err);
        process.exit(1);
    });
}
else {
    // CLI mode → fetch and print a table
    Promise.all(args.map((input) => {
        const { name, version } = parsePackage(input);
        return fetchBundleSize(name, version).catch((e) => ({
            package: input,
            error: e.message,
            version: '-',
            'size (kB)': '-',
            'gzip (kB)': '-',
            sideEffects: '-',
        }));
    }))
        .then((results) => {
        console.table(results.map((r) => {
            if ('error' in r)
                return r;
            return {
                package: r.name,
                version: r.version,
                'size (kB)': (r.size / 1024).toFixed(1),
                'gzip (kB)': (r.gzip / 1024).toFixed(1),
                sideEffects: r.hasJsSideEffects,
            };
        }));
    })
        .catch((err) => {
        console.error(err);
        process.exit(1);
    });
}

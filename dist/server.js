import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import { fetchBundleSize } from './api.js';
export function createServer() {
    const server = new Server({ name: 'bundle-probe', version: '0.1.0' }, { capabilities: { tools: {} } });
    server.setRequestHandler(ListToolsRequestSchema, async () => ({
        tools: [
            {
                name: 'check_size',
                description: 'Get the minified + gzip size of an npm package from bundlephobia',
                inputSchema: {
                    type: 'object',
                    properties: {
                        name: { type: 'string', description: 'Package name (e.g. lodash or @babel/core)' },
                        version: { type: 'string', description: 'Specific version (optional, defaults to latest)' },
                    },
                    required: ['name'],
                },
            },
            {
                name: 'compare_alternatives',
                description: 'Compare bundle sizes of multiple npm packages side by side',
                inputSchema: {
                    type: 'object',
                    properties: {
                        names: {
                            type: 'array',
                            items: { type: 'string' },
                            description: 'Package names to compare (e.g. ["lodash", "ramda", "underscore"])',
                        },
                    },
                    required: ['names'],
                },
            },
        ],
    }));
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name, arguments: args } = request.params;
        if (name === 'check_size') {
            const { name: pkg, version } = args;
            const result = await fetchBundleSize(pkg, version);
            return {
                content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
            };
        }
        if (name === 'compare_alternatives') {
            const { names } = args;
            const results = await Promise.all(names.map((n) => fetchBundleSize(n).catch((e) => ({ name: n, error: e.message }))));
            return {
                content: [{ type: 'text', text: JSON.stringify(results, null, 2) }],
            };
        }
        throw new Error(`Unknown tool: ${name}`);
    });
    return server;
}
export async function runServer() {
    const server = createServer();
    const transport = new StdioServerTransport();
    await server.connect(transport);
}

import { McpServer } from '@modelcontextprotocol/server';
import { createMcpHandler } from 'agents/mcp/server';
import { z } from 'zod';

function createServer() {
  const server = new McpServer({ name: 'alem-da-letra-studio', version: '0.1.0' });
  server.registerTool('studio_ping', {
    description: 'Testa a conexão com o servidor MCP do Além da Letra Studio. Não verifica se o PC está online, nem consulta dados privados.',
    inputSchema: z.object({}),
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  }, async () => ({ content: [{ type: 'text', text: JSON.stringify({ ok: true, service: 'alem-da-letra-mcp', version: '0.1.0', mode: 'diagnostic-only', pcStatus: 'unknown' }) }] }));
  return server;
}
const handleMcp = createMcpHandler(createServer);
export default {
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (path === '/mcp') return handleMcp(request, env, ctx);
    if (request.method === 'GET' && (path === '/' || path === '/health')) {
      return Response.json({ ok: true, service: 'alem-da-letra-mcp', version: '0.1.0', mode: 'diagnostic-only', endpoint: '/mcp' }, { headers: { 'Cache-Control': 'no-store' } });
    }
    return new Response('Not found', { status: 404 });
  },
};

# Além da Letra MCP

MVP de diagnóstico, sem acesso a dados ou tarefas reais. O endpoint HTTPS `/mcp` oferece apenas `studio_ping`. `/health` indica que o Worker respondeu; não comprova que o PC ou o D1 estão online.

## Desenvolvimento

- `npm install`
- `npm run check` (build sem publicar)
- `npm run dev` (teste local)
- `npm run deploy` (deploy; normalmente disparado pelo GitHub na Cloudflare)

No ChatGPT, cadastre `https://alem-da-letra-mcp.edtonatto.workers.dev/mcp` sem autenticação **somente para esse teste**. Peça a execução de `studio_ping`. Não há credenciais ou dados de projetos neste MVP.

## Próxima etapa

Implementar OAuth 2.1, autenticação separada do worker Windows, migrações D1, projetos, fila e sincronização. Não disponibilizar leitura/escrita de dados reais antes de autenticar e autorizar todas as operações. O ID D1 na configuração identifica o recurso, não é uma credencial; nenhum token deve ser versionado.

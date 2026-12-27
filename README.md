# Além da Letra MCP

Ponte privada entre ChatGPT e Além da Letra Studio, hospedada em Cloudflare Workers. O D1 armazena tarefas e o último snapshot de metadados; o KV armazena autorizações OAuth. Não são enviados arquivos de áudio/vídeo, credenciais do Studio nem chaves de API. Capas originais podem ser explicitamente enviadas do ChatGPT para o Studio.

## Configuração
- Worker: `alem-da-letra-mcp`, banco D1 binding `DB`, namespace KV binding `OAUTH_KV` (já configurados em Wrangler).
- Worker Settings → Variables and Secrets: configure `OWNER_PASSWORD` e `STUDIO_SYNC_TOKEN` como Secrets, distintos e aleatórios (32+ caracteres). Não coloque os valores no GitHub ou KV.
- Deploy pelo GitHub ou `npm ci && npm run deploy`. O schema D1 é criado automaticamente no primeiro acesso autorizado.
- Abra `/health`: modo `oauth` indica que KV e senha estão configurados. Sem autenticação válida, o MCP expõe apenas o diagnóstico caso não esteja configurado; quando configurado exige OAuth.
- No ChatGPT, recrie a conexão MCP em `https://alem-da-letra-mcp.edtonatto.workers.dev/mcp` usando OAuth (registro dinâmico, PKCE). Autorize com OWNER_PASSWORD na página do próprio Worker.
- No Studio atualizado, Configurações → Token MCP: informe STUDIO_SYNC_TOKEN, salve e reinicie. A aba Wizard mostra status e tarefas. PC desligado: tarefas ficam pendentes. PC ligado: sincronização a cada 30 segundos.
- Em instalação por código, variável de ambiente `STUDIO_SYNC_TOKEN`. O token jamais deve ser enviado ao ChatGPT.

## Operações
Consulta de projetos, mídias, narrações, vídeos prontos, ideias, uso e tarefas; importação de rascunhos dos quatro formatos usando os contratos reais do Wizard; revisão de texto, Kanban, narração, planejamento e renderização local mediante confirmação. Capa: briefing e transferência privada de arte original já gerada. As referências externas são apenas metadados; nenhum download de música, transferência de áudio/vídeo, postagem pública ou pagamento é executado no Worker. Fontes locais selecionadas são necessárias para montagem.

## Testes
`npm ci && npm test`: empacotamento e teste de OAuth, PKCE, autorização, MCP e fila D1 em Miniflare, com credenciais fictícias.

## Capa recebida do ChatGPT (MCP 0.3)
Depois de criar/localizar o rascunho, envie uma imagem original PNG/JPG/WebP já disponível ao ChatGPT, até 1,5 MB: gere um UUID de upload, calcule SHA-256 dos bytes, divida em até 32 partes de no máximo 48000 bytes (base64 de até 64000 caracteres) e chame `upload_cover_chunk` com o ID do rascunho, índice e total. Finalize por `attach_cover` com o SHA-256 hexadecimal. O Worker valida as partes e enfileira apenas a referência; o Studio autenticado usa a rota privada de sincronização, valida a integridade, salva a imagem e confirma o recebimento. Não há URLs públicas nem downloads externos. Partes incompletas expiram após 30 dias; capas concluídas ficam disponíveis até o recebimento. O Studio pede confirmação antes de substituir uma capa local. Atualize o Studio antes de usar as novas ferramentas; o ChatGPT pode precisar atualizar/reconectar o MCP para reconhecê-las.

## Cloud Core v1 (0.4.0)

O D1 já vinculado recebe tabelas adicionais `core_entities`, `core_meta` e
`core_sessions` automaticamente, sem excluir a fila ou registros antigos.
Projetos novos e ideias passam a existir no catálogo antes do PC ficar online.
O Studio atualizado importa seus metadados incrementalmente em `/sync/core/import`.
Não há migração de arquivos, exclusão sincronizada ou renderização remota nesta fase.

API privada (mesma origem do Worker): `POST /api/v1/session` com JSON
`{"password":"<OWNER_PASSWORD>"}`, Origin do Worker, cookie HttpOnly por 24h.
`GET /api/v1/status`, `GET /api/v1/{collection}` (limit/offset) e
`GET /api/v1/{collection}/{id}`: drafts, projects, media, narrations, ideas,
tags, boards e usage. `POST /api/v1/drafts` e `/ideas` criam registros e tarefas.
`PATCH /api/v1/drafts/{id}` requer revisão cloud exata e aceita descrição,
roteiro e narração (os dois últimos somente significado/sample). A edição é
aprovada no Studio. `DELETE /api/v1/session` encerra sessão. Sem CORS ou
interface pública. O OAuth MCP e token de sincronização continuam separados.

## Studio Web / Cloud Assets (0.5.0)

Acesse `/studio` no mesmo domínio do Worker, e entre com a senha do proprietário.
A interface exibe catálogo, rascunhos, seleção de mídias/narração, ideias,
uso e fila. A criação aceita o JSON completo gerado pela skill. Solicitações
de seleção, narração, montagem, renderização e importação exigem confirmação
no PC; o editor de segmentos e a renderização continuam no Studio instalado.
A sessão web não compartilha o token MCP nem grava a senha em localStorage.

### Ativar R2 (opcional)

1. No painel Cloudflare, abra **R2 Object Storage** e crie um bucket privado
   chamado `alem-da-letra-assets`, classe Standard. A ativação da conta pode
   pedir configuração de faturamento; leia os limites antes de confirmar.
2. Não habilite domínio público ou r2.dev.
3. Em Workers & Pages > alem-da-letra-mcp > Bindings, adicione um R2 bucket
   com nome de variável **ASSETS**, selecionando o bucket recém-criado.
4. Para preservar a configuração nos próximos deploys GitHub, acrescente
   `"r2_buckets": [{"binding":"ASSETS","bucket_name":"alem-da-letra-assets"}]`
   ao `wrangler.jsonc` (há um exemplo comentado). Faça deploy.
5. Em `/studio` > Arquivos cloud, confirme que o armazenamento está conectado.

Sem o binding, Studio Web, D1 e MCP continuam operacionais. R2 usa uploads
multipart de 8 MiB, até 300 MiB por arquivo (20 MiB para imagens), com cota
application-level de 1 GiB incluindo pendências. Esta cota reduz consumo mas
não garante custo zero na conta Cloudflare. Arquivo não concluído pode ser
excluído e reenviado; objetos e metadados não são públicos. O envio é
explícito pelo navegador ou Studio local e exige autorização. Capas já
transferidas pelo MCP também ficam no R2 quando conectado; o transporte D1
anterior continua como fallback. A importação do R2 para a biblioteca aceita
MP3/MP4 e capas associadas a rascunhos. WAV pode ser baixado manualmente.

## Arquivos do PC em tempo real (0.6.0)

O Studio Web tem a aba **Arquivos do PC**. Para ativar, atualize o Studio local,
ative a sincronização e selecione **Ativar acesso remoto a arquivos** na
integração MCP. Uma conexão WebSocket de saída autenticada pelo token existente
mantém um canal privado. O binding LOCAL_RELAY é provisionado pelo Wrangler
com uma migration SQLite do Durable Object; nenhum bucket R2 é necessário.
O Durable Object usa WebSocket Hibernation e apenas memória temporária durante
transferências. Não grava bytes de arquivos no Cloudflare. O navegador solicita
o arquivo via sessão autenticada; somente IDs e tipos conhecidos são aceitos.
Streaming de MP4/MP3/JPG, downloads completos e HTTP Range (um intervalo por
requisição) são suportados, até 1 GiB por arquivo e quatro sessões simultâneas.
Quando desativado ou offline, o canal retorna indisponível, sem alterar o
catálogo/metadados. Nenhuma porta de entrada é publicada no PC.
A franquia gratuita dos Workers/Durable Objects é sujeita aos limites do plano.

### Produção remota (0.7)
O Studio PC v5.0.7 / Tauri v6.0.6 declara capacidade `core=3`. No PC, em Criar com IA → Integração ChatGPT/MCP, configure o modo pessoal e a voz/modelo HeyGen (opcionais) e habilite acesso remoto aos arquivos. A autorização continua sendo necessária para baixar mídias; nenhuma postagem social é automática. O modo supervisionado permanece padrão. Tarefas antigas aguardando aprovação local permanecem assim até decisão manual. 
O Studio Web permite baixar mídias autorizadas dos links já cadastrados e verificar a seleção, gerar narração e montagem, editar cortes dos quatro formatos, solicitar uma prévia completa local separada do vídeo final, renderizar e marcar como pronto. As mídias, prévias e resultados ficam no PC, não no D1/R2. A sessão Web autenticada acompanha a fila em intervalos de 5 segundos; progresso numérico só aparece quando o motor reporta medidas reais. Cancelamento disponível para downloads ativos; repetir tarefas falhas requer confirmação (créditos podem ser consumidos). Uma prévia completa usa o mesmo motor de exportação e pode demorar tanto quanto o render final. A revisão fica inválida quando o projeto é alterado.

### Editor Web 0.8.0
O Studio 5.0.8/6.0.7 anuncia `core=4`; edições de legenda são isoladas do protocolo anterior para impedir perda silenciosa dos estilos. Os metadados indicam somente IDs opacos de fontes já vinculadas ao projeto. A reprodução usa o relay autenticado `project_audio`, com suporte a intervalos WAV/MP4, sem R2. O player é individual por corte e permite repetir; o fundo musical pode ser escutado isoladamente. A prévia de estilo é aproximada e a renderização final usa as opções reais do Studio.

### Correção manual de links (0.8.1)
O editor apresenta um campo de URL por faixa, inclusive quando o link original está ausente. O servidor normaliza URLs individuais do YouTube, rejeita outros endereços e exige autorização explícita para o download. O worker local core=5 valida novamente, salva o endereço manual e preserva mídia já vinculada. Workers anteriores não recebem comandos de correção até serem atualizados.

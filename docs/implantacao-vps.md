# Implantação do Chatbot PROCON em VPS

Este guia descreve a arquitetura da versão revisada, o procedimento de implantação proposto e as verificações de aceite da S3-06. A referência desta revisão é o commit `484616f`. Use o commit efetivamente implantado ao preencher o registro de aceite.

## Arquitetura

```mermaid
flowchart TD
    P["Equipe do PROCON"] --> H["Proxy HTTPS"]
    M["WhatsApp Cloud API"] --> H
    H -->|Painel| F["Frontend React estático"]
    H -->|"API e webhook"| B["Backend Node.js e Express"]
    B --> D["PostgreSQL com pgvector"]
    B --> O["Ollama para geração e embeddings"]
    B -->|Envio de mensagens| M
```

O frontend é compilado com Vite. O backend valida as mensagens recebidas da Meta, grava as entradas no PostgreSQL e processa a conversa por workers com filas de entrada e saída. O painel usa sessões mantidas no backend. O PostgreSQL também guarda a agenda, a configuração do fluxo e o índice vetorial, quando carregado.

O proxy e o frontend estático acima representam a topologia proposta para a VPS. No ambiente local versionado, o Vite serve o painel e encaminha `/api` para o backend. O Ollama é configurado por URLs e não está no Compose atual.

## Requisitos e dimensionamento

| Componente | Requisito ou critério para o piloto |
| --- | --- |
| VPS para painel, API e banco | Linux com Docker Engine e Docker Compose. Como ponto de partida para medir um piloto com Ollama externo, considerar 4 vCPUs, 8 GB de RAM e 60 GB de SSD. Esta referência é provisória e carece de teste de carga. |
| Armazenamento | Reservar espaço para banco, crescimento das filas, logs, atualização das imagens e retenção de backups. Manter cópias de recuperação fora do disco ativo da VPS. |
| Ollama | Se ficar na mesma VPS, dimensionar separadamente conforme modelos, janela de contexto e número de requisições concorrentes. Medir RAM ou VRAM e tempo de resposta usando geração e embeddings em conjunto antes de reservar o servidor. |
| Rede e acesso | DNS e HTTPS configurados para o painel e o webhook. O painel pode ficar restrito à equipe. A Meta precisa alcançar a rota pública `/api/webhook`. Manter banco, pgAdmin e Ollama na rede prevista para cada serviço. |
| Validação da capacidade | Registrar CPU e RAM em pico, ocupação de disco, tempo até a primeira resposta, latência no percentil 95 e volume concorrente testado. A equipe define a carga e os limites antes da homologação. |

## Configuração de ambiente

Para desenvolvimento, o [guia de instalação](setup-e-execucao.md#2-preparar-os-dois-arquivos-de-ambiente) detalha `.env` da raiz, usado pelo Compose, e `backend/.env`, carregado pela aplicação e scripts. Em produção, definir a injeção de variáveis na configuração de implantação e guardar os valores confidenciais fora do Git e das imagens.

| Grupo | Variáveis principais |
| --- | --- |
| Banco e Compose local | `DB_USER`, `DB_PASS`, `DB_NAME`, `PANEL_BIND_HOST`. Em produção, fornecer a `DATABASE_URL` adequada ao backend e à execução das migrações. |
| API e painel | `PORT`, `NODE_ENV=production` e `PANEL_ORIGINS` com a origem HTTPS exata do painel. |
| Proteção de dados | `DATA_ENCRYPTION_KEY` e `DATA_LOOKUP_KEY`. Preservar as chaves originais ao migrar uma base existente. |
| WhatsApp | `META_WA_TOKEN`, `META_PHONE_NUMBER_ID`, `META_VERIFY_TOKEN` e `META_APP_SECRET`. Usar credenciais separadas de homologação nos testes. |
| Ollama | `OLLAMA_GENERATE_URL`, `OLLAMA_EMBED_URL`, `OLLAMA_GENERATE_MODEL_NAME` e `OLLAMA_EMBEDDING_MODEL_NAME`. |
| Informações institucionais | Conferir `PROCON_ENDERECO` e `PROCON_HORARIO` antes da publicação. |

## Instalação local e comando Compose

A partir de uma cópia limpa, seguir as seções 1 a 8 do [guia de instalação](setup-e-execucao.md). Ele cobre ambiente, build inicial, início do PostgreSQL, chaves, migrações, conteúdos iniciais e a primeira conta administrativa.

Com os pré-requisitos concluídos e o `compose.dev.yml` criado conforme o guia, na raiz do repositório:

```powershell
docker compose -f docker-compose.yml -f compose.dev.yml config --quiet
docker compose -f docker-compose.yml -f compose.dev.yml up -d
docker compose -f docker-compose.yml -f compose.dev.yml ps
```

`up -d` inicia os serviços em segundo plano. Para verificar se a instalação funciona, confirme a conexão com o PostgreSQL, abra o painel e valide a API e o login:

```powershell
docker compose -f docker-compose.yml -f compose.dev.yml exec postgres sh -c 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
(Invoke-WebRequest http://localhost:3000/health -UseBasicParsing).StatusCode
(Invoke-WebRequest http://localhost:5173 -UseBasicParsing).StatusCode
```

Os dois endereços HTTP devem responder 200. Entre com a conta de teste, confira a agenda e repita com o perfil Atendente para verificar a restrição às áreas administrativas. O endpoint `/health` verifica a resposta da aplicação. O teste da agenda acrescenta uma verificação do fluxo que usa o banco.

## Procedimento de implantação na VPS

1. **Preparar os artefatos.** Gerar o cliente Prisma e compilar o backend com `npm run build`, servindo-o com `npm start`. Compilar o frontend e servir o conteúdo de `dist/` por um servidor HTTP com fallback para `index.html` nas rotas do painel. Preservar o encaminhamento de `/api` para o backend. Definir imagens e configuração de produção separadas do Compose de desenvolvimento.
2. **Revisar o contexto de build e a configuração.** Na versão revisada, o Dockerfile do backend faz `COPY . .` e o diretório não possui `.dockerignore` versionado. Antes de construir uma imagem que possa ser publicada, excluir arquivos de ambiente, chaves e backups do contexto. Injetar os segredos em execução e revisar qualquer imagem construída anteriormente com esses arquivos presentes.
3. **Configurar persistência e recuperação.** Preparar o PostgreSQL com pgvector, armazenamento persistente e backup. Em atualização, registrar a imagem e o commit anteriores e testar a restauração de uma cópia do banco com as chaves correspondentes em ambiente isolado. O plano de retorno precisa considerar mudanças de schema aplicadas pela versão.
4. **Aplicar migrações e preparar a primeira instalação.** Executar `prisma migrate deploy` com a ferramenta incluída na imagem ou tarefa de migração definida pela equipe, usando a conexão do ambiente de destino. Em banco novo, carregar menu e documentos e criar a primeira conta conforme o guia. Se a conversa livre fizer parte do aceite, validar a carga de embeddings em ambiente descartável antes da carga de produção. O importador atual apaga a tabela de conhecimento antes de recarregá-la.
5. **Publicar e testar em homologação.** Com a configuração de produção revisada, validar o Compose e iniciar os serviços. Configurar HTTPS, origem do painel, encaminhamento de `/api` e webhook com preservação do corpo da requisição. Rodar os cenários de aceite abaixo antes de conectar o número e os dados de produção.
6. **Registrar o resultado.** Anotar commit, versão das imagens, data, responsável, ambiente, evidências e resultado. Se algum cenário obrigatório falhar, registrar o impedimento e tratar o retorno conforme o plano de recuperação acordado.

[Docker Compose em produção](https://docs.docker.com/compose/how-tos/production/) · [Contexto de build do Docker](https://docs.docker.com/build/concepts/context/) · [Webhook da Meta no projeto](webhook-meta.md) · [Proteção de dados e retenção](protecao-dados.md)

## Evidências da S3-06

| Verificação | Critério de aceite | Estado nesta revisão |
| --- | --- | --- |
| README e arquitetura | README revisado no repositório e guia acessível por link. | Minutas prontas para revisão. Publicação pendente. |
| Ambiente, Docker e instalação | Instruções seguem os nomes atuais. Compose e override são aceitos pelo CLI. | Configuração validada com valores fictícios no Compose v5.4.0. O CLI exibiu aviso sobre o campo histórico `version`. |
| Instalação a partir de cópia limpa | Banco inicializa, migrações rodam, administrador é criado e painel responde. | Pendente. O daemon do Docker não estava acessível nesta sessão. |
| Perfis e agenda | Administrador acessa a gestão, Atendente opera a agenda e recebe restrição nas áreas administrativas. | Pendente na instalação de aceite. |
| WhatsApp e IA | Conta de teste recebe e responde uma mensagem. Se estiver no escopo, validar também orientação livre com a base vetorial. | Pendente em homologação. |
| VPS e capacidade | HTTPS, persistência, recuperação, recursos e cenários funcionais aprovados no servidor escolhido. | Pendente. Configuração de produção e capacidade seguem para homologação. |

Ao concluir cada teste, registrar **data, commit, ambiente, responsável, resultado e link da evidência** na issue #29. Usar dados fictícios nas capturas e omitir credenciais.

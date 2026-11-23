# Documentação do Chatbot PROCON

Use este índice para localizar instruções de operação, detalhes de implementação e documentos de projeto. Para conhecer o produto e a arquitetura geral, comece pelo [README do repositório](../README.md).

## Instalação, operação e testes

| Documento | O que consultar |
| --- | --- |
| [Instalação, configuração e execução](setup-e-execucao.md) | Primeira instalação, variáveis, Docker Compose, chaves, migrações, manutenção e requisitos de implantação. |
| [Testes e integração contínua](testes-ci.md) | Checagens locais, banco descartável, execução do CI e cobertura por funcionalidade. |
| [Webhook da Meta](webhook-meta.md) | Verificação da rota, configuração da integração e validação de assinatura das entregas. |
| [Mensagens duráveis](mensagens-duraveis.md) | Persistência de entradas e saídas, processamento, retomada e estados que exigem revisão operacional. |

## Painel, agenda e dados

| Documento | O que consultar |
| --- | --- |
| [Autenticação do painel](autenticacao-painel.md) | Primeira conta, perfis, senhas, sessões e gestão de usuários. |
| [Agenda compartilhada](agenda-compartilhada.md) | Capacidade, horários, bloqueios, reservas concorrentes e contratos da agenda. |
| [Proteção e minimização de dados](protecao-dados.md) | Armazenamento, chaves, migração, uso de dados em IA e retenção. |
| [Eventos e indicadores](eventos-analytics.md) | Eventos operacionais usados nos indicadores do painel. |
| [Design do painel](design-painel.md) e [Tailwind no frontend](tailwind-frontend.md) | Organização das telas e convenções de interface. |

## Conversa e orientações

| Tema | Referências |
| --- | --- |
| Fluxo da conversa | [Estados da conversa](estados-conversa.md) e [fluxo de mensagens pelo webhook](../backend/docs/rag/01-fluxo-mensagens-webhook.md). |
| Recuperação de conhecimento e IA | [Documentação do RAG](../backend/docs/rag/README.md), com pipeline, prompts, integrações e avaliação. |
| Base e regras de orientação | [Base auxiliar jurídica](base-auxiliar-juridica.md), [integração das regras](integracao-regras-juridicas.md), [calibração das regras](calibracao-regras-juridicas.md), [barreiras jurídicas](barreiras-juridicas.md) e [controles de conteúdo](controles-conteudo-orientacoes.md). |
| Auditorias e registros de avaliação | [Auditoria das orientações](auditoria-seguranca-juridica.md), [validação ampliada](validacao-ampliada-etapa4.md), [validação da fusão Gemma](validacao-fusao-gemma.md) e [validação das regras de 17/11/2026](validacao-regras-juridicas-2026-11-17.md). |

## Planejamento e documentação acadêmica

| Documento | Tema |
| --- | --- |
| [Planejamento do atendimento humano](planejamento/atendimento-humano.md) | Contexto e planejamento da transferência de conversas para a equipe. |
| [Roadmap detalhado](../documentation/00_Roadmap_Detalhado_ChatbotPROCON.pdf) | Cronograma e etapas planejadas. |
| [Especificação de requisitos](../documentation/01_Especificacao_Requisitos_ChatbotPROCON.docx) | Requisitos do produto. |
| [Arquitetura e modelagem UML](../documentation/02_Arquitetura_Modelagem_UML_ChatbotPROCON.docx) | Modelos e decisões de arquitetura da documentação acadêmica. |
| [Plano de implementação e testes](../documentation/03_Plano_Implementacao_Testes_ChatbotPROCON.docx) | Estratégia de implementação e verificação. |
| [Manuais de manutenção](../documentation/04_Manuais_Manutencao_ChatbotPROCON.docx) | Referências acadêmicas para manutenção. |

Os documentos acadêmicos e os registros de validação refletem as etapas em que foram produzidos. Para instalar ou operar a versão atual, use o [guia de instalação](setup-e-execucao.md) e confira os comandos e configurações versionados.

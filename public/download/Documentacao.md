# Toolkit Digital Estratég.IA Pública

**Versão digital 1.1.0 · 14 de dezembro de 2026**

Caixa de ferramentas para construção de Estratégia de Inteligência Artificial para Organizações Públicas. Este documento permite manter, testar e continuar o projeto com acesso ao código e aos materiais. O roteiro serve tanto para uma pessoa explorando possibilidades quanto para uma equipe consolidando decisões de uma oficina.

[Aplicação no GPT Sites](https://toolkit-estrategia-publica.conexinovapub.chatgpt.site/) · [Distribuição com o código e os materiais](https://toolkit-estrategia-publica.conexinovapub.chatgpt.site/download/codigo.zip) · [Repositório oficial no GitHub](https://github.com/QuadraturDKreis/toolkit-digital-estrategia-publica) · [Formulário da coleção original](https://form.typeform.com/to/ff8xbp1p)

## Como utilizar

1. Na visão geral, consulte as nove etapas ou filtre por direção estratégica, implementação e governança e riscos. Os números identificam a ordem proposta pela metodologia. As etapas permanecem acessíveis em qualquer ordem.
2. Abra uma etapa. Em **Sobre a etapa**, leia a pergunta de trabalho, sua finalidade e como conduzi-la. Em **Canvas em PDF**, visualize e baixe a ferramenta. O **Guia de facilitação** e o **Prompt** têm abas próprias.
3. Em **Preencher canvas**, escolha o modo de acesso e declare ciência do aviso correspondente. Quem recusa pode baixar os canvases, obter a coleção completa pelo formulário ou baixar o código. Consultar a metodologia não requer aceite.
4. Use **Adicionar** para criar novas linhas e fichas. Em Futuros, cadastre indicadores antes ou depois de esboçar os objetivos. Ao retornar ao OKR, eles estarão disponíveis para seleção. Os links de origem nos campos ajudam a completar esses dados.
5. Em **Pendências**, filtre por gravidade, leia a correção e use **Ir ao campo**. Em **Meu rascunho**, consulte os dados, os vínculos, as fichas, as lacunas e o progresso. O rascunho pode ser renomeado e exportado a qualquer momento, inclusive incompleto.
6. Para uma auditoria com IA, verifique se a organização autoriza o compartilhamento, baixe PDF ou DOCX, copie o prompt, cole-o na ferramenta autorizada e anexe o arquivo. A equipe avalia os achados e decide o que corrigir. O toolkit não envia os documentos nem recebe a resposta da IA.

## Reunião simulada de governança

Na página inicial, escolha **Praticar uma decisão de governança**. Nos Canvases 4 (Projeto), 5 (Modelo de execução), 6 (Ciclo de vida) e 7 (Governança), o comando **Entender esta decisão** abre a mesma atividade sobre o campo de trabalho. O foco volta ao comando de origem ao fechar a janela. O rascunho continua disponível e o participante pode retomar o passo da reunião enquanto permanecer na aba.

O caso fictício **Quem decide se o piloto pode avançar?** foi adaptado da seção 10.3 de *Aprender, desenvolver projetos e simular decisões*, referência educacional da Rede. A competência exercitada é sustentar a recomendação de executar, pausar ou adiar um piloto de IA com evidências sobre o serviço público e suas condições de governança.

1. **Ouvir as áreas.** A equipe fictícia de Vila das Pontes só pode testar um dos dois serviços. Atendimento descreve volumes e consequências de erros, tecnologia delimita dados e capacidade, governança descreve revisão humana e condição de parada. Cada fala tem áudio em português e transcrição integral. O exemplo distingue um indicador de atividade de um indicador de resultado.
2. **Comparar cenários.** Monte as duas propostas escolhendo objetivo, responsável, dados, risco, controle, indicador e condição de interrupção. As pistas podem ser consultadas em sequência. Os sete vínculos de cada serviço podem ser revistos individualmente.
3. **Deliberar.** Escolha entre testar licenças em ambiente isolado, priorizar benefícios para início imediato ou adiar ambos. Registre a justificativa, quem decide sobre continuidade e as duas providências. Priorizar um serviço na agenda pública e autorizá-lo a iniciar um teste são decisões distintas.
4. **Revisar a minuta.** O parecer indica os vínculos sustentados, as lacunas e a providência para cada serviço. Autorizar o teste isolado de licenças e adiar ambos podem ser respostas fundamentadas. Aumentar a capacidade computacional não resolve a falta de autorização, medição inicial e revisão humana em benefícios. A minuta pode ser lida, copiada ou baixada como TXT, mesmo incompleta. As referências aos canvases orientam a aplicação posterior.
5. **Aplicar em outro caso.** Um hospital muda o formulário, os erros dobram e o limite de interrupção é atingido. Cada alternativa tem devolutiva própria e admite nova tentativa. Para aplicar a lição na organização, a equipe registra quem executa no Canvas 5, quais evidências e limites regem as fases no 6 e quem delibera no 7.

### Épicos, histórias de usuário e critérios de aceite

| Épico | História de usuário | Critério de aceite |
| --- | --- | --- |
| Orientação durante o projeto | Como pessoa que preenche o plano, quero praticar uma decisão difícil e retornar à mesma ficha. | Modal contextual, foco devolvido ao botão, conteúdo e endereço do editor preservados. |
| Comparação de iniciativas | Como integrante da área finalística, quero distinguir volume, resultado e dano ao cidadão antes de justificar a prioridade. | Duas propostas editáveis, sete vínculos por serviço, evidência e devolutiva em cada vínculo. |
| Responsabilidade pelo ciclo de vida | Como integrante do comitê, quero distinguir quem conduz o teste de quem autoriza a continuidade. | A regra considera justificativa, instância e providência para os dois serviços. Aceita adiamento com encaminhamentos. |
| Facilitação e transferência | Como facilitadora, quero discutir a minuta e propor um novo caso para verificar a aplicação da regra. | Minuta legível e exportável, caso independente, retorno específico para cada alternativa e repetição livre. |
| Acesso e privacidade | Como visitante, quero usar o caso sem cadastro e sem inserir informações institucionais. | Escolhas fechadas em memória, três arquivos de áudio locais com texto equivalente, cópia local utilizável sem serviços externos. |

### Implementação, privacidade e continuidade

O catálogo, os relatos, as alternativas e a função pura de avaliação estão em `public/governance-case.js`. A janela, a navegação, a retomada em memória e a minuta estão em `public/governance.js`. Os três MP3 em `public/material/reuniao/` foram preparados antes da publicação com a voz pt_BR-faber-medium do Piper (base de voz indicada como CC0 na ficha do modelo). O texto do caso é a fonte editorial da transcrição. Nenhuma voz, microfone, transcrição ou chamada de IA é acionada para interpretar as respostas.

A atividade usa apenas alternativas fictícias. O servidor entrega os arquivos estáticos. A aplicação não grava as escolhas, tentativas ou justificativas em conta, armazenamento do navegador, analytics ou banco. A retomada vale na aba atual. Recarregar, fechar ou encerrar o preenchimento descarta o exercício. Uma minuta exportada fica no dispositivo. Não há migração de dados, certificação, nota individual ou alteração no percentual de conclusão da estratégia.

Para desativar as entradas em uma instalação própria, altere `meetingEnabled` em `public/shared.js`, gere novamente a página inicial, o pacote e o build. A aplicação de estratégia usa o mesmo contrato de dados v1. O arquivo `tests/governance.test.mjs` cobre os caminhos de decisão, os vínculos incorretos e ausentes e a minuta parcial. Na manutenção do conteúdo, revise os relatos, a transcrição e o MP3 juntos, confira os números e valide o parecer antes de republicar.

## Origem, escopo e autoria

A digitalização parte do pacote de canvas v1.0 de novembro de 2025, do Guia de Facilitação v1.6 de 22/11/2025 e da Biblioteca de Prompts v1.5 de 21/11/2025. A versão digital preserva os nove instrumentos e acrescenta edição, rastreabilidade, verificações e consolidação de um rascunho. O Public Service Innovation Booster da OCDE inspirou a apresentação por etapa, com pergunta, finalidade e ferramenta. O conteúdo metodológico é da Rede.

Toolkits e ferramentas criadas por Rodrigo Narcizo para a rede Conexão Inovação Pública. Contato: rede@conexaoinovacaopublica.org. As ferramentas deste toolkit foram utilizadas no evento Estratég.IA Thon! promovido pela rede Conexão Inovação Pública em novembro de 2025.

[Materiais originais no Drive](https://drive.google.com/drive/folders/1PbFZNGGOCmY8e-LJUAR9Y81evLCR-Nal) · [Public Service Innovation Booster](https://oecd-public-service-innovation-b.gitbook.io/publicservicebooster) · [Licença dos materiais CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br)

## Canvases e vínculos

| Canvas | O que a equipe registra | Vínculos e decisões digitais |
| --- | --- | --- |
| 1. Propósito e visão | Impactos, contribuições, reconhecimento, horizonte, alinhamentos e comprovação | A declaração de missão combina contribuição e impacto. A visão combina organização, reconhecimento e prazo. A visão é exibida nas etapas que a utilizam. |
| 2. Futuros | Ano, análise PESTAL, antifuturo, jornada, características desejáveis e indicadores de resultado | Cada evento aponta para características do antifuturo. O indicador pode comprovar vários futuros. Futuro e indicador têm identidades próprias. Eventos seguem para a análise de riscos. |
| 3. OKRs estratégicos | Uma ficha por objetivo, características desejáveis, mudança, alinhamento, prazo, fórmula/fonte de indicadores e KRs | As listas provêm do Canvas 2. Cada KR seleciona um indicador e registra direção, valor de linha de base e meta. O prazo é do objetivo. |
| 4. Projeto estratégico | Uma ficha por projeto, relevância, descrição, produto, entregas, atividades, prazos, partes interessadas, premissas, restrições e riscos | Relevância estratégica exige um ou mais OKRs. Os KRs disponíveis para impacto pertencem a esses OKRs. O indicador vem do KR selecionado. Um projeto incompleto pode ser salvo. |
| 5. Modelo operativo · modelo de execução | Modelo centralizado, descentralizado ou híbrido, justificativa, organização da equipe, competências e recursos | Os campos de equipe específica dependem do modelo. A decisão alimenta os Canvases 6 e 7. |
| 6. Modelo operativo · ciclo de vida | Admissão, design, piloto, implementação, monitoramento e encerramento | Cada fase tem ações, envolvidos/papéis, critérios de decisão e evidências. Recupera o modelo de execução e objetivos já definidos. O preenchimento pode começar antes do Canvas 5. |
| 7. Governança | Instância, composição, papéis, decisões, relações, competências e rotinas de monitoramento, avaliação e revisão | Exibe o modelo de execução escolhido. As funções podem ser descritas por cargo ou unidade. |
| 8. Matriz de riscos | Níveis e critérios de probabilidade e severidade, usos proibidos, rotinas de gestão e combinações opcionais de níveis | A instituição define as escalas. Quando configura um par probabilidade × severidade, a ficha de risco recupera a classificação correspondente. |
| 9. Gerenciamento de riscos | Uma ficha por evento, classificação, notícia, justificativas, causas e efeitos, prevenção, mitigação e papéis RACI | Seleciona eventos do Canvas 2 ou 4 e níveis do Canvas 8. Também admite um evento novo. Se a matriz não traz a combinação selecionada, a equipe registra a avaliação. |

As telas dos Canvases 5 e 6 têm endereços, formulários, progresso, PDF, facilitação e prompt próprios. O usuário também pode consultar a orientação e o prompt combinados do acervo original. Em Riscos, os dois canvases usam as partes correspondentes da oficina original. As adaptações para a divisão do modelo operativo estão identificadas.

## Progresso, pendências e rascunho

A avaliação acontece no navegador. Cada campo solicitado e aplicável entra no denominador do canvas. Campos derivados são resolvidos na exibição. Campos opcionais em branco e perguntas fora do modelo escolhido ficam fora da cobrança. Ao iniciar uma linha repetível, passam a valer os campos dessa linha. Uma etapa inteira vazia gera um único aviso inicial. Uma ficha adicional em branco em etapa já iniciada recebe aviso de baixa gravidade.

Cada canvas tem o mesmo peso na média geral. A faixa é de 0% a 100%. Uma etapa inicia como **A iniciar**, passa para **Em andamento** e só chega a **Concluído** ao atender às verificações. Com falhas de consistência, a pontuação da etapa é limitada a 99%. A conclusão dos nove canvases leva o total a 100%. Esse percentual mede preenchimento e consistência verificáveis por código. Avaliar a qualidade de uma justificativa exige leitura.

| Gravidade | Exemplo | Ação esperada |
| --- | --- | --- |
| Alta | Objetivo sem KR, KR sem indicador, meta sem linha de base medida, projeto sem OKR ou vínculo cuja origem foi excluída | Selecionar a origem, completar a medição ou corrigir a relação. Zero é aceito como linha de base medida. Um marcador de valor desconhecido continua pendente. |
| Média | Futuro sem indicador, ausência de fórmula ou fonte do indicador do KR, ou canvas ainda não iniciado | Incluir a medida ou o elemento da metodologia no campo indicado. |
| Baixa | Alinhamento da visão em branco ou ficha extra vazia | Registrar a relação ou remover a ficha vazia, conforme o caso. |

A regra de direção compara números simples com unidades equivalentes ao aumentar ou reduzir. A auditoria externa pode investigar unidades, fórmulas, prazos complexos e coerência substantiva com evidência do documento. O relatório sinaliza eventos mapeados sem ficha e, nas fichas abertas, verifica o tratamento. Os atalhos para revisar a origem, as seleções inválidas e a criação de fichas de risco vinculadas evitam transcrição manual.

O PDF e o DOCX são gerados no dispositivo a partir da mesma estrutura textual da prévia. Incluem títulos, seções, valores resolvidos, referências às fichas de origem e pendências identificadas. Valores vazios, opcionais e dados provenientes de outro canvas recebem tratamentos distintos. O DOCX usa texto e estilos editáveis. A paginação pode variar entre Word, LibreOffice e PDF. Os documentos exportados constituem uma fotografia da versão no navegador e podem ser guardados pela equipe. O aplicativo não reimporta edições feitas no Word ou no PDF.

## Acesso e proteção de dados

| Modalidade | Conteúdo e retenção | Como encerrar |
| --- | --- | --- |
| Acesso livre | Campos e vínculos somente na memória do documento aberto no navegador. Não há envio de estratégias ao servidor. Recarregar ou fechar descarta o conteúdo. | Exportar antes de fechar ou usar **Encerrar preenchimento** no rascunho. |
| Conta | ChatGPT Sites autentica o visitante. O Google é oferecido dentro do fluxo de acesso do ChatGPT, conforme o tipo de conta. O banco D1 desta aplicação guarda a estratégia, o identificador do titular, revisão, data de alteração, versão e data da ciência. | A conta permite reabrir e excluir estratégias individualmente. Encerrar a sessão de preenchimento não apaga uma estratégia já gravada. |
| Instalação local do ZIP | A cópia distribuída funciona por servidor HTTP local. Editor, aviso de ciência local, PDF, DOCX, fontes, prompts e formulários de canvas ficam disponíveis sem Internet. | Desligar o servidor e seguir as regras da instituição para os documentos exportados. Formulário externo e IA externa precisam de conexão. |

A hospedagem da edição online é fornecida pela OpenAI e seus prestadores. O país físico dos dados deste Site não foi confirmado. O aviso informa a finalidade operacional, a possibilidade de tratamento fora do Brasil, o acesso administrativo e os registros técnicos. O toolkit lê somente o identificador de autenticação. A interface recebe um pseudônimo específico do site. Usa-se armazenamento local apenas para a preferência de tema. O navegador pode guardar na sessão um identificador de estratégia da conta para retomada e a versão de ciência para a transição de login. Esses marcadores não contêm os campos do rascunho.

O toolkit não possui chave nem chamadas a modelos generativos. Colar o conteúdo em uma conversa ou pedir ao ChatGPT que o recupere é uma ação distinta do preenchimento. Em contas pessoais, as conversas podem ser usadas para melhoria de modelos conforme o controle **Melhorar o modelo para todos**. Business, Enterprise e Edu não usam essas conversas dessa maneira por padrão. Para outros provedores, valem os termos do serviço escolhido. O aviso orienta evitar dados pessoais sensíveis, informações sigilosas, dados de saúde protegidos e dados de cartão. A ciência do participante não substitui base legal, autorização ou políticas da instituição. A Rede atende pelo e-mail informado nos créditos.

[Termos do ChatGPT Sites](https://openai.com/policies/chatgpt-sites-terms/) · [Dados e treinamento](https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites) · [Proteção de dados](https://help.openai.com/en/articles/20001340-complying-with-data-protection-laws-for-chatgpt-sites) · [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)

## Arquitetura e contrato

A página hospedada usa Vinext e um Worker do GPT Sites. O navegador executa módulos JavaScript locais para a experiência interativa. O servidor só participa da autenticação e da persistência na modalidade com conta. Nenhuma integração a aplicativos de visitantes é necessária. O sistema identifica um registro por UUID. Links apontam para IDs, não para os textos que podem ser renomeados. A estratégia persistida contém `version: 1` e a coleção `stages` com listas de fichas dos nove canvases. Grupos repetíveis dentro das fichas também têm IDs. Ao excluir uma origem, referências pendentes continuam detectáveis e podem ser corrigidas.

| Método e rota | Função | Garantias |
| --- | --- | --- |
| GET /api/session | Informa se há identidade para este Site | Resposta privada e sem cache de aplicação. |
| GET /api/strategies | Lista estratégias do usuário | Consulta condicionada ao titular. |
| POST /api/strategies | Cria o registro e guarda a ciência | Identidade, versão vigente do aviso, origem da requisição, título e corpo limitados. O servidor aceita UUID fornecido pelo cliente para repetição idempotente da mesma criação. |
| GET /api/strategies/{id} | Reabre título, conteúdo e revisão | Titular e ID fazem parte da mesma consulta. |
| PUT /api/strategies/{id} | Salva a revisão do formulário | Escrita condicional pelo número da revisão. Em conflito, o usuário pode preservar seu rascunho em uma cópia ou reabrir a outra versão. |
| DELETE /api/strategies/{id} | Exclui estratégia após confirmação | Exige titular e revisão atual. |

O salvamento automático agrupa alterações próximas, informa o estado e oferece retentativa quando falha. A API limita o título a 240 caracteres e a requisição a 512 KiB. A abertura descarta respostas antigas em caso de troca rápida entre estratégias. Respostas ilegíveis são tratadas como falha. A criação reconcilia transmissões com resultado incerto por UUID para evitar duplicatas. Ao trocar uma sessão temporária por outra estratégia ou sair da conta, a interface pede confirmação de descarte. Em caso de erro de rede ou de excedente, o conteúdo segue na aba para exportação. Em servidor fora do GPT Sites, o modo hospedado exige um gateway confiável que valide identidade. Para uso local siga o README.

### Segurança e privacidade da versão 1.0.4

A API exige identidade do gateway e um marcador da conta esperada pela aba em todas as operações de estratégia. A escrita exige aceite de 6 de dezembro de 2026. O acesso com conta renova a verificação ao retornar do segundo plano. A validação dos dados utiliza os descritores dos nove canvases. A migração adicional cria a tabela de contadores por minuto. A próxima tentativa válida de gravação após a virada do minuto remove registros vencidos. A parte hospedada usa restrições de script, origem e recursos no navegador.

Cada conta pode guardar até 50 estratégias e iniciar até 120 gravações válidas por minuto. Estratégias existentes, a leitura, a exportação e a exclusão continuam disponíveis ao atingir um limite. A edição livre continua em memória. Dados fictícios serviram para testar a mudança de titular, as cotas, o descarte e os fluxos de criação e exportação.

[Relatório técnico da versão, evidências e limites](https://github.com/QuadraturDKreis/toolkit-digital-estrategia-publica/blob/main/docs/Revisao_Seguranca_Privacidade_1.0.4.md)

## Mapa do código

| Arquivos | Responsabilidade |
| --- | --- |
| `app/`, `worker/`, `db/`, `drizzle/` | Entrada hospedada, autenticação, rotas protegidas, persistência e migração. |
| `public/toolkit.js`, `home.js`, `shared.js`, `toolkit.css` | Navegação, dados da aba, modos de acesso, listagem, visual e coordenação do salvamento. |
| `public/model.js`, `editor.js`, `reviews.js` | Descritores de campos, fichas e grupos, regras, editor com links e telas do rascunho e pendências. |
| `public/access.js`, `access.css` | Aviso versionado, escolha do modo, aceite e alternativas para a recusa. |
| `public/stage.js`, `public/material/` | Descrição, guia, canvas digitalizável, PDF de impressão, miniaturas e prompts por etapa. |
| `public/export.js`, `public/vendor/` | Documento de saída compartilhado e geração local em formatos PDF e OOXML. |
| `scripts/create-shell.mjs`, `public/offline.html`, `scripts/package-source.py` | Página inicial, cópia para servidor local e pacote distribuível com recursos. |
| `tests/model.test.mjs`, `db/tests/strategies.test.mjs` | Regressões de regras e acesso ao armazenamento. |

## Requisitos não funcionais e verificação

- **Privacidade e independência de IA.** Nenhum preenchimento anônimo persiste no banco. Acesso protegido e ciência versionada antes da gravação. Arquivos, fontes e bibliotecas de exportação locais à aplicação.
- **Consistência e isolamento.** Atualizações usam revisão condicional e escopo do titular. Campos referenciados se atualizam por ID. Dados do usuário são escapados ao gerar HTML. Consultas ao banco são parametrizadas.
- **Acessibilidade.** Idioma pt-BR, controles com nome, navegação por teclado, foco visível, contraste claro/escuro, suporte a movimento reduzido e destino de pendência focável. A verificação executada não é certificação formal de acessibilidade.
- **Portabilidade.** Layout responsivo, formatos de arquivo interoperáveis, rascunho consultável e editável com ferramentas locais. A instalação estática requer um servidor local para servir os módulos JavaScript. O README inclui o comando para Windows, macOS e Linux.
- **Economia de recursos.** Sem consumo de tokens de API dos participantes. Hospedagem, tráfego e armazenamento seguem as condições do GPT Sites. Os PDFs e as bibliotecas de exportação são servidos como arquivos estáticos.
- **Manutenção.** Separação entre material pedagógico, modelo de dados, regras, renderização e persistência. O pacote gerado exclui segredos, estado do banco, caches e a identidade do projeto de hospedagem.

Comandos para uma manutenção em checkout configurado:

```sh
npm ci
node scripts/create-shell.mjs
node --test tests/*.mjs db/tests/*.mjs
python3 scripts/package-source.py
npm run build
```

Na edição 1.0 foram exercitados a passagem de 0 a 100%, a renovação de nomes na origem, a exclusão com vínculo, vários OKRs no mesmo projeto, meta sem baseline, baseline zero, ficha de risco vinculada e matriz parametrizada. Foram verificados isolamento entre titulares, conflito de revisão, exclusão individual e aceite. Os nove editores e as opções de guia/prompt foram verificados. No navegador, uma sessão livre com conteúdo fictício exibiu a declaração composta, atualizou o progresso, abriu a prévia e iniciou downloads reais de PDF e DOCX. Exportações com múltiplas fichas, texto longo e acentos foram abertas e verificadas, inclusive em LibreOffice. A migração local criou a tabela e o índice. Login interativo de um participante externo real e homologação com um órgão público ficam para teste em contexto de uso.

### Verificação da edição 1.1.0

Passaram 17 testes de regras, persistência, titularidade e segurança, incluindo quatro testes da reunião. A checagem TypeScript passou. Em Chromium, a cópia local abriu a reunião, carregou o áudio, comparou as propostas, aceitou o adiamento fundamentado, exportou o TXT e permitiu refazer a aplicação em outro caso. Foram verificados os quatro pontos de entrada, o retorno do foco por Escape, a conservação de um campo já editado no Canvas 5, o progresso inicial de 0% após praticar e a apresentação em tela de 375 px com alternância de tema. O exercício local não fez requisições de API. Estes ensaios cobrem o funcionamento; a validação da aprendizagem com participantes permanece no backlog.

## Histórico, decisões e backlog

**1.1.0 · reunião simulada de governança.** A atividade opcional acrescenta relatos em áudio e texto, comparação de dois pilotos, deliberação por evidências, minuta e aplicação em outro caso. A entrega inclui as regras locais, arquivos de áudio e testes na distribuição pública.

**1.0.4 · segurança e proteção de dados.** Corrigidas a troca de conta em abas abertas, a exposição desnecessária de dados de identidade e a validação das fichas. Introduzidos limites de uso e proteções de navegador. Atualizados o aviso de privacidade e a cadeia de compilação. O relatório técnico acompanha o código.

**1.0.3 · marca completa da Rede.** A abertura usa a versão branca com o símbolo circular e o nome Conexão Inovação Pública, preservando a proporção original tanto na página publicada quanto na edição local.

**1.0.2 · símbolo da Rede na página inicial.** A abertura apresenta o símbolo oficial branco da Rede Conexão Inovação Pública sobre o fundo roxo, com dimensionamento responsivo. A edição local inclui a mesma alteração.

**1.0.1 · acesso ao código.** O rodapé e a tela de alternativas após a recusa do aviso mostram o repositório oficial ao lado do download do ZIP. A publicação de cada versão inclui a sincronização do código e da documentação na branch `main` do GitHub e a conferência dos arquivos no commit remoto.

**1.0.0 · primeira edição digital.** Nove etapas navegáveis, divisão explícita do Modelo Operativo, guias específicos, prompts originais e adaptações identificadas, fichas repetíveis, transposição por ID, estados de progresso, relatório de pendências, exportação editável e prompt de auditoria. Inclui consentimento prévio, modos temporário e persistente, múltiplas estratégias por conta, tema claro/escuro, código distribuível e documentação integral. A UX reaproveita padrões do Oficina Pública e dos simuladores de OKRs da Rede para escolha de acesso, links de pendências e rascunho de trabalho.

| Prioridade de acompanhamento | Item | Critério de verificação |
| --- | --- | --- |
| Manutenção de segurança | Repetir a auditoria de dependências e os testes de titularidade a cada atualização | Registrar a data, as versões verificadas e os testes no relatório da entrega. |
| Próxima homologação | Testar fluxo de login com contas pessoais externas, inclusive Google, e reabertura por outro dispositivo | Somente o titular reabre as duas estratégias criadas para teste. |
| Homologação pedagógica | Observar em oficina se as pessoas conseguem explicar quem executa o piloto e quem autoriza retomá-lo | Usar um novo cenário e recolher comentários voluntários. Não há telemetria individual na ferramenta. |
| Próxima oficina | Observar aplicação dos pesos e das gravidades com facilitadores da Rede | Revisar exemplos nos quais o alerta não orientou claramente a decisão. |
| Manutenção | Rever as informações de privacidade quando mudarem as condições da hospedagem ou do projeto | Publicar aviso atualizado com versão e refletir mudanças no aceite da API. |
| Manutenção | Sincronizar cada versão também no GitHub do autor | A cópia pública e o ZIP devem corresponder à mesma versão documentada. |
| Evolução sob demanda | Avaliar novos pedidos de portabilidade ou colaboração simultânea | Validar a necessidade em oficinas antes de ampliar os dados tratados. |

### Continuidade entre conversas

Abra a última documentação e o pacote da mesma versão. Leia a tabela de vínculos antes de editar os descritores. Para alterar uma relação, ajuste a regra, um exemplo de regressão e a renderização de referência no documento exportado. Preserve a compatibilidade com as fichas anteriores. A cada versão com alteração de código, acrescente a fotografia completa em Markdown ao histórico, atualize a versão para download, registre os testes, regenere o ZIP e publique os mesmos fontes no Site e no repositório oficial do GitHub. Confira o conteúdo no commit remoto antes de anunciar a conclusão da versão.

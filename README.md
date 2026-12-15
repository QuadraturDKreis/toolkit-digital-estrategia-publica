# Toolkit Digital Estratég.IA Pública

Caixa de ferramentas para construção de Estratégia de Inteligência Artificial para Organizações Públicas. O toolkit reúne nove etapas com canvas, orientações para facilitação, prompts copiáveis e um editor para montar a estratégia. Os vínculos, o progresso e as verificações de pendências são calculados por código no navegador. Os participantes podem gerar arquivos PDF e DOCX sem usar uma API de IA.

A versão 3.0.0 inclui trilha de nove aulas com áudio, exemplo completo de Vila das Pontes, simulador, caderno, versões, mapa e oficinas com conta. A emissão de certificados aguarda homologação da Rede. [Manual e critérios da versão](docs/versoes/3.0.0.md).

A página inicial também oferece a reunião simulada **Quem decide se o piloto pode avançar?**. A atividade usa três relatos em áudio e texto, dois cenários de triagem e uma minuta exportável. Nos Canvases 4 a 7, escolha **Entender esta decisão** para praticar durante o trabalho.

## Usar a cópia em seu computador

1. Extraia todo o arquivo `codigo.zip` para uma pasta.
2. Abra um terminal nessa pasta. Com Python 3 instalado, execute o comando abaixo. O endereço de escuta limita o acesso ao seu computador.

   ```sh
   python3 -m http.server 8000 --bind 127.0.0.1 --directory public
   ```

   No Windows, se o comando instalado for `py`, use `py -m http.server 8000 --bind 127.0.0.1 --directory public`.

3. No navegador, abra [o toolkit local](http://127.0.0.1:8000/offline.html). Mantenha o terminal aberto enquanto usa a ferramenta. Para encerrar o servidor, pressione <kbd>Ctrl</kbd> + <kbd>C</kbd>.

O preenchimento temporário mantém o texto na memória da aba e perde os dados ao recarregar ou fechar a página. Exporte a estratégia antes de sair. Fontes, ícones, guias, PDFs, prompts e bibliotecas de exportação acompanham o pacote. O servidor HTTP local fornece os arquivos ao navegador mesmo sem Internet. Serviços externos, como o formulário de materiais e uma IA na qual você escolha colar um prompt, precisam da sua própria conexão.

A versão publicada no ChatGPT Sites oferece autenticação e banco de dados para salvar mais de uma estratégia. A cópia servida pelo Python funciona em modo local. Uma instituição que implantar sua própria versão hospedada deve configurar seu provedor de autenticação e armazenamento, revisar o aviso de privacidade para refletir o ambiente e definir quem atenderá às solicitações dos titulares.

## Encontrar materiais e orientações

| Caminho no pacote | Conteúdo |
| --- | --- |
| `public/material/canvases.pdf` | Documento integral de 11 páginas do toolkit de canvas. |
| `public/material/canvas-1.pdf` a `canvas-9.pdf` | Ferramentas individuais para abrir e imprimir. |
| `public/material/guia-1.pdf` a `guia-9.pdf` | Guias por etapa. O trecho original do modelo operativo também está em `guia-modelo-operativo.pdf`. |
| `public/material/stages.json` | Explicações e biblioteca de prompts, disponíveis na interface de cada etapa. |
| `public/material/auditoria.txt` | Prompt para revisar externamente as evidências e pendências da estratégia. |
| `public/download/Documentacao.md` | Documentação da versão, requisitos, decisões, histórico e backlog. |

O formulário da Rede dá acesso ao conjunto de materiais para facilitação. [Acessar o formulário](https://form.typeform.com/to/ff8xbp1p)

## Revisão de segurança e proteção de dados

Consulte os controles implementados, os resultados dos testes e os limites da verificação no [relatório da versão 1.0.4](docs/Revisao_Seguranca_Privacidade_1.0.4.md).

## Código, manutenção e publicação

O [repositório oficial](https://github.com/QuadraturDKreis/toolkit-digital-estrategia-publica) reúne o código e a documentação de cada versão publicada. Consulte o [histórico de versões](docs/versoes/) para acompanhar as mudanças.

O diretório `public/` contém a aplicação de navegador, os materiais e as bibliotecas utilizadas. `app/` e `worker/` contêm a página hospedada e as rotas de sessão e de estratégias. `db/` e `drizzle/` definem o controle de acesso, a persistência e as migrações do banco D1. O ZIP contém as fontes do projeto. Cada instalação hospedada precisa de sua própria identidade do Sites.

Para trabalhar na aplicação hospedada, use Node.js na versão indicada em `package.json`. Instale as dependências travadas pelo projeto com `npm ci`, gere a página de entrada e a cópia local com `node scripts/create-shell.mjs` e compile com `npm run build`. A configuração de exemplo em `.openai/hosting.json` declara o vínculo `DB`. Ao publicar pelo ChatGPT Sites, associe o projeto a um Site seu e aplique as migrações na sua instância. A autenticação real é fornecida pelo Sites. O servidor HTTP estático não cria contas nem bancos.

Ao alterar o projeto, atualize a documentação da versão, as mudanças e o backlog. Gere novamente o pacote com Python 3.9 ou superior, a partir da raiz:

```sh
python3 scripts/package-source.py
```

O script grava `public/download/codigo.zip`. O comando `python3 scripts/package-source.py --estimate` verifica o tamanho sem escrever o ZIP. Para habilitar o link “Baixar código-fonte” também na cópia local, execute o empacotador ou copie o ZIP recebido para `public/download/codigo.zip`.

## Autoria e licenças

Toolkits e ferramentas criadas por Rodrigo Narcizo para a Rede Conexão Inovação Pública. As ferramentas foram utilizadas no evento Estratég.IA Thon!, promovido pela Rede em novembro de 2025. Contato: [rede@conexaoinovacaopublica.org](mailto:rede@conexaoinovacaopublica.org).

Os canvas originais, o guia de facilitação v1.6 e a biblioteca de prompts v1.5 declaram a licença **Creative Commons Atribuição–NãoComercial–CompartilhaIgual 4.0 Internacional**. Preserve os créditos de Rodrigo Mota Narcizo e da Rede, identifique adaptações e observe as condições de uso não comercial e compartilhamento pela mesma licença. A edição digital apresenta os materiais por etapa, com vínculos, verificação de pendências e auditoria específicos da aplicação. [Texto da licença CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br)

A distribuição fornece o código-fonte para inspeção e execução local. O titular não indicou uma licença de software geral para o código próprio ou uma licença de marca para os logotipos. Consulte a Rede caso precise de autorização para outro uso. As fontes tipográficas, os ícones e as bibliotecas de terceiros conservam as licenças que acompanham os arquivos em `public/ui/`, `public/vendor/`, `vendor/` e `scripts/vite/`.

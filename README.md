# Monify

Dashboard financeiro pessoal feito com HTML, CSS e JavaScript, usando Supabase para autenticação e armazenamento dos dados.

## Recursos

- Cadastro, login, recuperação e redefinição de senha.
- Registro de receitas e despesas.
- Gerenciamento de contas, orçamentos e metas.
- Visão geral com saldo, movimentações e gráfico mensal.
- Relatórios por mês com exportação para CSV ou PDF.
- Calculadora de investimento com opção de rendimento fixo ou baseado no CDI.
- Preferência de moeda e tema visual.

## Tecnologias

- HTML, CSS e JavaScript com módulos ES.
- Supabase Auth e Supabase Database.
- API de séries temporais do Banco Central para consultar o CDI.
- Google Fonts.

## Configuração do Supabase

1. Crie um projeto no Supabase.
2. Abra o **SQL Editor** do projeto e execute o conteúdo de [`supabase_schema.sql`](supabase_schema.sql). O script cria as tabelas e habilita políticas de Row Level Security (RLS) para os dados de cada usuário.
3. Abra `js/supabase.js` e configure a URL do projeto e a chave pública `sb_publishable` (ou a chave pública `anon` do projeto, se esse for o tipo disponibilizado).
4. No Supabase, abra **Authentication → URL Configuration** e configure a URL pública do site. Inclua também a URL da página `novaSenha.html` na lista de redirecionamentos permitidos para recuperação de senha.
5. Se a URL de publicação for diferente da configurada atualmente em `js/recuperarSenha.js`, atualize o `redirectTo` para apontar para a página `novaSenha.html` do seu site.

## Executar localmente

Como o projeto usa módulos JavaScript, abra a pasta por um servidor HTTP local, como a extensão **Live Server** do Visual Studio Code. Inicie o servidor na raiz do projeto e abra a página `index.html` pelo endereço local que ele fornecer. Abrir o HTML diretamente como arquivo (`file://`) pode impedir que os módulos e as chamadas ao Supabase funcionem.

## Publicar no GitHub Pages

1. Envie os arquivos do projeto para um repositório GitHub.
2. Nas configurações do repositório, habilite **GitHub Pages** e escolha a branch e a pasta que contêm os arquivos do site.
3. Confirme que a URL pública do site e o redirecionamento de recuperação de senha estão cadastrados no Supabase.
4. Abra o site publicado e teste cadastro, login, gravação de dados e recuperação de senha.

## Segurança

- A chave `sb_publishable` usada pelo navegador é pública por definição. Ela não substitui as políticas RLS: mantenha as tabelas protegidas e as políticas por usuário habilitadas.
- Nunca publique uma chave `service_role`, uma chave `sb_secret`, senha do banco, token privado ou chave de um serviço de e-mail/IA.
- Não coloque credenciais privadas em HTML, JavaScript do navegador, README, capturas de tela ou histórico do Git.
- Antes de publicar, confira os arquivos staged no Git e verifique que nenhum arquivo `.env`, exportação com dados pessoais ou backup do banco será enviado.

## Estrutura principal

```text
.
├── dashboard.html
├── dashboard.css
├── index.html
├── criarConta.html
├── recuperarSenha.html
├── novaSenha.html
├── imagens/
├── js/
└── supabase_schema.sql
```

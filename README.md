Monify

O Monify é um dashboard financeiro pessoal para organizar movimentações e acompanhar os hábitos de gasto em um só lugar. A interface foi desenvolvida com HTML, CSS e JavaScript; autenticação e dados ficam no Supabase.

## O que o projeto oferece

- **Visão geral:** resumo de receitas, despesas, saldo e movimentações recentes, com gráfico mensal.
- **Transações:** registro de receitas e despesas com descrição, valor, categoria e data.
- **Contas:** cadastro de contas e acompanhamento de saldos.
- **Orçamentos:** limites mensais por categoria, percentual de uso e indicação visual ao chegar no nível de alerta.
- **Metas:** acompanhamento de valor-alvo, valor guardado e prazo.
- **Relatórios:** resumo mensal, despesas por categoria e lista de transações, com exportação para CSV ou PDF.
- **Calculadora:** simulação de investimento com taxa mensal fixa ou percentual do CDI.
- **Configurações:** dados do perfil, moeda de exibição, tema e opção de apagar os dados da conta.
- **Acesso:** cadastro, login, recuperação e redefinição de senha.

## Tecnologias

- HTML e CSS.
- JavaScript com módulos ES.
- Supabase Auth para contas de usuário.
- Supabase Database com PostgreSQL e Row Level Security (RLS).
- API de séries temporais do Banco Central para consultar o CDI.

## Organização dos dados

O banco usa as tabelas `transacoes`, `contas`, `orcamentos` e `metas`. Cada registro pertence a um usuário por meio de `user_id`. As políticas RLS definidas em [`supabase_schema.sql`](supabase_schema.sql) restringem a leitura e as alterações aos dados do usuário autenticado.

As transações são guardadas individualmente com uma data. A visão geral, os orçamentos e os relatórios filtram esses registros por mês quando precisam calcular totais; não existe uma tabela separada para cada mês.

## Arquivos principais

```text
.
├── index.html              # Entrada e login
├── dashboard.html          # Interface principal
├── dashboard.css           # Estilos do dashboard
├── style.css               # Estilos das telas de acesso
├── criarConta.html         # Cadastro
├── recuperarSenha.html     # Solicitação de recuperação de senha
├── novaSenha.html          # Definição de nova senha
├── imagens/                # Recursos visuais
├── js/                     # Lógica organizada por recurso
└── supabase_schema.sql     # Tabelas, permissões e políticas RLS
```

## Configuração do serviço de dados

O arquivo `js/supabase.js` conecta a aplicação ao projeto Supabase usando a URL do projeto e uma chave pública (`sb_publishable` ou `anon`). A chave pública é usada no navegador; as políticas RLS do banco são responsáveis por proteger os registros de cada usuário.

O projeto usa módulos JavaScript e deve ser aberto por um servidor HTTP local, como o Live Server do Visual Studio Code. Abrir os arquivos diretamente pelo endereço `file://` pode impedir o carregamento dos módulos.

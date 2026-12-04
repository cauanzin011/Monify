# Login-teste
Sistema de cadastro, login e recuperação de senha desenvolvido com HTML, CSS, JavaScript e Supabase Auth.

Sistema de Login com Supabase
Projeto de autenticação desenvolvido com HTML, CSS, JavaScript e Supabase, com o objetivo de aprender e implementar um sistema de cadastro, login e recuperação de senha.

Funcionalidades
Cadastro de usuários com nome, email e senha.
Login utilizando email e senha.
Verificação de credenciais com Supabase Auth.
Recuperação de senha por email.
Redefinição de senha.
Validação de campos obrigatórios.
Interface com tema escuro e detalhes em roxo.
Tecnologias utilizadas
HTML5: estrutura das páginas.
CSS3: estilização e interface.
JavaScript: funcionalidades e lógica do sistema.
Supabase: autenticação e gerenciamento de usuários.
Estrutura do projeto
Projeto/
│
├── index.html
├── style.css
├── login.js
│
├── cadastro.html
├── cadastro.css
├── cadastro.js
│
├── esqueciSenha.html
├── esqueciSenha.css
├── esqueciSenha.js
│
├── redefinirSenha.html
├── redefinirSenha.css
├── redefinirSenha.js
│
├── loginConcluido.html
├── loginConcluido.css
│
└── supabase.js
Configuração
Crie um projeto no Supabase.
Configure o provedor de autenticação por email.
Configure as URLs de redirecionamento para a recuperação de senha.
Configure a URL do projeto e a chave publicável no arquivo supabase.js.
Execute o projeto utilizando uma extensão como Live Server no VS Code.
Segurança
A autenticação é gerenciada pelo Supabase Auth, que realiza o gerenciamento das credenciais dos usuários.

A chave publicável pode ser utilizada no frontend. Chaves secretas e service_role nunca devem ser expostas no código público.

Objetivo do projeto
Este projeto foi desenvolvido como parte do meu aprendizado em desenvolvimento web, com foco em JavaScript, módulos, operações assíncronas, autenticação e integração com serviços externos.

Desenvolvido como projeto de estudo.

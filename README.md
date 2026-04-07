# MarketMVP — Trabalho I

Sistema de autenticação e controle de acesso por perfil de usuário, desenvolvido com TypeScript, Express, EJS e SQLite.

## Instalação e execução

### Pré-requisitos

- Node.js 20+
- npm

### Passos

```bash
# 1. Instalar dependências
npm install

# 2. Criar o banco e o usuário admin
npx ts-node src/seed.ts

# 3. Iniciar o servidor
npm run dev
```

Acesse: [http://localhost:3333](http://localhost:3333)

### Com Docker

```bash
docker compose up --build
```

> O seed precisa ser rodado manualmente uma vez para criar o admin.

---

## Usuários de teste

| Nome           | E-mail                  | Senha      | Perfil    | Status |
|----------------|-------------------------|------------|-----------|--------|
| Kethelem       | kethelem@admin.com      | kethelem123 | Admin     | Ativo  |

> Compradores e vendedores são criados pelo próprio cadastro da aplicação. A conta só fica ativa após verificação do e-mail (código exibido no terminal via Ethereal).

---

## Funcionalidades implementadas

### 1. Criação de conta
Formulário com nome, e-mail, senha, confirmação de senha e tipo de conta (comprador ou vendedor). Não permite e-mail duplicado. Senha armazenada com hash bcrypt.

### 2. Login
Autenticação por e-mail e senha com sessão via cookie. Usuários desativados ou com e-mail não verificado não conseguem fazer login. Após login, o usuário é redirecionado para a área do seu perfil.

### 3. Tipos de usuário
Três perfis disponíveis: **admin**, **comprador** e **vendedor**. Cada perfil acessa apenas sua área. Tentativas de acesso a áreas restritas retornam erro 403.

### 4. Gestão de usuários (admin)
O painel administrativo lista todos os usuários com nome, e-mail, perfil e status. O admin pode desativar ou reativar qualquer conta, exceto a própria. Usuários desativados não conseguem fazer login.

### 5. Validação de e-mail
Ao criar conta, um código de 6 dígitos é enviado por e-mail (Nodemailer + Ethereal). A conta só fica ativa após informar o código correto. O código expira em 30 minutos. Existe opção de reenvio na tela de verificação.

> Em desenvolvimento, o link para visualizar o e-mail é exibido no terminal.

### 6. Auditoria de logs
Toda ação não-GET é registrada automaticamente em uma tabela de logs com: data/hora, usuário responsável, método HTTP, rota acessada e resumo da ação. Os logs são visíveis apenas para o admin em `/admin/logs`.

---

## Estrutura do projeto

```
src/
├── config/
│   ├── db.ts          # Conexão e criação das tabelas
│   └── email.ts       # Configuração do Nodemailer + Ethereal
├── controllers/
│   ├── AuthController.ts   # Login, cadastro, verificação de e-mail
│   └── AdminController.ts  # Painel admin, gestão de usuários, logs
├── middleware/
│   └── auth.ts        # isAuth, isAdmin, isSeller, isBuyer, auditLog
├── models/
│   ├── UserModel.ts   # Operações de usuário no banco
│   └── LogModel.ts    # Registro e leitura de logs
├── views/
│   ├── partials/      # head.ejs, footer.ejs
│   ├── login.ejs
│   ├── signup.ejs
│   ├── verify-email.ejs
│   ├── admin.ejs
│   ├── logs.ejs
│   ├── seller.ejs
│   ├── buyer.ejs
│   └── error.ejs
├── index.ts           # Rotas e inicialização do servidor
└── seed.ts            # Cria o usuário admin inicial
```

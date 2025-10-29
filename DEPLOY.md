# Guia de Deploy - Portal de Controle de Presença

Este guia explica como fazer deploy da aplicação na Vercel e integrar com GitHub.

## 📋 Pré-requisitos

- Conta no [GitHub](https://github.com)
- Conta na [Vercel](https://vercel.com)
- Banco de dados PostgreSQL (Neon, Supabase, ou outro)

---

## 🚀 Deploy na Vercel

### Opção 1: Deploy via GitHub (Recomendado)

#### 1. Conectar ao GitHub

No Replit:
1. Abra o painel **Git** na barra lateral esquerda
2. Clique em **Connect to GitHub**
3. Autorize o Replit a acessar sua conta GitHub
4. Crie um novo repositório ou conecte a um existente
5. Faça commit e push das suas alterações

#### 2. Importar no Vercel

1. Acesse [vercel.com](https://vercel.com)
2. Faça login com sua conta GitHub
3. Clique em **"Add New Project"**
4. Selecione o repositório do GitHub
5. Configure as variáveis de ambiente (veja seção abaixo)
6. Clique em **"Deploy"**

### Opção 2: Deploy via Vercel CLI

```bash
# Instalar Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Deploy para produção
vercel --prod
```

---

## 🔐 Variáveis de Ambiente

Configure estas variáveis no painel da Vercel (Settings → Environment Variables):

### Obrigatórias

```bash
# Database (PostgreSQL)
DATABASE_URL=postgresql://user:password@host:port/database
PGHOST=your-db-host.neon.tech
PGDATABASE=your-database-name
PGUSER=your-username
PGPASSWORD=your-password
PGPORT=5432

# Session Secret
SESSION_SECRET=your-super-secret-key-change-this-in-production
```

### Opcionais

```bash
# Node Environment
NODE_ENV=production

# Port (gerenciado automaticamente pela Vercel)
PORT=5000
```

### Como gerar SESSION_SECRET seguro

```bash
# No terminal
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 🗄️ Banco de Dados

### Opção A: Usar PostgreSQL (Atual)

A aplicação já está configurada para PostgreSQL (Neon).

#### Setup do Neon (Recomendado)

1. Acesse [neon.tech](https://neon.tech)
2. Crie um novo projeto
3. Copie a `DATABASE_URL`
4. Cole nas variáveis de ambiente da Vercel

#### Migrar Schema

```bash
# Após configurar DATABASE_URL
npm run db:push
```

### Opção B: Migrar para Firebase Firestore

Se você quiser usar Firebase em vez de PostgreSQL:

1. **Instalar dependências**:
```bash
npm install firebase-admin firebase-functions
```

2. **Criar nova implementação de storage**:
   - Criar `server/firebaseStorage.ts`
   - Implementar interface `IStorage` usando Firestore
   - Atualizar `server/storage.ts` para usar Firebase

3. **Configurar credenciais Firebase**:
   - Baixar service account key do Firebase Console
   - Adicionar `FIREBASE_SERVICE_ACCOUNT` nas variáveis de ambiente

**Nota**: A migração para Firebase requer refatoração do código. Entre em contato se precisar de ajuda.

---

## 📦 Estrutura de Build

```
Portal de Presença/
├── client/              # Frontend React
│   └── src/
├── server/              # Backend Express
│   └── routes.ts
├── shared/              # Schemas compartilhados
├── dist/                # Build de produção (gerado)
│   └── public/          # Frontend compilado
└── vercel.json          # Configuração Vercel
```

---

## 🔄 Deploy Automático

Após conectar ao GitHub:

1. **Push para `main`** → Deploy automático em produção
2. **Push para outras branches** → Preview deployment
3. **Pull Requests** → Preview deployment automático

---

## 🧪 Testar Localmente Antes do Deploy

```bash
# Instalar dependências
npm install

# Build da aplicação
npm run build

# Testar em modo produção (opcional)
NODE_ENV=production npm start
```

---

## 📝 Checklist de Deploy

- [ ] Código commitado no GitHub
- [ ] Variáveis de ambiente configuradas na Vercel
- [ ] `SESSION_SECRET` gerado e configurado
- [ ] Banco de dados PostgreSQL criado e acessível
- [ ] Schema do banco sincronizado (`npm run db:push`)
- [ ] Usuário admin padrão criado (admin/admin)
- [ ] Build testado localmente (`npm run build`)
- [ ] Deploy realizado com sucesso
- [ ] Testar login na URL de produção

---

## 🆘 Troubleshooting

### Erro: "Cannot find module"
```bash
# Limpar cache e reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Erro: Database connection failed
- Verifique se `DATABASE_URL` está correto
- Confirme que o IP da Vercel está na whitelist do banco
- Teste conexão com: `psql $DATABASE_URL`

### Erro: Session not persisting
- Verifique `SESSION_SECRET` nas variáveis de ambiente
- Confirme que cookies estão habilitados no navegador

### Erro: 404 em rotas da API
- Verifique `vercel.json` está presente
- Confirme que `outputDirectory` está correto

---

## 🔗 Links Úteis

- [Documentação Vercel](https://vercel.com/docs)
- [Neon PostgreSQL](https://neon.tech/docs)
- [Drizzle ORM](https://orm.drizzle.team/docs)
- [Express.js](https://expressjs.com/)

---

## 📞 Suporte

Se encontrar problemas durante o deploy, verifique:
1. Logs da Vercel (Dashboard → Deployments → Logs)
2. Variáveis de ambiente configuradas
3. Conexão com o banco de dados

---

**Última atualização**: Outubro 2025

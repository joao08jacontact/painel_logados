# Integração com GitHub

Guia completo para conectar seu projeto Replit ao GitHub e configurar deploy automático.

---

## 🔗 Conectar Replit ao GitHub

### Método 1: Via Interface do Replit (Recomendado)

1. **Abra o Git Pane**
   - Clique no ícone de **Git** na barra lateral esquerda do Replit
   - Ou use o atalho: `Ctrl/Cmd + G`

2. **Conectar ao GitHub**
   - Clique em **"Connect to GitHub"**
   - Autorize o Replit a acessar sua conta GitHub
   - Siga as instruções na tela

3. **Criar ou Conectar Repositório**
   - **Novo repositório**: Digite o nome e clique em "Create"
   - **Repositório existente**: Selecione da lista

4. **Commit Inicial**
   - Adicione todos os arquivos
   - Digite uma mensagem de commit (ex: "Initial commit")
   - Clique em **"Commit & Push"**

### Método 2: Via URL Direta

Digite no navegador:
```
https://replit.com/github.com/seu-usuario/seu-repositorio
```

Isso importa automaticamente o repositório para o Replit.

---

## 📝 Primeiro Commit e Push

### Via Git Pane (Interface Visual)

1. **Revisar Mudanças**
   - Veja todos os arquivos modificados no Git Pane
   - Clique nos arquivos para ver diff

2. **Stage Files**
   - Marque os arquivos que quer incluir no commit
   - Ou clique em **"Stage All"** para adicionar tudo

3. **Commit**
   - Digite mensagem descritiva
   - Clique em **"Commit"**

4. **Push**
   - Clique em **"Push"** para enviar ao GitHub
   - Confirme se solicitado

### Via Terminal (Linha de Comando)

```bash
# Configurar Git (primeira vez)
git config --global user.name "Seu Nome"
git config --global user.email "seu@email.com"

# Verificar status
git status

# Adicionar arquivos
git add .

# Commit
git commit -m "Initial commit: Portal de Controle de Presença"

# Push para GitHub
git push origin main
```

---

## 🌿 Branches e Workflow

### Criar Nova Branch para Feature

```bash
# Criar e mudar para nova branch
git checkout -b feature/nova-funcionalidade

# Fazer mudanças...
# Commit
git add .
git commit -m "feat: adiciona nova funcionalidade"

# Push da branch
git push origin feature/nova-funcionalidade
```

### Criar Pull Request

1. Vá ao repositório no GitHub
2. Clique em **"Pull Requests"** → **"New Pull Request"**
3. Selecione sua branch
4. Adicione descrição
5. Clique em **"Create Pull Request"**

### Merge para Main

Após aprovação do PR:
```bash
git checkout main
git pull origin main
git merge feature/nova-funcionalidade
git push origin main
```

---

## 🔄 Deploy Automático com Vercel

### Setup Inicial

1. **Conectar Vercel ao GitHub**
   - Acesse [vercel.com](https://vercel.com)
   - Faça login com GitHub
   - Autorize acesso aos repositórios

2. **Importar Projeto**
   - Clique em **"Add New Project"**
   - Selecione o repositório do Portal de Presença
   - Clique em **"Import"**

3. **Configurar Projeto**
   - **Framework Preset**: Vite (detectado automaticamente)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist/public`
   - **Install Command**: `npm install`

4. **Variáveis de Ambiente**
   - Adicione todas as variáveis do `.env.example`
   - Cole os valores de produção
   - Clique em **"Deploy"**

### Deploy Automático

Após configuração, **cada push para `main`** faz deploy automático:

```bash
# Fazer mudanças
git add .
git commit -m "fix: corrige bug no dashboard"
git push origin main

# Vercel detecta e faz deploy automaticamente! 🚀
```

### Preview Deployments

Branches e Pull Requests geram **preview deployments**:

```bash
# Push em branch de feature
git push origin feature/novo-relatorio

# Vercel cria URL de preview:
# https://portal-presenca-git-feature-novo-relatorio-seu-user.vercel.app
```

---

## 📂 Estrutura Recomendada de Branches

```
main                    # Produção (protegida)
├── develop             # Desenvolvimento (opcional)
├── feature/dashboard   # Nova funcionalidade
├── fix/login-bug       # Correção de bug
└── hotfix/security     # Correção urgente
```

### Regras de Proteção da Main

No GitHub:
1. Vá em **Settings** → **Branches**
2. Clique em **"Add rule"**
3. Branch name pattern: `main`
4. Ative:
   - ✅ Require pull request reviews
   - ✅ Require status checks to pass
   - ✅ Include administrators

---

## 🏷️ Versionamento com Tags

### Criar Release Tag

```bash
# Criar tag
git tag -a v1.0.0 -m "Release 1.0.0: Primeira versão em produção"

# Push tag
git push origin v1.0.0
```

### Criar Release no GitHub

1. Vá em **Releases** → **"Create a new release"**
2. Escolha a tag (v1.0.0)
3. Adicione título e descrição
4. Anexe binários (opcional)
5. Clique em **"Publish release"**

---

## 🔐 Secrets e Variáveis de Ambiente

### Nunca Commite Secrets!

Arquivos protegidos pelo `.gitignore`:
- `.env`
- `.env.local`
- `.env.production.local`

### GitHub Secrets (para CI/CD)

1. Vá em **Settings** → **Secrets and variables** → **Actions**
2. Clique em **"New repository secret"**
3. Adicione:
   - `DATABASE_URL`
   - `SESSION_SECRET`
   - `VERCEL_TOKEN` (para deploy via CI)

---

## 🤖 GitHub Actions (CI/CD Opcional)

Crie `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
          SESSION_SECRET: ${{ secrets.SESSION_SECRET }}
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

---

## 📊 Monitoramento de Deploy

### Ver Status do Deploy

**No Vercel Dashboard**:
- Acesse [vercel.com/dashboard](https://vercel.com/dashboard)
- Clique no projeto
- Veja lista de deployments
- Clique em um para ver logs

**Via CLI**:
```bash
# Ver deployments
vercel ls

# Ver logs do último deploy
vercel logs
```

---

## 🔍 Troubleshooting Git/GitHub

### Erro: "Permission denied"

```bash
# Reconfigurar credenciais
git config credential.helper store
git push origin main
# Digite username e Personal Access Token
```

### Erro: "Merge conflict"

```bash
# Atualizar branch com main
git checkout main
git pull origin main
git checkout sua-branch
git merge main

# Resolver conflitos manualmente
# Edite arquivos com <<<< ==== >>>>

# Finalizar merge
git add .
git commit -m "resolve: merge conflicts"
git push origin sua-branch
```

### Desfazer Último Commit (não enviado)

```bash
# Manter mudanças
git reset --soft HEAD~1

# Descartar mudanças
git reset --hard HEAD~1
```

### Ver Histórico

```bash
# Log resumido
git log --oneline

# Log com gráfico
git log --graph --oneline --all

# Ver mudanças de commit específico
git show <commit-hash>
```

---

## 📚 Comandos Git Essenciais

```bash
# Status do repositório
git status

# Ver diferenças
git diff

# Adicionar arquivos
git add arquivo.ts
git add .

# Commit
git commit -m "mensagem"

# Push
git push origin main

# Pull (atualizar)
git pull origin main

# Ver branches
git branch

# Criar branch
git checkout -b nova-branch

# Mudar de branch
git checkout main

# Deletar branch
git branch -d nome-branch

# Ver remotes
git remote -v
```

---

## ✅ Checklist de Setup GitHub + Vercel

- [ ] Repositório criado no GitHub
- [ ] Projeto conectado via Git Pane no Replit
- [ ] Primeiro commit e push realizado
- [ ] `.gitignore` configurado corretamente
- [ ] Secrets não estão no repositório
- [ ] Projeto importado na Vercel
- [ ] Variáveis de ambiente configuradas na Vercel
- [ ] Deploy automático funcionando
- [ ] Preview deployments habilitados
- [ ] Regras de proteção da branch main configuradas
- [ ] README.md atualizado

---

## 🎓 Recursos de Aprendizado

- [Git Handbook](https://guides.github.com/introduction/git-handbook/)
- [GitHub Flow](https://guides.github.com/introduction/flow/)
- [Vercel Docs](https://vercel.com/docs)
- [Conventional Commits](https://www.conventionalcommits.org/)

---

**Pronto!** 🎉 Seu projeto agora está conectado ao GitHub com deploy automático na Vercel!

# Portal de Controle de Presença 📊

Sistema completo de gestão de presença e ausências para controle de equipes operacionais.

![Status](https://img.shields.io/badge/status-production%20ready-brightgreen)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## 📋 Sobre o Projeto

Portal web para controle e monitoramento de presença, faltas, atestados e outros tipos de ausências de operadores. O sistema oferece:

- 📈 **Dashboard Analítico** com métricas em tempo real
- 📊 **Gráficos de Tendência** para análise de dados
- 📅 **Tabela Interativa** de presença com atualização por dia
- 👥 **Cadastro em Massa** de operadores
- 🔐 **Controle de Acesso** com roles (admin/leader)
- 📤 **Exportação para Excel** com relatórios personalizados

## 🚀 Tecnologias

### Frontend
- **React 18** - Framework UI
- **TypeScript** - Tipagem estática
- **Wouter** - Roteamento leve
- **TanStack Query v5** - Gerenciamento de estado servidor
- **shadcn/ui** - Componentes UI
- **Tailwind CSS** - Estilização
- **Recharts** - Gráficos e visualizações
- **Lucide React** - Ícones

### Backend
- **Express.js** - Framework web
- **TypeScript** - Tipagem estática
- **Drizzle ORM** - ORM type-safe
- **PostgreSQL (Neon)** - Banco de dados
- **Passport.js** - Autenticação local
- **Bcrypt** - Hash de senhas
- **Express Session** - Gerenciamento de sessões
- **Zod** - Validação de schemas

### DevOps
- **Vite** - Build tool
- **Drizzle Kit** - Database migrations
- **ESBuild** - JavaScript bundler

## 📦 Instalação

### Pré-requisitos

- Node.js >= 18.0.0
- npm ou yarn
- PostgreSQL database (Neon, Supabase, etc.)

### Setup Local

```bash
# Clonar repositório
git clone <seu-repositorio>
cd portal-presenca

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env
# Edite .env com suas credenciais

# Sincronizar schema do banco
npm run db:push

# Iniciar em modo desenvolvimento
npm run dev
```

O servidor estará rodando em `http://localhost:5000`

## 🔑 Credenciais Padrão

Ao iniciar pela primeira vez, um usuário admin é criado automaticamente:

- **Usuário**: `admin`
- **Senha**: `admin`

⚠️ **IMPORTANTE**: Altere essas credenciais após o primeiro login!

## 📁 Estrutura do Projeto

```
portal-presenca/
├── client/              # Frontend React
│   ├── src/
│   │   ├── components/  # Componentes reutilizáveis
│   │   ├── pages/       # Páginas da aplicação
│   │   ├── hooks/       # Custom React hooks
│   │   └── lib/         # Utilitários
├── server/              # Backend Express
│   ├── routes.ts        # Rotas da API
│   ├── storage.ts       # Camada de persistência
│   ├── localAuth.ts     # Configuração de autenticação
│   └── db.ts            # Configuração do banco
├── shared/              # Código compartilhado
│   └── schema.ts        # Schemas Drizzle + Zod
├── vercel.json          # Configuração Vercel
└── DEPLOY.md            # Guia de deploy
```

## 🎯 Funcionalidades

### Dashboard
- Métricas em tempo real (operadores ativos, taxa de presença, faltas, alertas)
- Gráficos de tendência semanal
- Distribuição de faltas por operação
- Ranking de líderes por performance
- Tabela de presença com filtros avançados

### Cadastro de Operadores
- Cadastro individual ou em massa
- Validação de dados obrigatórios
- Código único por operador
- Associação com líderes

### Administração
- Gerenciamento de usuários e permissões
- Métricas de usuários por role
- Controle de acesso granular

### Controle de Presença
- 9 status diferentes (presente, falta, atestado, etc.)
- Marcação rápida por dropdown
- Atualização otimista para UX fluida
- Exportação para Excel

## 🔐 Controle de Acesso

### Administrador (admin)
- Acesso total ao sistema
- Visualiza todos os operadores
- Gerencia usuários e permissões
- Acessa painel administrativo

### Líder (leader)
- Visualiza apenas operadores de sua equipe
- Marca presenças de sua equipe
- Acessa dashboard com dados filtrados
- Não acessa painel administrativo

## 🌐 Deploy

### Vercel (Recomendado)

Consulte o arquivo [DEPLOY.md](./DEPLOY.md) para instruções completas de deploy na Vercel.

```bash
# Deploy rápido via CLI
npm install -g vercel
vercel login
vercel --prod
```

### Outras Plataformas

A aplicação é compatível com qualquer plataforma que suporte Node.js:
- Railway
- Render
- Fly.io
- Heroku

## 📊 Variáveis de Ambiente

Copie `.env.example` para `.env` e configure:

```bash
DATABASE_URL=postgresql://...       # URL completa do PostgreSQL
PGHOST=...                          # Host do banco
PGDATABASE=...                      # Nome do banco
PGUSER=...                          # Usuário
PGPASSWORD=...                      # Senha
PGPORT=5432                         # Porta
SESSION_SECRET=...                  # Secret para sessões (gere um seguro!)
NODE_ENV=production                 # Ambiente (development/production)
```

### Gerar SESSION_SECRET seguro

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 🛠️ Scripts Disponíveis

```bash
npm run dev          # Inicia servidor de desenvolvimento
npm run build        # Build para produção
npm run db:push      # Sincroniza schema com banco
npm run db:studio    # Abre Drizzle Studio (UI do banco)
```

## 📈 Status de Presença

O sistema suporta 9 tipos de status:

- ✅ **Presente** - Operador presente no trabalho
- 🏠 **Home Office** - Trabalhando remotamente
- ❌ **Falta Injustificada** - Ausência sem justificativa
- 📋 **Atestado** - Ausência com atestado médico
- 🔄 **Falta Compensação** - Falta a ser compensada
- 🚫 **Demitido** - Operador desligado
- 🏥 **Afastado** - Afastamento médico/legal
- 🏖️ **Férias** - Período de férias
- 🎯 **Dispensa** - Dispensa autorizada

## 🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/NovaFuncionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/NovaFuncionalidade`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👨‍💻 Autor

Desenvolvido com ❤️ para gestão eficiente de equipes operacionais.

## 🆘 Suporte

Se você encontrar algum problema ou tiver dúvidas:

1. Consulte a documentação em [DEPLOY.md](./DEPLOY.md)
2. Verifique os logs do servidor
3. Abra uma issue no GitHub

---

**Portal de Controle de Presença** - Gestão de equipes simplificada 🎯

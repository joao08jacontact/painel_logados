# Portal de Controle de Presença

Sistema completo de gestão de presença e ausências para controle de equipes operacionais.

## Visão Geral

Portal web para controle e monitoramento de presença, faltas, atestados e outros tipos de ausências de operadores. O sistema oferece dashboard analítico com métricas em tempo real, gráficos de tendência, tabela interativa de presença e cadastro em massa de operadores.

## Arquitetura

- **Frontend**: React + TypeScript + Wouter (routing) + TanStack Query + shadcn/ui
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Neon) via Drizzle ORM
- **Authentication**: Local Username/Password com Passport.js + Bcrypt
- **Charts**: Recharts
- **Styling**: Tailwind CSS

## Estrutura de Dados

### Tabelas Principais

1. **users** - Usuários autenticados com roles (admin, leader)
   - Campos: id, username, password (bcrypt hash), email, firstName, lastName, role
   - Autenticação via username/password local
   - Usuário admin padrão criado automaticamente (admin/admin)

2. **operators** - Operadores cadastrados no sistema
   - Campos: id, name, code, leaderId, operation, shift
   - Relacionamento: operator.leaderId -> users.id

3. **attendance_records** - Registros de presença diários
   - Campos: id, operatorId, date, status, notes
   - Status possíveis: presente, home_office, falta_injustificada, atestado, falta_compensacao, demitido, afastado, ferias, dispensa

4. **sessions** - Sessões de autenticação (Express Session com Memorystore)

## Funcionalidades Principais

### Dashboard (/)
- **Métricas**: Total de operadores ativos, Taxa de presença, Total de faltas, Alertas ativos
- **Gráficos**:
  - Tendência semanal (linha): presença vs faltas
  - Faltas por operação (barras): distribuição de ausências
  - Distribuição de status (pizza): proporção de cada tipo
  - Top 5 líderes (barras horizontais): melhores taxas de presença
- **Tabela de Presença**:
  - Colunas fixas: Nome, Código, Líder, Operação, Turno
  - Colunas dinâmicas: dias do mês atual (scrollable)
  - Dropdown por célula para marcar status
  - Linha de totalizadores por dia
  - Filtros: nome operador, líder, operação, turno, período
  - Adicionar operador inline
  - Exportar para Excel

### Cadastro (/cadastro)
- Formulário para cadastro em massa de operadores
- Múltiplos operadores por submissão
- Campos: nome, código, operação, turno, líder
- Validação de dados obrigatórios
- Código único por operador

### Administração (/admin) - Apenas Admins
- Listagem de todos os usuários do sistema
- Gerenciamento de permissões (admin/leader)
- Métricas de usuários por role
- Restrição: não pode alterar próprio perfil

## Controle de Acesso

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

## Cálculo de Métricas

### Total de Faltas
- Falta Injustificada + Atestado

### Taxa de Presença
- Presente + Home Office + Falta Compensação + Dispensa

### Alertas
- Operadores com taxa de falta > threshold (configurável)

## Design System

### Cores de Status
- **Presente**: Verde (hsl(142 76% 36%))
- **Home Office**: Azul (hsl(217 91% 60%))
- **Falta Injustificada**: Vermelho (hsl(0 84% 52%))
- **Atestado**: Laranja (hsl(32 95% 56%))
- **Falta Compensação**: Roxo (hsl(262 83% 68%))
- **Demitido**: Cinza (hsl(0 0% 45%))
- **Afastado**: Rosa (hsl(340 82% 62%))
- **Férias**: Verde claro (hsl(142 71% 45%))
- **Dispensa**: Azul claro (hsl(217 91% 70%))

### Typography
- **Primary Font**: Inter
- **Monospace**: JetBrains Mono (códigos e números)

### Componentes
- Sidebar: 320px (20rem) de largura
- Cards com hover elevation
- Tabelas com colunas sticky e scroll horizontal
- Badges para status e roles
- Gráficos responsivos

## Fluxos de Usuário

### Primeiro Acesso
1. Página de login com campos de usuário e senha
2. Digite credenciais padrão: admin/admin
3. Sistema valida credenciais com bcrypt
4. Cria sessão com express-session
5. Redirect para Dashboard
6. Usuário admin padrão já existe no sistema

### Líder - Marcar Presença
1. Acessa Dashboard
2. Visualiza operadores de sua equipe
3. Seleciona dia atual na tabela
4. Clica no dropdown do operador
5. Seleciona status (Presente, Home Office, etc)
6. Status salvo automaticamente
7. Métricas atualizadas em tempo real

### Admin - Gerenciar Usuários
1. Acessa menu Administração
2. Visualiza todos os usuários
3. Altera role via dropdown
4. Confirmação de alteração
5. Usuário recebe novas permissões

### Cadastro em Massa
1. Acessa menu Cadastro
2. Preenche dados do primeiro operador
3. Clica "Adicionar Outro Operador"
4. Repete para múltiplos operadores
5. Clica "Salvar Todos"
6. Sistema valida e insere em lote
7. Operadores disponíveis no Dashboard

## Estado Atual do Desenvolvimento

### ✅ Fase 1: Schema & Frontend (Concluído)
- [x] Definição completa do schema de dados
- [x] Configuração de design tokens
- [x] Landing page com apresentação
- [x] Sidebar navigation com menu
- [x] Dashboard com métricas e gráficos
- [x] Tabela de presença interativa
- [x] Página de cadastro em massa
- [x] Painel administrativo
- [x] Autenticação e controle de acesso
- [x] Design system completo
- [x] Componentes reutilizáveis
- [x] Responsividade

### ✅ Fase 2: Backend (Concluído)
- [x] Configurar database com Drizzle
- [x] Implementar autenticação local com Passport.js
- [x] Hash de senhas com bcrypt
- [x] Criar API endpoints para operators
- [x] Criar API endpoints para attendance
- [x] Criar API endpoints para admin
- [x] Validação de dados com Zod
- [x] Lógica de cálculo de métricas
- [x] Sistema de permissões

### ✅ Fase 3: Integration (Concluído)
- [x] Conectar frontend ao backend
- [x] Implementar React Query mutations
- [x] Estados de loading e error
- [x] Exportação para Excel com nomes de líderes
- [x] Testes end-to-end
- [x] Validação completa
- [x] Atualizações otimistas para presença
- [x] Formulários com validação Zod
- [x] Filtros funcionais incluindo líder
- [x] Invalidação de cache após mutações

## Tecnologias e Dependências

### Frontend
- React 18
- TypeScript
- Wouter (routing)
- TanStack Query v5
- shadcn/ui (componentes)
- Tailwind CSS
- Recharts (gráficos)
- date-fns (datas)
- Lucide React (ícones)

### Backend
- Express.js
- Drizzle ORM
- Neon Serverless (PostgreSQL)
- Passport.js (autenticação local)
- Bcrypt (hash de senhas)
- Express Session (gerenciamento de sessões)
- Zod (validação)

### Dev Tools
- Vite (bundler)
- TypeScript
- ESBuild
- Drizzle Kit (migrations)

## Roadmap Futuro

1. **Persistência Firebase** (solicitado pelo usuário)
   - Migrar de MemStorage para Firebase/Firestore
   - Manter compatibilidade de schema

2. **Relatórios Avançados**
   - Geração de PDF
   - Relatórios customizados por período
   - Análises comparativas

3. **Notificações**
   - Alertas automáticos para líderes
   - Notificação de threshold de faltas
   - Email/SMS integrations

4. **Histórico de Alterações**
   - Rastreamento completo de mudanças
   - Audit log
   - Quem alterou e quando

5. **Dashboard por Líder**
   - View específica para cada líder
   - Comparativos de performance
   - Metas e objetivos

## Comandos Úteis

```bash
# Desenvolvimento
npm run dev

# Database
npm run db:push         # Sincroniza schema com DB
npm run db:studio       # Abre Drizzle Studio

# Build
npm run build

# Testes (futuro)
npm test
```

## Observações Importantes

- Armazenamento atual: **PostgreSQL (Neon)** via Drizzle ORM
- Dados persistidos em banco de dados
- **Autenticação**: Sistema local com username/password (não usa OAuth)
- **Usuário padrão**: admin/admin (criado automaticamente na inicialização)
- **Segurança**: Senhas criptografadas com bcrypt, sessões seguras com httpOnly cookies
- Líderes só visualizam operadores onde `operator.leaderId = user.id`
- Sistema completo e funcional, pronto para uso em produção

### Credenciais de Acesso Padrão
- **Usuário**: admin
- **Senha**: admin
- Este usuário tem permissões de administrador completas

## Melhorias Implementadas

### Atualizações Otimistas
- Mutações de presença atualizam o cache imediatamente
- Rollback automático em caso de erro
- Experiência de usuário mais fluida

### Validação de Formulários
- Cadastro em massa usa shadcn Form + react-hook-form
- Validação com Zod schemas
- Feedback de erros inline e consistente

### Filtros e Exportação
- Filtro por líder funcional com mapeamento de nomes
- Excel exporta nomes de líderes (não UUIDs)
- Relatórios legíveis para stakeholders

### Invalidação de Cache
- Métricas atualizadas após criação de operadores
- Queries invalidadas corretamente após mutações
- Dados sempre sincronizados

### Autenticação Local (Outubro 2025)
- Migração completa de Replit Auth OIDC para autenticação local
- Sistema de username/password com bcrypt hashing
- Passport.js com estratégia local
- Express-session com Memorystore
- Usuário admin padrão criado automaticamente
- Senhas nunca expostas em respostas da API
- Cookies seguros (httpOnly, sameSite, secure em produção)
- Sessões com 7 dias de validade

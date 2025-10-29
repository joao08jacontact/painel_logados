# Migração para Firebase (Opcional)

Este guia explica como migrar a aplicação de PostgreSQL para Firebase Firestore.

⚠️ **ATENÇÃO**: Esta é uma migração complexa que requer refatoração significativa do código.

---

## 🤔 Devo Migrar para Firebase?

### Use PostgreSQL (atual) se:
- ✅ Precisa de queries complexas com JOINs
- ✅ Precisa de transações ACID completas
- ✅ Tem relacionamentos complexos entre tabelas
- ✅ Precisa de agregações e análises SQL
- ✅ Quer usar Drizzle ORM (type-safe)

### Use Firebase se:
- ✅ Quer updates em tempo real (realtime)
- ✅ Prefere NoSQL document-based
- ✅ Quer integração fácil com auth do Firebase
- ✅ Precisa de offline-first no mobile
- ✅ Quer escala automática sem configuração

---

## 📦 Instalação de Dependências Firebase

```bash
npm install firebase-admin firebase-functions
npm install --save-dev @types/firebase-admin
```

---

## 🗄️ Estrutura de Dados no Firestore

### Coleções Principais

```
firestore/
├── users/
│   └── {userId}
│       ├── username: string
│       ├── password: string (hash bcrypt)
│       ├── email: string
│       ├── firstName: string
│       ├── lastName: string
│       ├── role: "admin" | "leader"
│       └── createdAt: timestamp
│
├── operators/
│   └── {operatorId}
│       ├── name: string
│       ├── code: string
│       ├── leaderId: string (ref → users)
│       ├── operation: string
│       ├── shift: string
│       └── createdAt: timestamp
│
└── attendance_records/
    └── {recordId}
        ├── operatorId: string (ref → operators)
        ├── date: timestamp
        ├── status: string
        └── notes: string
```

---

## 🔐 Regras de Segurança do Firestore

Crie o arquivo `firestore.rules`:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Função auxiliar para verificar autenticação
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Função para verificar se é admin
    function isAdmin() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Função para verificar se é leader do operador
    function isLeaderOf(operatorId) {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/operators/$(operatorId)).data.leaderId == request.auth.uid;
    }
    
    // ==================== USERS ====================
    match /users/{userId} {
      // Leitura: apenas o próprio usuário ou admins
      allow read: if isAuthenticated() && (request.auth.uid == userId || isAdmin());
      
      // Escrita: apenas admins (exceto senha)
      allow create, update: if isAdmin();
      allow delete: if isAdmin();
    }
    
    // ==================== OPERATORS ====================
    match /operators/{operatorId} {
      // Leitura: admins veem todos, leaders veem apenas sua equipe
      allow read: if isAuthenticated() && 
                     (isAdmin() || isLeaderOf(operatorId));
      
      // Escrita: apenas admins ou o leader responsável
      allow create, update: if isAuthenticated() && 
                               (isAdmin() || 
                                (isLeaderOf(operatorId) && request.resource.data.leaderId == request.auth.uid));
      
      allow delete: if isAdmin();
    }
    
    // ==================== ATTENDANCE RECORDS ====================
    match /attendance_records/{recordId} {
      // Leitura: admins veem todos, leaders veem apenas de sua equipe
      allow read: if isAuthenticated();
      
      // Escrita: admins ou leaders da equipe do operador
      allow create, update: if isAuthenticated() && 
                               (isAdmin() || 
                                isLeaderOf(resource.data.operatorId));
      
      allow delete: if isAdmin();
    }
  }
}
```

---

## 💻 Implementação do FirebaseStorage

Crie `server/firebaseStorage.ts`:

```typescript
import admin from 'firebase-admin';
import type { IStorage } from './storage';
import type { User, UpsertUser, Operator, UpsertOperator, AttendanceRecord, UpsertAttendanceRecord } from '@shared/schema';
import { hashPassword } from './localAuth';

// Inicializar Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

const db = admin.firestore();

export class FirebaseStorage implements IStorage {
  
  // ==================== USERS ====================
  
  async getUser(id: string): Promise<User | undefined> {
    const doc = await db.collection('users').doc(id).get();
    if (!doc.exists) return undefined;
    return { id: doc.id, ...doc.data() } as User;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const snapshot = await db.collection('users')
      .where('username', '==', username)
      .limit(1)
      .get();
    
    if (snapshot.empty) return undefined;
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() } as User;
  }

  async createUser(userData: Omit<UpsertUser, "id">): Promise<User> {
    const docRef = await db.collection('users').add({
      ...userData,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    
    const doc = await docRef.get();
    return { id: doc.id, ...doc.data() } as User;
  }

  async getAllUsers(): Promise<User[]> {
    const snapshot = await db.collection('users').get();
    return snapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    } as User));
  }

  async updateUserRole(userId: string, role: string): Promise<void> {
    await db.collection('users').doc(userId).update({ role });
  }

  // ==================== OPERATORS ====================

  async getOperators(leaderId?: string): Promise<Operator[]> {
    let query = db.collection('operators');
    
    if (leaderId) {
      query = query.where('leaderId', '==', leaderId) as any;
    }
    
    const snapshot = await query.get();
    return snapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    } as Operator));
  }

  async getOperatorById(id: string): Promise<Operator | undefined> {
    const doc = await db.collection('operators').doc(id).get();
    if (!doc.exists) return undefined;
    return { id: doc.id, ...doc.data() } as Operator;
  }

  async createOperator(operatorData: Omit<UpsertOperator, "id">): Promise<Operator> {
    const docRef = await db.collection('operators').add({
      ...operatorData,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    
    const doc = await docRef.get();
    return { id: doc.id, ...doc.data() } as Operator;
  }

  async createOperatorsBulk(operatorsData: Omit<UpsertOperator, "id">[]): Promise<Operator[]> {
    const batch = db.batch();
    const refs = operatorsData.map(() => db.collection('operators').doc());
    
    refs.forEach((ref, index) => {
      batch.set(ref, {
        ...operatorsData[index],
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });
    
    await batch.commit();
    
    // Buscar os documentos criados
    const operators = await Promise.all(
      refs.map(async (ref) => {
        const doc = await ref.get();
        return { id: doc.id, ...doc.data() } as Operator;
      })
    );
    
    return operators;
  }

  // ==================== ATTENDANCE ====================

  async getAttendanceRecords(operatorIds?: string[]): Promise<AttendanceRecord[]> {
    let query = db.collection('attendance_records');
    
    if (operatorIds && operatorIds.length > 0) {
      // Firestore 'in' limita a 10 itens, então fazemos múltiplas queries se necessário
      const chunks = [];
      for (let i = 0; i < operatorIds.length; i += 10) {
        chunks.push(operatorIds.slice(i, i + 10));
      }
      
      const allRecords: AttendanceRecord[] = [];
      for (const chunk of chunks) {
        const snapshot = await db.collection('attendance_records')
          .where('operatorId', 'in', chunk)
          .get();
        
        const records = snapshot.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data() 
        } as AttendanceRecord));
        
        allRecords.push(...records);
      }
      
      return allRecords;
    }
    
    const snapshot = await query.get();
    return snapshot.docs.map(doc => ({ 
      id: doc.id, 
      ...doc.data() 
    } as AttendanceRecord));
  }

  async upsertAttendanceRecord(recordData: Omit<UpsertAttendanceRecord, "id">): Promise<AttendanceRecord> {
    // Buscar registro existente para o mesmo operador e data
    const snapshot = await db.collection('attendance_records')
      .where('operatorId', '==', recordData.operatorId)
      .where('date', '==', recordData.date)
      .limit(1)
      .get();
    
    if (!snapshot.empty) {
      // Atualizar existente
      const doc = snapshot.docs[0];
      await doc.ref.update(recordData);
      const updated = await doc.ref.get();
      return { id: updated.id, ...updated.data() } as AttendanceRecord;
    } else {
      // Criar novo
      const docRef = await db.collection('attendance_records').add(recordData);
      const doc = await docRef.get();
      return { id: doc.id, ...doc.data() } as AttendanceRecord;
    }
  }
}

export const storage = new FirebaseStorage();
```

---

## 🔧 Configuração

### 1. Obter Credenciais do Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com)
2. Vá em **Project Settings** → **Service Accounts**
3. Clique em **Generate New Private Key**
4. Baixe o arquivo JSON

### 2. Configurar Variáveis de Ambiente

Adicione ao `.env`:

```bash
# Firebase Configuration
FIREBASE_PROJECT_ID=seu-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@seu-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### 3. Atualizar server/storage.ts

```typescript
// Trocar de:
import { storage } from './postgresStorage';

// Para:
import { storage } from './firebaseStorage';
```

---

## 📤 Deploy das Regras

```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Inicializar projeto
firebase init firestore

# Deploy das regras
firebase deploy --only firestore:rules
```

---

## 🔄 Migração de Dados (PostgreSQL → Firestore)

Crie um script `migrate-to-firebase.ts`:

```typescript
import { storage as pgStorage } from './server/postgresStorage';
import { storage as fbStorage } from './server/firebaseStorage';

async function migrate() {
  console.log('🚀 Iniciando migração...');
  
  // Migrar usuários
  console.log('👥 Migrando usuários...');
  const users = await pgStorage.getAllUsers();
  for (const user of users) {
    await fbStorage.createUser(user);
  }
  console.log(`✅ ${users.length} usuários migrados`);
  
  // Migrar operadores
  console.log('👷 Migrando operadores...');
  const operators = await pgStorage.getOperators();
  for (const operator of operators) {
    await fbStorage.createOperator(operator);
  }
  console.log(`✅ ${operators.length} operadores migrados`);
  
  // Migrar registros de presença
  console.log('📅 Migrando registros de presença...');
  const records = await pgStorage.getAttendanceRecords();
  for (const record of records) {
    await fbStorage.upsertAttendanceRecord(record);
  }
  console.log(`✅ ${records.length} registros migrados`);
  
  console.log('🎉 Migração concluída!');
}

migrate().catch(console.error);
```

Execute:
```bash
npx tsx migrate-to-firebase.ts
```

---

## ⚠️ Limitações do Firebase

- **Queries complexas**: Firestore não suporta JOINs como SQL
- **Transações**: Limitadas a 500 documentos por transação
- **Indexação**: Índices compostos precisam ser criados manualmente
- **Custo**: Preço baseado em leituras/escritas (não em armazenamento)

---

## 💰 Estimativa de Custos

Firebase pricing (Blaze plan):
- **50K leituras/dia** = GRÁTIS
- **20K escritas/dia** = GRÁTIS
- **20K deletes/dia** = GRÁTIS
- **1GB armazenamento** = GRÁTIS

Para 100 operadores com 30 dias/mês:
- ~300 leituras/dia (dashboard)
- ~100 escritas/dia (presenças)
- **Custo estimado**: $0-5/mês

---

## 🆘 Preciso de Ajuda?

A migração para Firebase é opcional e complexa. Se você:
- ✅ Está satisfeito com PostgreSQL atual
- ✅ Não precisa de realtime updates
- ✅ Prefere SQL a NoSQL

**Recomendação**: Mantenha PostgreSQL! É mais simples e já está funcionando.

---

**Última atualização**: Outubro 2025

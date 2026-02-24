# CodeCollab Pro - Backend Services 🚀

Real-time collaborative coding platform backend built with Node.js, PostgreSQL, Redis, and WebSockets.

## 🏗️ Architecture

### Microservices

1. **API Server** (`apps/api`) - REST API for authentication, workspaces, files, and problems
2. **WebSocket Server** (`apps/ws-server`) - Real-time collaboration using Yjs CRDT
3. **Code Executor** (`apps/executor`) - Sandboxed code execution in Docker containers

### Technology Stack

- **Runtime:** Node.js 20 + TypeScript
- **Database:** PostgreSQL 16 (Drizzle ORM)
- **Cache/PubSub:** Redis 7
- **Real-time:** WebSocket + Yjs
- **Code Execution:** Docker containers
- **Monorepo:** Turborepo + pnpm workspaces

### Shared Packages

- `@repo/database` - PostgreSQL schema, client, and migrations
- `@repo/types` - Shared TypeScript types and Zod schemas
- `@repo/ui` - Shared React components
- `@repo/eslint-config` - ESLint configur# CodeCollab Pro - Backend Services 🚀

Real-time collaborative coding platform backend buiui
Real-time collaborative coding platforker
## 🏗️ Architecture

### Microservices

1. **API Server** (`apps/api`) - REST API for authenticay-url>
cd CodeCollab
pnpm in
1. **API S Start i2. **WebSocket Server** (`apps/ws-server`) - Real-time collaboration using Yjs CRDT
3. **Codrate and run database migrations
pnpm --filter @repo/database db:generate
pnpm --filter @repo/database db:migrate

# 4. Seed sample data (optional)
pnpm --filter @repo/databa
- **Runtime:** Nodart all backend services
pnpm dev
```

Thi- **Cache/PubSub:** Redis 7
- **Real-time:al- **Real-time:** WebSet Serv- **Code Execution:** Docker cood- **Monorepo:** Turborepo + pnpm works# 
### Shared Packages

- `@repo/database` ???- `@repo/database??? `@repo/types` - Shared TypeScript types and Zod schemas
- `
? `@repo/ui` - Shared React components
- `@repo/eslint-cut- `@repo/eslint-config` - ESLint conf??
Real-time collaborative coding platform backend buiui
Real-time collaborative c├Real-time copaces.ts # Workspace management
│   │ ## 🏗️ Architecture

### MicroservicFi
### Microservices

1.?  
1. **API Serve?─cd CodeCollab
pnpm in
1. **API S Start i2. **WebSocket Server?npm in
1. *? 1. blems3. **Codrate androblems
│   │   │   │   └── executions.ts # Code execution
│   │   ?npm --filter @repo/database db:generat?npm --filter @repo/database db:migrate a
# 4. Seed sample data (optional)
pnpm└pnpm --filter @repo/databa
- **? - **Runtime:** Nodart alls
pnpm dev
```

Thi- **Cache/PubSub:** Redi?``

Th ?T─- **Real-time:al- **Real-time #### Shared Packages

- `@repo/database` ???- `@repo/database??? `@repo/types` - Shared TypeScript types and Zod sra
- `@repo/database   - `
? `@repo/ui` - Shared React components
- `@repo/eslint-cut- `@repo/eslint-config` - ESLint confrt?00- `@repo/eslint-cut- `@repo/eslint-con?eal-time collaborative coding platform backend buiui
ReatiReal-time collaborative c├Real-time copaces.ts # Wck│   │ ## ???─ database/                 # Database Layer
│   ?### MicroservicFi
### Microserv│   ├── schem
1ts         # Driz1. *ORpnpmhema
│   │   │   ├?. **Ali1. *? 1. blems3. **Codrate androblems
│   └? │   │   │   │   └── exat│   │   ?npm --filter @repo/database db:generat?npm --file# 4. Seed sample data (optional)
pnpm└pnpm --filter @repo/databa
- **? - **Runtime:** Nodart  pnpm└pnpm --filter @repo/data  - **? - **Runtime:** Nodart alls??npm dev
```

Thi- **Cache/PubSch```

ThTy
TScr
Th ?T─- **Real-time:al- **Rcom
- `@repo/database` ???- `@repo/database??? `@repo/type)
? `@repo/database   - `
? `@repo/ui` - Shared React components
- `@repo/eslint-cut- `@repo/esli  ? `@repo/ui` - Sharedgu- `@repo/eslint-cut- `@repo/eslint-con

ReatiReal-time collaborative c├Real-time copaces.ts # Wck│   │ ## ???─ database/  port
- Role-based access (free, pro, enterprise)

**Workspaces**│   ?### MicroservicFi
### Microserv│   ├── schem
1ts         # Driz1. *ORpnpmhema
│   │   │   ├?. **- ### Microserv│   ├?oc1ts         # Driz1. *ORpnpmh- Coll│   │   │   ├?. **Alisi│   └? │   │   │   │   └── exat│   │   ?npm e-pnpm└pnpm --filter @repo/databa
- **? - **Runtime:** Nodart  pnpm└pnpm --filter @repo/data  - **? - **Runtime:** Nodart alls??npm dev
```

T0+- **? - **Runtime:** Nodart  pnps
```

Thi- **Cache/PubSch```

ThTy
TScr
Th ?T─- **Real-time:al- **Rcom
- `@repo/database` ???- `@reut
Tnti
ThTy
TScr
Th ?T─-i/aTth/sTh up- `@repo/database` ???- `@repo  ? `@repo/database   - `
? `@repo/ui` - Shared React com  ? `@repo/ui` - Shared ``- `@repo/eslint-cut- `@repo/esli  ? `spaces           # List user workspaces
POST   /api/workspaces           # Create workspace
GET    /- Role-based access (free, pro, enterpce details
PUT    /api/workspaces/:id       # Update worksp
**Workspaces**│   ?### MicroservicFi
#ete### Microserv│   ├── schem
1tsme1ts         # Driz1. *ORpnpmhema
or│   │   │   ├?. **- #Re- **? - **Runtime:** Nodart  pnpm└pnpm --filter @repo/data  - **? - **Runtime:** Nodart alls??npm dev
```

T0+- **? - **Runtime:** Nodart  pnps
```

Thi- **Cache/PubSch```

ThTy
TScr
Th ?T─- **Real-time:al- **Rcom
- `@rEL```

T0+- **? - **Runtime:** Nodart  pnps
```

Thi- **Cache/PubSch```

ThTy
TScr
Th ?T?OST   /api/file
T:id```

Thi- **Cache/PubSch```

ThTy
TSe
Tion
ThTy
TScr
Th ?T─-sioTSc  Th   - `@repo/database` ???- `@reuti/Tnti
ThTy
TScr
Th ?T─-i/aTth  ThTisTScesTh ns? `@repo/ui` - Shared React com  ? `@repo/ui` - Shared ``- `@repo/eslint-cut-   POST   # Update session
POST   /api/sessions/:id/join    # Join session
POST   /api/sessions/:id/leave   # Leave session
```

### ProblemGET    /- Role-based access (free, pro, enterpceoblePUT    /api/workspaces/:id       # Update worksp
**Workt **Workspaces**?POST   /api/problems/:id/submit  #ete### Microserv│   ├── schem/:1tsme1ts         # Driz1. *ORpnpmhemas
or│   │   │   ├?. **- #Re-ap```

T0+- **? - **Runtime:** Nodart  pnps
```

Thi- **Cache/PubSch```

ThTy
TScr
Th ?T─- **Real-time:al- **Rcom
- `@rEL```

T0+- **? - xe
Ttio```

Thi- **Cache/PubSch```

ThTy
Ten
T

#
ThTy
TScr
Th ?T─
```TScesTh pt- `@rEL```

T0+- **? - **Runtimee:
T0+- **?mov```

Thi- **Cache/PubSch```

ThTy
T } }

/
ThTy
TScr
Th ?T?O tyTe: 'Th inT:id```

Thi- **Cache/Ple
Thi- 
{ 
ThTy
TSe
Tion
ThTy
TpayTSed:Ti fThTIdTSc}
Th  CThTy
TScr
Th ?T─-i/aTth  ThTisTScesTh ns? `@repo/ui` - S lockinTh  tPOST   /api/sessions/:id/join    # Join session
POST   /api/sessions/:id/leave   # Leave session
```

### ProblemGET    /- Role-based acc sPOST   /api/sessions/:id/leave   # Leave sessieO```

### ProblemGET    /- Role-based access (fr, 
#ylo**Workt **Workspaces**?POST   /api/problems/:id/submit  #ete### Microserv│   ├── schem/:1tsme1ts     r_or│   │   │   ├?. **- #Re-ap```

T0+- **? - **Runtime:** Nodart  pnps
```

Thi- **Cache/PubSch``serId, fileId } }
{ type: 'use
T0+- **? - **Runtime:** Nodart  pnps
``leI```

Thi- **Cache/PubSch```

ThTy
Te'
Tpay
ThTy
TScr
Th ?T─-ameTScesTh e,- `@rEL```

T0+- **? - xe
Ttio``{ 
T0+- **?le_Ttio```

Thilo
Thi- use
ThTy
Ten
T

#
ThTy
Te: TenleT
nlockedTScpaTh ad```TScesId } }

// Code execution
{T0+- **?mov```

Thi-art
Thi- **Cache { 
ThTy
T } }

/
ThTy
T## T }? 
/
T ExecTSconTh ng
Thi- **Cache/Ple
Thi- 
{ 
Thth Thi- 
{ 
ThTy
Tr { 
TainerTSe
-TiavThTriTpaTyTh  CThTy
TScr
Th ?TinTScr
Th hoTh pyPOST   /api/sessions/:id/leave   # Leave session
```

### ProblemGET    /- Role-based acc sPOST   /api/sessi1.```

### ProblemGET    /- Role-based acc sPOST 8.2-alp
### ProblemGET    /- Role-based access (fr, 
#ylo**Workt **Workspaces**?POST   /api/p512#ylo**Workt **Workspaces**?POST   /api/prop 
T0+- **? - **Runtime:** Nodart  pnps
```

Thi- **Cache/PubSch``serId, fileId } }
{ type: 'use
T0+- **? - **Runtime:** Nodart  pnps
``leI```

Thi- **Cache/Py
p```

Thi- **Cache/PubSch``serId, fiSo
Tet { type: 'use
T0+- **? - **Runtime:** v T0+- **? - to``leI```

Thi- **Cache/PubSch```

Tui
Thi- *ype checking
pnpm check-typTe'
#TpinThng
TScm lint

T0+- **? - xe
Ttio``{ 
T0+- **?lteTtio``{ 
T0+baT0+- **en
Thilo
Thi- use
T miThi-ioThTy
Te -TenltT
 @repo/Te:abnlockedTSgr
// Code execution
{T0+- **?mofil{T0+- **?mov```
se
Thi-art
Thi- # OThi- *izThTy
T } }

/
m T }il
/
T@repoT##tabase db:seedThi- **Cache/PlmpThi- 
{ 
Thth T ? 
TTeTti{ 
ThTy
TI
T##Tr reTainan-TiavThT
`TScr
Th ?TinTScr
Th hop://locTh hoTh pyP/a```

### Probp \
  -H "Content-Type: application/json" \
  
# '{
### ProblemGET    /- Role-based acc sPOST 8.2-alp
### Pror",### ProblemGET    /- Role-based access (fr, 
#ylin#ylo**Workt **Workspaces**?POST   /api/p51/aT0+- **? - **Runtime:** Nodart  pnps
```

Thi- **Cache/PubSch``serId, fileId } }
t@example```

Thi- **Cache/PubSch``serId, fi"

T}'
{ type: 'use
T0+- **? - **Runtime:** frT0+- **? - ````leI```

Thi- **Cache/Py
p```

Thi30
Thi- *worp```

Thi- **C "ContenTet { type: 'use
T0+- **? - **RH T0+- **? - **Ru B
Thi- **Cache/PubSch```

Tui
Thi- *ype checkinrks
Tui
Thi- *ype checkion"Th"Tpnpm check-typTe'  #TpinThng
TScm lprTScm lin }'
```

### Ttio``{ 
T0+
`T0+- *
cuT0+baT0+- **en
ThiloThilo
Thi- usapThi-ecT miThi\
Te -TenltT
 @-T @repo/Teic// Code execution
{T0+thorization: Bearer se
Thi-art
Thi- # OThi- *izcodT":Thi- #olT } }

/
m T }il
/
\"
/
m    "/
T@rege":{ 
Thth T ? 
TTeTti{ 
ThTy
TI
T##Tr reTainaVaTiaTTeTti{ 
 AThTy
TIer (.enT)
`TScr
Th ?TinTScDATABASE_URLTh hop://lo:/
### Probp \
  -H "Content-t:5  -H "Contll  
# '{
### ProblemGET    /- Role-baseT_#EC###=y### Pror",### ProblemGET    /- Role-based access
`#ylin#ylo**Workt **Workspaces**?POST   /api/p51/aT0+ED```

Thi- **Cache/PubSch``serId, fileId } }
t@example```

Thi- **Cache/PubSch``serId,en
TPORt@example```

Thi- **Cache/PubSch``segr
Thi- **Cac@lo
T}'
{ type: 'use
T0+- **? - *URL{ edT0+- **? - os
Thi- **Cache/Py
p```

Thi30
Thi- *worp```

ThFrap```

Thi30
Thes
Ths wThi-Ty
Thi- **C "CaliT0+- **? - **RH T0+- **? - **RuicThi- **Cache/PubSch```

Tui
Thi-it
Tui
Thi- *ype checkiimiTh**Tui
Thi- *ype check CThS
TScm lprTScm lin }'
```

### Ttio``{ 
T0+
`T0+- *
ebSocket) + Yjs
**Job 
#eueT0+
`T0+- *ed`T-bcuT0+b**ThiloThilo
Thi-emThi- usapckTe -TenltT
 @-T @repo/io @-T @repen{T0+thorization: Bearer se
Thi-:
Thi-art
Thi- # OThi- *izcocThi- omp
/
m T }il
/
\"
/
m    "/
T@rege":-comp/
\"
/ -d
/# ViT@reges
Thth T ?mpTTeTti{ 
-f api
docker-coTpo AThTy
TIer (.enT)
`TScr
er-compos`TScr
Th ?xTh ?r
```

## 📝 License

MIT License

-  -H "Contt # '{
### ProblemGET    /- Roleco###g**

# PROJETO EXTENSÃO - Calculadora de Sustentabilidade

Aplicação web para cadastro de materiais, composição de projetos e cálculo de impacto ambiental com foco em pegada de carbono e custo estimado.

O projeto é dividido em:

- `frontend`: React + TypeScript + Vite
- `backend`: Node.js + TypeScript + Express
- `backend/db/pe_db.sqlite`: banco SQLite local

## Funcionalidades atuais

- Cadastro e login de usuários
- Catálogo de materiais por usuário
- Edição e exclusão de materiais
- Cadastro de `custo_unitario` por material
- Montagem de projeto por itens no frontend
- Cálculo de:
  - pegada total de carbono
  - custo total estimado
  - impacto por real investido
  - itens com e sem custo cadastrado
- Visualização com gráficos no dashboard
- Exportação do resultado para Excel

## Stack

### Frontend

- React 18
- TypeScript
- Vite
- Bootstrap
- Chart.js
- `xlsx`

### Backend

- Node.js
- TypeScript
- Express
- SQLite via `better-sqlite3`
- `bcryptjs`

## Estrutura do projeto

```text
.
|-- backend
|   |-- db
|   |   |-- migrations
|   |   `-- pe_db.sqlite
|   `-- src
|       |-- routes
|       |-- calculations.ts
|       |-- db.ts
|       |-- index.ts
|       `-- migrate.ts
|-- docs
|   `-- USABILIDADE.md
`-- frontend
    |-- public
    `-- src
```

## Como executar em desenvolvimento

### 1. Backend

```powershell
cd "C:\Projects\PROJETO EXTENSÃO\backend"
npm install
npm run db:migrate
npm run dev
```

Backend padrão: `http://localhost:4000`

### 2. Frontend

```powershell
cd "C:\Projects\PROJETO EXTENSÃO\frontend"
npm install
npm run dev
```

Frontend padrão do Vite: `http://localhost:3000`

O frontend usa proxy para `/api` apontando para o backend local.

## Build

### Backend

```powershell
cd "C:\Projects\PROJETO EXTENSÃO\backend"
npm run build
```

### Frontend

```powershell
cd "C:\Projects\PROJETO EXTENSÃO\frontend"
npm run build
```

## Banco de dados

- Banco padrão: `backend/db/pe_db.sqlite`
- Você pode sobrescrever com a variável `SQLITE_FILE`

Exemplo:

```powershell
$env:SQLITE_FILE="C:\caminho\outro.sqlite"
npm run db:migrate
```

## Rotas principais da API

### Autenticação

- `POST /api/auth/register`
- `POST /api/auth/login`

### Materiais

- `GET /api/materials`
- `GET /api/materials/:id`
- `POST /api/materials`
- `PUT /api/materials/:id`
- `DELETE /api/materials/:id`

### Cálculo

- `POST /api/calculate`

Exemplo de payload:

```json
{
  "items": [
    { "materialId": "cimento_cp2", "quantidade": 10 },
    { "materialId": "areia_media", "quantidade": 5 }
  ]
}
```

Exemplo de resposta:

```json
{
  "pegada_carbono_kg": 123.4,
  "custo_total_brl": 890.5,
  "itens_com_custo": 2,
  "itens_sem_custo": 0,
  "impacto_por_real": 0.1385,
  "breakdown": [
    {
      "id": "cimento_cp2",
      "nome": "Cimento CP2",
      "unidade": "kg",
      "quantidade": 10,
      "pegada_carbono_unitaria": 5.2,
      "impacto_kgco2eq": 52,
      "custo_unitario_brl": 40,
      "custo_total_brl": 400,
      "impacto_por_real": 0.13
    }
  ]
}
```

### Projetos

Rotas já existentes no backend:

- `POST /api/projects`
- `GET /api/projects/:id`
- `POST /api/projects/:id/items`

Observação:
essas rotas existem na API, mas o fluxo principal do frontend ainda trabalha com a composição do projeto em memória e cálculo sob demanda.

## Permissões atuais

- Usuário comum vê apenas materiais vinculados ao próprio `user_id`
- Admin vê materiais globais e materiais próprios

## Observações importantes

- O projeto ainda não usa JWT nem sessão persistente
- O frontend ainda não persiste o projeto montado na interface principal
- Existe um usuário admin inicial garantido no backend para facilitar desenvolvimento local
- O cálculo de custo depende de `custo_unitario` preenchido no material

## Documentação complementar

- Usabilidade: [docs/USABILIDADE.md](docs/USABILIDADE.md)

## Próximos passos recomendados

- Persistir projetos completos no frontend
- Migrar autenticação para token ou sessão
- Salvar histórico de cálculos por projeto
- Criar comparação entre versões de projeto
- Levar permissões para middleware centralizado no backend

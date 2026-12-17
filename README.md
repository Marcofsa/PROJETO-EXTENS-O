# PROJETO EXTENSÃO - Calculadora de Sustentabilidade

Site: [https://calccarbo.onrender.com](https://calccarbo.onrender.com)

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
- Rascunho do projeto salvo automaticamente por usuário no navegador
- Sessão restaurada ao recarregar a página na mesma aba, com validação pela API
- Cálculo de:
  - pegada total de carbono
  - custo total estimado
  - impacto por real investido
  - itens com e sem custo cadastrado
- Visualização com gráficos no dashboard
- Exportação do resultado para Excel
- Comparação de versões da mesma unidade funcional para o ODS 12
- Estimativa de compra, sobra, reuso, reciclagem e descarte por material
- Indicadores de água, potencial de reciclagem, vida útil e origem dos fatores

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
- O backend aplica as migrações pendentes antes de iniciar, inclusive a tabela de versões salvas.

Exemplo:

```powershell
$env:SQLITE_FILE="C:\caminho\outro.sqlite"
npm run db:migrate
```

## Comparação ODS 12

1. Cadastre fatores de carbono, custo, água, potencial de reciclagem, vida útil, fonte e data de referência no material. Campos desconhecidos podem ficar vazios.
2. Monte a composição com a quantidade útil de cada item.
3. No painel ODS 12, informe a unidade funcional (por exemplo, `1 m² de parede`), as taxas de perda e a destinação estimada da sobra; salve a versão base.
4. Ajuste a composição e salve uma alternativa com a mesma unidade funcional. Selecione as duas versões para comparar.

A compra estimada é `quantidade útil / (1 - perda/100)`. A sobra é a compra menos a quantidade útil. Reuso, reciclagem e descarte dividem essa sobra; não geram créditos ambientais automáticos. Carbono, custo e água usam a compra estimada multiplicada pelo fator por unidade. Os resultados são fotografias dos fatores no momento do salvamento. Uma comparação fica incompleta quando faltar o fator correspondente em qualquer item.

## Rotas principais da API

### Autenticação

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`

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

### ODS 12

- `GET /api/ods12/versions`
- `POST /api/ods12/versions`
- `DELETE /api/ods12/versions/:id`

Essas rotas usam o token retornado pelo cadastro ou login no cabeçalho `Authorization: Bearer <token>`.

## Permissões atuais

- Usuário comum vê apenas materiais vinculados ao próprio `user_id`
- Admin vê materiais globais e materiais próprios

## Observações importantes

- O token de sessão fica no armazenamento da aba e é validado ao recarregar a página; a sessão no backend dura até um dia
- O rascunho da composição fica salvo neste navegador por usuário. Ainda não há sincronização de projetos entre dispositivos
- Existe um usuário admin inicial garantido no backend para facilitar desenvolvimento local
- O cálculo de custo depende de `custo_unitario` preenchido no material

## Documentação complementar

- Usabilidade: [docs/USABILIDADE.md](docs/USABILIDADE.md)

## Próximos passos recomendados

- Sincronizar projetos completos com a API para acesso entre dispositivos
- Aplicar a autenticação por sessão às demais rotas da API
- Salvar histórico de cálculos por projeto
- Criar comparação entre versões de projeto
- Levar permissões para middleware centralizado no backend

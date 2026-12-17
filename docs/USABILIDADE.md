# Documentação Técnica de Usabilidade

## Objetivo

A Calculadora de Sustentabilidade permite:

- cadastrar materiais
- montar uma composição de projeto
- calcular pegada de carbono total
- calcular custo estimado total
- comparar custo e impacto por item

O foco atual da aplicação é apoiar análises rápidas de materiais de construção com leitura visual simples.

## Público-alvo

- alunos
- pesquisadores
- gestores de projetos
- administradores do catálogo de materiais

## Requisitos mínimos

- navegador moderno: Chrome, Edge, Firefox ou Safari
- backend ativo, por padrão em `http://localhost:4000`
- frontend ativo, por padrão em `http://localhost:3000`

## Acesso

1. Inicie backend e frontend conforme o [README.md](../README.md).
2. Abra a interface web no navegador.
3. Faça login ou crie uma conta.

Observação:
a primeira conta criada por cadastro recebe permissão de administrador.

## Fluxo principal de uso

### 1. Autenticação

Na tela inicial, o usuário pode:

- entrar com email e senha
- criar uma nova conta

Validações atuais:

- email é obrigatório
- senha é obrigatória
- senha deve ter pelo menos 6 caracteres

Mensagens comuns:

- `Preencha email e senha.`
- `A senha deve ter ao menos 6 caracteres.`
- `Email já cadastrado.`
- `Email ou senha inválidos.`

### 2. Catálogo de materiais

Após login, o usuário pode abrir e manter o catálogo de materiais.

Recursos disponíveis:

- cadastrar material
- editar material
- excluir material
- buscar por nome
- filtrar por categoria

Campos usados no fluxo principal:

- `id`
- `nome`
- `categoria`
- `unidade`
- `pegada_carbono`
- `custo_unitario`
- `consumo_agua`, `potencial_reciclagem`, `vida_util`
- `fonte_dados`, `data_referencia`

Regras de permissão atuais:

- usuário comum acessa apenas materiais do próprio usuário
- administrador acessa materiais globais e materiais próprios

Boas práticas:

- usar nomes claros e padronizados
- manter categorias consistentes
- preencher `custo_unitario` sempre que possível para liberar o comparativo financeiro
- padronizar unidades como `kg`, `m2`, `m3`, `un`

### 3. Montagem do projeto

O projeto é montado na interface por meio da inclusão de itens.

Cada item contém:

- material selecionado
- quantidade

Recursos disponíveis:

- buscar material antes de selecionar
- adicionar item ao projeto
- remover item do projeto
- limpar todos os itens

Comportamento atual:

- os itens e o nome da composição são salvos automaticamente neste navegador, separados por usuário
- ao entrar novamente no mesmo navegador, o rascunho é restaurado
- ao recarregar a página na mesma aba, a sessão é validada pela API e restaurada se ainda estiver ativa

### 4. Cálculo de impacto e custo

Ao clicar em `Calcular impacto`, a interface envia os itens para a API.

O backend retorna:

- pegada total de carbono
- custo total estimado
- quantidade de itens com custo preenchido
- quantidade de itens sem custo preenchido
- impacto por real investido
- breakdown detalhado por item

Lógica atual:

- `impacto = quantidade x pegada_carbono`
- `custo_total_item = quantidade x custo_unitario`
- `impacto_por_real = impacto / custo_total_item`

Se um item não tiver `custo_unitario`, ele:

- continua participando do cálculo de carbono
- não entra no custo total
- é sinalizado no aviso da interface

### 5. Visualização do resultado

Depois do cálculo, a interface mostra:

- pegada total
- leitura retornada pela API
- custo total
- maior emissor
- maior item em custo
- impacto por custo
- melhor eficiência entre os itens com preço

Também são exibidos:

- gráfico de impacto por item
- gráfico de custo x impacto por item
- gráfico de maiores emissores
- tabela detalhada com quantidade, coeficiente, impacto, custo total e impacto por real

### 6. Exportação

O botão `Exportar Excel` gera uma planilha com múltiplas abas.

Conteúdo exportado:

- resumo
- itens
- top de emissões
- comparativo custo x impacto

Isso permite levar a análise para apresentação, auditoria ou refinamento externo.

### Comparação ODS 12

No painel ODS 12, informe a unidade funcional, as taxas de perda, reuso e reciclagem de cada item e salve uma versão. Faça o mesmo para uma alternativa que cumpra a mesma função. A comparação mostra diferenças de compra por material, carbono, custo e água, além da destinação estimada das sobras. Os detalhes de cada versão mostram fatores, unidades, fonte e data cadastrados. Indicadores com fatores ausentes aparecem como incompletos.

### 7. Tema e status de rede

Recursos auxiliares da interface:

- alternância entre tema claro e escuro
- indicador online/offline

Objetivo:

- melhorar legibilidade
- informar rapidamente se a aplicação está conectada

## Boas práticas de uso

- mantenha o catálogo revisado antes de calcular
- preencha `custo_unitario` para os materiais relevantes
- evite misturar unidades para o mesmo tipo de material
- revise materiais com maior impacto antes de exportar o relatório
- use o filtro por categoria para manter o catálogo navegável

## Mensagens e resolução de problemas

### Falha ao carregar materiais

Possíveis causas:

- backend desligado
- erro de conexão
- usuário sem acesso aos materiais esperados

Ação recomendada:

- verificar se a API está ativa em `http://localhost:4000`

### Falha ao autenticar

Possíveis causas:

- email inválido
- senha incorreta
- backend indisponível

Ação recomendada:

- revisar credenciais
- testar novo login

### Falha ao salvar ou remover material

Possíveis causas:

- conexão indisponível
- permissão insuficiente
- erro de dados no material

Ação recomendada:

- confirmar login atual
- revisar os campos obrigatórios

### Falha ao calcular impacto

Possíveis causas:

- nenhum item no projeto
- item com material inexistente
- backend indisponível

Ação recomendada:

- revisar a composição
- tentar novo cálculo após recarregar os materiais

## Limitações conhecidas

- o rascunho da composição é local ao navegador e não é sincronizado entre dispositivos
- a sessão restaurada depende de um token válido no backend e do armazenamento da aba
- alterações no catálogo são imediatas e não possuem versionamento
- o cálculo financeiro depende da existência de `custo_unitario`
- as rotas de projetos existem no backend, mas ainda não dirigem o fluxo principal do frontend

## Suporte

Em caso de erro ou comportamento inesperado:

- registre o problema no repositório
- anexe contexto do fluxo executado
- informe se o erro ocorreu no login, catálogo, cálculo ou exportação

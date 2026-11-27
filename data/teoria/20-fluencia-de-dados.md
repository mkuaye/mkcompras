# Fluência de Dados

## Análise de dados e aprendizado de máquina

### Tipos de análise e técnicas de aprendizado
questoes: rfb-2022-auditor-p1#71, rfb-2022-analista-p1#56, rfb-2022-analista-p1#57, rfb-2022-analista-p1#58, rfb-2022-analista-p1#59

#### Quatro tipos de análise

| Tipo | Pergunta | Exemplo |
|---|---|---|
| **Descritiva** | o que aconteceu? | painéis, médias, tendências |
| **Diagnóstica** | por que aconteceu? | análise de causas |
| **Preditiva** | o que vai acontecer? | modelos de previsão |
| **Prescritiva** | o que fazer? | **otimização**, simulação, recomendação da melhor solução |

#### Aprendizado supervisionado (dados rotulados)

- **Classificação:** regressão logística, árvores, **Random Forest**, SVM, k-NN, **Naive Bayes** (usa o teorema de Bayes: calcula as probabilidades a priori de cada classe e as condicionais de cada atributo dada a classe, supondo atributos independentes, e escolhe a classe mais provável).
- **Regressão:** regressão linear (prevê valor numérico).

#### Aprendizado não supervisionado

- **Agrupamento (clustering):** K-Means, K-Medoids, **DBSCAN** (por densidade), **GMM** (misturas gaussianas), hierárquico.
- **Redução de dimensionalidade:** **PCA** projeta os dados nas direções de maior variância, representando-os com menos variáveis.

#### Séries temporais

- **Média móvel simples de k pontos:** a previsão é a média dos k últimos valores.
- Suavização exponencial, ARIMA (tendência e sazonalidade).

#### Resumo

- Prescritiva = melhor ação (otimização).
- Regressão linear não é clustering.
- PCA = redução de dimensionalidade.

### Avaliação de modelos de classificação
questoes: rfb-2022-auditor-p1#72, rfb-2022-analista-p1#60

#### Matriz de confusão

- **VP** (verdadeiro positivo), **VN** (verdadeiro negativo), **FP** (falso positivo — **erro tipo I**), **FN** (falso negativo — **erro tipo II**).

#### Métricas

- **Acurácia** = (VP + VN) / total.
- **Precisão** = VP / (VP + FP): dos que o modelo disse "positivo", quantos eram.
- **Sensibilidade (recall)** = VP / (VP + FN): dos positivos reais, quantos o modelo achou.
- **Especificidade** = VN / (VN + FP).
- **F1-score** = 2 · precisão · recall / (precisão + recall).

#### Qual métrica priorizar

- Falso negativo caro (diagnóstico de câncer, fraude) → priorize **recall**.
- Falso positivo caro (bloquear e-mail legítimo) → priorize **precisão**.
- Há **trade-off**: baixar o limiar para reduzir FN tende a aumentar FP.
- **Overfitting:** o modelo decora o treino e generaliza mal. Treinar mais "a qualquer custo" piora o problema; use validação, regularização e parada antecipada.

#### Resumo

- Recall = VP/(VP + FN); precisão = VP/(VP + FP).
- Doença grave → recall.

### IA responsável e processamento de linguagem natural
questoes: rfb-2022-auditor-p1#73, rfb-2022-auditor-p1#75, rfb-2022-analista-p1#61, rfb-2022-analista-p1#62

#### IA responsável × IA explicável

- **IA responsável:** desenvolvimento e uso **éticos e legais** ao longo de todo o ciclo de vida, considerando impactos sociais. Princípios usuais: justiça (não discriminação), **transparência**, **explicabilidade**, **privacidade**, **segurança** e robustez, responsabilização.
- **IA explicável (XAI):** capacidade de explicar **como** o modelo decidiu. É **um componente** da IA responsável, não sinônimo dela. Uma IA pode ser responsável em vários aspectos e ainda assim opaca.

#### Processamento de linguagem natural (PLN)

- Envolve **compreensão e geração** de linguagem humana.
- Tarefas: tokenização, análise morfológica e sintática, **análise semântica** (sentido, desambiguação), reconhecimento de entidades, análise de sentimentos, tradução, sumarização, perguntas e respostas.
- Aplicações: **assistentes virtuais**, chatbots, **recuperação de informação** e buscadores; integra-se a reconhecimento e síntese de **voz**.

#### Resumo

- XAI é parte da IA responsável.
- Desambiguar = análise semântica.

## Big Data e programação

### Big Data e computação em nuvem
questoes: rfb-2022-auditor-p1#74, rfb-2022-analista-p1#63

#### Os "Vs"

Volume, velocidade, variedade, veracidade e valor.

#### Hadoop × Spark

- **Hadoop:** HDFS (armazenamento distribuído) + **MapReduce**, que grava resultados intermediários em **disco**; bom para grandes lotes.
- **Spark:** processamento **em memória** (RDDs, DataFrames), muito mais rápido em tarefas iterativas e interativas; pode rodar sobre o HDFS.

#### Serviços de nuvem para dados

| Função | AWS | Azure | Google Cloud |
|---|---|---|---|
| Armazenamento de objetos | S3 | Blob Storage | Cloud Storage |
| Processamento (Hadoop/Spark) | EMR | HDInsight | Dataproc |
| Análise/consultas | Athena, Redshift | Synapse, Data Lake Analytics | **BigQuery** |
| Streaming | Kinesis | Stream Analytics, Event Hubs | Pub/Sub, Dataflow |

**Elastic Beanstalk, App Service e App Engine** são PaaS para **hospedar aplicações**, não serviços de Big Data.

#### Resumo

- Spark = memória; MapReduce = disco.
- App Engine/Beanstalk/App Service = hospedagem de aplicações.

### Programação em Python e R
questoes: rfb-2022-auditor-p1#76, rfb-2022-auditor-p1#78, rfb-2022-analista-p1#64, rfb-2022-analista-p1#65, rfb-2022-analista-p1#66

#### Python

- `range(início, fim, passo)`: o fim **não** entra. `range(10, 1, -2)` → 10, 8, 6, 4, 2.
- Fatiamento `L[a:b]`: do índice a até b − 1 (índices começam em 0).
- `a, b = b, a % b`: atribuição simultânea — é o núcleo do **algoritmo de Euclides** (MDC).
- Iteradores: uma classe com `__iter__` (devolve o iterador) e `__next__` (devolve o próximo valor); `iter(obj)` chama `__iter__` e `next(it)` chama `__next__`.
- `lambda a: a - int(a/2)`: função anônima (para pares, divide por 2).

#### R

- Vetores com **`c(...)`**: `palavras <- c("manga", "pera")`.
- Funções: `nome <- function(args) { ... }`; o valor devolvido é o da última expressão (ou `return()`); `print(x)` devolve x de forma invisível.
- `grep(padrão, vetor)` devolve os **índices** dos elementos que contêm o padrão; `vetor[grep(...)]` devolve os próprios elementos.
- **Recursão:** a função se chama com um argumento menor até a condição de parada; os `print` feitos **depois** da chamada recursiva aparecem na **volta** (do caso base para o inicial).

#### Resumo

- Python: fim do range e do fatiamento é exclusivo.
- R: vetor com c(); grep devolve índices.

## Bancos de dados

### SQL: NULL, subconsultas e divisão relacional
questoes: rfb-2022-auditor-p1#77, rfb-2022-auditor-p1#80, rfb-2022-analista-p1#69, rfb-2022-analista-p1#70

#### Lógica de três valores

Com NULL, uma comparação pode dar **verdadeiro**, **falso** ou **desconhecido** (unknown).

| Operação | Resultado |
|---|---|
| T OR ? | T |
| F OR ? | ? |
| T AND ? | ? |
| F AND ? | F |
| NOT ? | ? |

- `x = NULL` é **sempre unknown** (mesmo se x for NULL). Use `IS NULL` / `IS NOT NULL`.
- O `WHERE` só devolve linhas em que a condição é **verdadeira**: `WHERE A = NULL` não devolve nada.

#### Subconsultas

- `EXISTS (subconsulta)`: verdadeiro se a subconsulta devolver ao menos uma linha.
- `IN (subconsulta)`: verdadeiro se o valor estiver no conjunto devolvido.
- Num `DELETE` com subconsulta correlacionada, as linhas a apagar são decididas sobre a **instância inicial**.

#### Divisão relacional ("quem fez todos")

Para listar quem venceu **todos** os torneios, use **dupla negação**: não existe torneio para o qual não exista vitória do tenista.

```sql
select distinct Tenista from Vencedores v1
where not exists (
  select * from Vencedores v2
  where not exists (
    select * from Vencedores v3
    where v2.Torneio = v3.Torneio
      and v1.Tenista = v3.Tenista))
```

SQL não tem `for all`.

#### Resumo

- `= NULL` nunca é verdadeiro.
- "Todos" em SQL = NOT EXISTS ... NOT EXISTS.

### Triggers, NoSQL e teorema CAP
questoes: rfb-2022-auditor-p1#79, rfb-2022-analista-p1#67, rfb-2022-analista-p1#68

#### Triggers

Disparam **automaticamente** em INSERT, UPDATE ou DELETE numa tabela, para qualquer aplicação ou usuário — ideais para **trilhas de auditoria**. Stored procedures precisam ser chamadas; views são consultas salvas.

#### Categorias NoSQL

| Tipo | Característica | Exemplos |
|---|---|---|
| **Chave-valor** | o mais simples e rápido; valor opaco associado a uma chave; sem esquema | Redis, DynamoDB |
| **Documento** | documentos JSON/BSON com estrutura consultável | MongoDB |
| **Colunar (wide-column)** | famílias de colunas, grandes volumes distribuídos | Cassandra, HBase |
| **Grafo** | nós e arestas, foco em relacionamentos | Neo4j |

#### Teorema CAP (Brewer)

Um sistema distribuído não garante ao mesmo tempo **Consistency** (consistência), **Availability** (disponibilidade) e **Partition tolerance** (tolerância a partição). Como partições acontecem, na prática escolhe-se entre consistência e disponibilidade durante a falha.

#### Resumo

- Auditoria de INSERT/UPDATE → trigger.
- Velocidade e sem esquema → chave-valor.
- CAP = consistência, disponibilidade, tolerância a partição.

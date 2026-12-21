# Fluência de Dados

## Análise de dados e aprendizado de máquina

### Tipos de análise e técnicas de aprendizado
questoes: rfb-2022-auditor-p1#71, rfb-2022-analista-p1#56, rfb-2022-analista-p1#57, rfb-2022-analista-p1#58, rfb-2022-analista-p1#59

Fluência em Dados é matéria nova no edital da Receita e foi cobrada em dez questões na prova de Auditor de 2022. Esta aula organiza o vocabulário básico: os **tipos de análise** de dados, os **tipos de aprendizado de máquina** e as técnicas que a FGV mais cita, com a pergunta "qual técnica resolve este problema?".

#### Os quatro tipos de análise

| Tipo | Pergunta | Exemplo na Receita |
|---|---|---|
| **Descritiva** | O que aconteceu? | painel com a arrecadação por setor no último ano |
| **Diagnóstica** | Por que aconteceu? | investigar por que a arrecadação de um setor caiu |
| **Preditiva** | O que vai acontecer? | modelo que estima a probabilidade de um contribuinte sonegar |
| **Prescritiva** | O que devemos fazer? | sistema que recomenda quais contribuintes fiscalizar, dada a capacidade da equipe |

A complexidade e o valor crescem da descritiva para a prescritiva.

```pergunta
?: Um modelo que estima, para cada contribuinte, a probabilidade de omissão de receitas no próximo ano faz análise:
- Descritiva
- Diagnóstica
+ Preditiva
- Prescritiva
!: Estimar o que vai acontecer é análise preditiva. Recomendar a ação (quem fiscalizar) seria prescritiva.
```

#### Aprendizado de máquina: supervisionado, não supervisionado e por reforço

- **Supervisionado:** o modelo aprende com dados **rotulados** (cada exemplo tem a resposta certa).
  - **Classificação:** a saída é uma **categoria** (fraude/não fraude, spam/não spam). Algoritmos: regressão **logística**, **árvores de decisão**, **random forest**, **SVM**, **k-NN**, **Naive Bayes**, redes neurais.
  - **Regressão:** a saída é um **número contínuo** (valor da arrecadação, preço). Algoritmos: regressão **linear**, árvores de regressão, *gradient boosting*.
- **Não supervisionado:** os dados **não têm rótulo**; o modelo procura estrutura.
  - **Agrupamento (*clustering*):** forma grupos de itens parecidos. **k-means** (o analista escolhe o número k de grupos), agrupamento **hierárquico** (dendrograma), **DBSCAN** (por densidade, detecta ruído).
  - **Regras de associação:** "quem compra A também compra B" (algoritmo **Apriori**; medidas de **suporte**, **confiança** e **lift**).
  - **Redução de dimensionalidade:** **PCA** (componentes principais) resume muitas variáveis em poucas.
  - **Detecção de anomalias:** encontra observações fora do padrão (útil para fraude sem histórico rotulado).
- **Por reforço:** um **agente** aprende por **tentativa e erro**, recebendo **recompensas** ou penalidades do ambiente (jogos, robótica).
- **Semissupervisionado:** poucos dados rotulados e muitos sem rótulo.

```pergunta
?: A Receita quer dividir os contribuintes em grupos de perfil parecido, sem saber de antemão quais grupos existem. A técnica adequada é:
- Regressão linear
- Classificação com árvore de decisão
+ Agrupamento (clustering), como o k-means
- Aprendizado por reforço
!: Sem rótulos e com o objetivo de formar grupos, é aprendizado não supervisionado por agrupamento.
```

#### Conceitos de treinamento

- **Conjunto de treino** (o modelo aprende), **de validação** (ajusta hiperparâmetros) e **de teste** (mede o desempenho final em dados **nunca vistos**).
- **Validação cruzada (k-fold):** divide os dados em k partes e treina k vezes, testando em cada parte; dá uma estimativa mais estável.
- **Sobreajuste (*overfitting*):** o modelo decora o treino, inclusive o ruído, e vai **mal em dados novos** (erro de treino baixo, de teste alto). Combate-se com mais dados, modelos mais simples, **regularização** (Lasso, Ridge), poda de árvores e validação cruzada.
- **Subajuste (*underfitting*):** o modelo é simples demais e vai mal até no treino.
- **Viés × variância:** modelos simples têm alto viés; modelos complexos, alta variância. O ideal equilibra os dois.
- **Hiperparâmetros** (definidos antes do treino, como o k do k-means ou a profundidade da árvore) × **parâmetros** (aprendidos no treino, como os coeficientes da regressão).
- **Engenharia de atributos (*features*):** criar e transformar variáveis; **normalização** é importante para algoritmos baseados em distância, como k-NN e k-means.

```pergunta
?: Um modelo tem 99% de acerto nos dados de treino e 70% nos dados de teste. O problema provável é:
+ Sobreajuste (overfitting)
- Subajuste (underfitting)
- Falta de dados de treino rotulados
- Uso de aprendizado por reforço
!: Desempenho muito melhor no treino que no teste indica que o modelo decorou o treino e não generaliza.
```

#### Mineração de dados e o processo CRISP-DM

O **CRISP-DM** organiza um projeto de dados em seis fases: **entendimento do negócio**, **entendimento dos dados**, **preparação dos dados** (a fase que mais consome tempo), **modelagem**, **avaliação** e **implantação**. O processo é **iterativo**: pode-se voltar a fases anteriores.

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Uma equipe de inteligência fiscal dispõe de 50 mil declarações já fiscalizadas, cada uma marcada como "com irregularidade" ou "sem irregularidade", e quer prever o resultado para novas declarações. Assinale a afirmativa correta.

- (A) Trata-se de aprendizado não supervisionado, porque o objetivo é descobrir grupos.
- (B) Trata-se de um problema de regressão, porque a saída é numérica.
- (C) Trata-se de classificação supervisionada, e uma árvore de decisão ou uma regressão logística são técnicas possíveis.
- (D) O k-means é a técnica mais adequada, porque exige dados rotulados.
- (E) Para avaliar o modelo, basta medir o acerto nos mesmos dados usados no treino.

**Gabarito: C.** Dados rotulados e saída categórica: classificação supervisionada. (A) erra: há rótulos. (B) erra: a saída é uma categoria. (D) erra: o k-means é não supervisionado. (E) erra: é preciso testar em dados não usados no treino, para detectar sobreajuste.

#### Resumo

- Análises: descritiva (o que), diagnóstica (por que), preditiva (o que vai), prescritiva (o que fazer).
- Supervisionado: classificação (categoria) e regressão (número). Não supervisionado: agrupamento (k-means), associação (Apriori), PCA, anomalias. Reforço: agente e recompensas.
- Treino, validação, teste; validação cruzada; sobreajuste (treino bom, teste ruim) × subajuste.
- Hiperparâmetros antes do treino; normalizar para métodos de distância.
- CRISP-DM: negócio, dados, preparação, modelagem, avaliação, implantação.

### Avaliação de modelos de classificação
questoes: rfb-2022-auditor-p1#72, rfb-2022-analista-p1#60

Um modelo de classificação só é útil se soubermos medir **o quanto ele acerta, e em quê**. A FGV cobra a **matriz de confusão** e as métricas que saem dela: **acurácia**, **precisão**, **revocação** (sensibilidade), **especificidade** e **F1**, além da curva **ROC**. A pegadinha mais comum é a acurácia enganosa em dados **desbalanceados**.

#### Matriz de confusão

Para um modelo que detecta **fraude** (classe positiva):

| | Previsto: fraude | Previsto: não fraude |
|---|---|---|
| **Real: fraude** | **VP** (verdadeiro positivo) | **FN** (falso negativo) |
| **Real: não fraude** | **FP** (falso positivo) | **VN** (verdadeiro negativo) |

- **Falso positivo** (erro tipo I): o modelo acusa fraude onde não há. Custo: fiscalização inútil, incômodo ao contribuinte honesto.
- **Falso negativo** (erro tipo II): o modelo deixa passar uma fraude. Custo: receita perdida.

#### As métricas

| Métrica | Fórmula | Pergunta que responde |
|---|---|---|
| **Acurácia** | (VP + VN) / total | Quantos acertos no geral? |
| **Precisão** | VP / (VP + FP) | Dos que o modelo apontou como fraude, quantos eram? |
| **Revocação** (*recall*, sensibilidade) | VP / (VP + FN) | Das fraudes reais, quantas o modelo achou? |
| **Especificidade** | VN / (VN + FP) | Dos honestos, quantos o modelo reconheceu como honestos? |
| **F1** | 2 × precisão × revocação / (precisão + revocação) | Equilíbrio entre precisão e revocação (média harmônica) |

**Exemplo.** De 1.000 declarações, 50 são fraude. O modelo aponta 60 como fraude, das quais 40 são fraude de verdade.

- VP = 40; FP = 60 − 40 = 20; FN = 50 − 40 = 10; VN = 1.000 − 40 − 20 − 10 = 930.
- Acurácia = (40 + 930)/1.000 = **97%**.
- Precisão = 40/60 ≈ **66,7%**.
- Revocação = 40/50 = **80%**.
- Especificidade = 930/950 ≈ **97,9%**.
- F1 = 2 × 0,667 × 0,8 / (0,667 + 0,8) ≈ **72,7%**.

```pergunta
?: No exemplo acima, qual métrica responde "das fraudes que existem, quantas o modelo encontrou"?
- Precisão, 66,7%
+ Revocação, 80%
- Acurácia, 97%
- Especificidade, 97,9%
!: Revocação (sensibilidade) = VP/(VP + FN) = 40/50. Precisão é a proporção de acertos entre os apontados.
```

#### A armadilha da acurácia

Com classes **desbalanceadas**, a acurácia engana. Se só 1% das declarações é fraude, um modelo que diz "**nunca é fraude**" tem **99% de acurácia** e **revocação zero**: não acha fraude nenhuma.

- Em problemas desbalanceados, olhe **precisão, revocação, F1** e a **AUC**.
- Técnicas para o desbalanceamento: **reamostragem** (*oversampling* da classe rara, como o SMOTE, ou *undersampling* da comum), **pesos** maiores para a classe rara e ajuste do **limiar** de decisão.

```pergunta
?: Só 2% dos contribuintes de uma base são sonegadores. Um modelo que classifica todos como não sonegadores tem acurácia de:
- 2%
- 50%
+ 98%
- 100%
!: Acerta todos os 98% honestos e erra os 2% sonegadores: acurácia de 98%, mas revocação zero. Por isso a acurácia não basta em dados desbalanceados.
```

#### Precisão × revocação: o limiar

- Os classificadores costumam dar uma **probabilidade**, e o **limiar** (por exemplo, 0,5) decide a classe.
- **Baixar o limiar** aponta mais casos como positivos: **aumenta a revocação** e **reduz a precisão** (mais falsos positivos).
- **Subir o limiar** faz o contrário.
- A escolha depende do **custo dos erros**: em triagem de doenças graves, prioriza-se a revocação; numa fiscalização com equipe pequena, pode-se priorizar a precisão, para não gastar auditores com falsos positivos.

#### Curva ROC e AUC

- A **curva ROC** mostra, para cada limiar, a **taxa de verdadeiros positivos** (revocação) contra a **taxa de falsos positivos** (1 − especificidade).
- A **AUC** (área sob a curva) vai de 0,5 (modelo **aleatório**, a diagonal) a 1 (modelo **perfeito**). Não depende de um limiar específico.
- Para **regressão**, as métricas são outras: **erro médio absoluto (MAE)**, **erro quadrático médio (MSE)**, sua raiz (**RMSE**) e o **R²**.

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Um modelo de seleção para fiscalização foi testado em 200 empresas, das quais 40 tinham irregularidade. O modelo apontou 50 empresas, e 30 delas tinham irregularidade. Assinale a afirmativa correta.

- (A) A precisão do modelo é 75%.
- (B) A revocação do modelo é 60%.
- (C) O modelo produziu 10 falsos negativos e 20 falsos positivos.
- (D) A acurácia do modelo é 90%.
- (E) A especificidade do modelo é 80%.

**Gabarito: C.** VP = 30; FP = 50 − 30 = **20**; FN = 40 − 30 = **10**; VN = 200 − 30 − 20 − 10 = 140. (A) erra: precisão = 30/50 = 60%. (B) erra: revocação = 30/40 = 75%. (D) erra: acurácia = (30 + 140)/200 = 85%. (E) erra: especificidade = 140/160 = 87,5%.

#### Resumo

- Matriz de confusão: VP, FP (alarme falso), FN (fraude que passou), VN.
- Acurácia (acertos gerais), precisão (acertos entre os apontados), revocação ou sensibilidade (achados entre os reais), especificidade (honestos reconhecidos), F1 (média harmônica de precisão e revocação).
- Dados desbalanceados: a acurácia engana; use precisão, revocação, F1 e AUC; reamostragem e pesos.
- Baixar o limiar aumenta a revocação e reduz a precisão.
- ROC: verdadeiros positivos × falsos positivos; AUC de 0,5 (aleatório) a 1 (perfeito). Regressão: MAE, MSE, RMSE, R².

### IA responsável e processamento de linguagem natural
questoes: rfb-2022-auditor-p1#73, rfb-2022-auditor-p1#75, rfb-2022-analista-p1#61, rfb-2022-analista-p1#62

Dois temas que a FGV juntou na prova de Auditor de 2022: o uso **responsável** da inteligência artificial (viés, explicabilidade, privacidade) e o **processamento de linguagem natural (PLN)**, que permite à máquina ler textos, como notas fiscais, petições e respostas a intimações.

#### Princípios da IA responsável

- **Justiça e não discriminação:** o modelo não deve tratar grupos de forma injusta. O **viés** costuma vir dos **dados históricos**: se a fiscalização do passado se concentrou num setor, o modelo "aprende" que aquele setor é mais suspeito, e o ciclo se repete (**retroalimentação**).
- **Transparência e explicabilidade:** é preciso entender **por que** o modelo decidiu. Modelos como árvores de decisão e regressão são **interpretáveis**; redes neurais profundas são "**caixas-pretas**" e pedem técnicas de explicação (como **SHAP** e **LIME**, que mostram o peso de cada variável numa decisão).
- **Privacidade e proteção de dados:** a **LGPD** (Lei 13.709/2018) exige base legal, finalidade, necessidade e segurança; o titular tem direito a pedir **revisão** de decisões tomadas **unicamente** com base em tratamento automatizado (LGPD, art. 20). Técnicas: **anonimização**, **pseudonimização**, minimização de dados.
- **Responsabilização (*accountability*) e supervisão humana:** decisões de alto impacto devem ter um humano no circuito (*human in the loop*). Na Receita, o modelo **seleciona**, mas quem lavra o auto é o **Auditor**, que responde pelo ato.
- **Robustez e segurança:** o modelo deve resistir a dados manipulados (ataques adversariais) e ser monitorado contra a **deriva** (*drift*): quando o comportamento dos dados muda, o desempenho cai.

```pergunta
?: Um modelo de seleção treinado com fiscalizações antigas passa a apontar quase só empresas de um setor que foi muito fiscalizado no passado. O problema é:
- Subajuste
+ Viés herdado dos dados históricos, com risco de retroalimentação
- Falta de explicabilidade apenas
- Excesso de dados de treino
!: O modelo reproduz a escolha passada de onde fiscalizar, não necessariamente onde há mais irregularidade. Os novos dados confirmam o viés, que se retroalimenta.
```

#### Etapas do PLN

1. **Tokenização:** dividir o texto em unidades (**tokens**): palavras, subpalavras ou sinais.
2. **Normalização:** caixa baixa, remoção de acentos e pontuação, quando útil.
3. **Remoção de *stopwords*:** palavras muito frequentes e pouco informativas ("de", "a", "o", "que").
4. **Stemming × lematização:**
   - **Stemming** corta o **radical** por regras, sem garantir palavra real ("tributação", "tributário" → "tribut").
   - **Lematização** reduz à forma de **dicionário** (lema), considerando a classe gramatical ("fiscalizaram" → "fiscalizar"; "melhores" → "bom").
5. **Representação** do texto em números:
   - **Bag of words:** conta a frequência de cada palavra, **ignorando a ordem**.
   - **TF-IDF:** pondera a frequência do termo no documento (TF) pela **raridade** dele no conjunto (IDF). Palavras comuns em todos os documentos têm peso baixo; palavras características de um documento, peso alto.
   - **N-gramas:** sequências de n palavras ("dívida ativa" é um bigrama).
   - **Embeddings** (Word2Vec, GloVe, e os contextuais, como BERT): vetores densos em que palavras de **sentido parecido** ficam **próximas**. Nos embeddings **contextuais**, a mesma palavra tem vetores diferentes conforme o contexto ("banco" de sentar e "banco" financeiro).

```pergunta
?: Qual técnica reduz "fiscalizaram", "fiscalizando" e "fiscalizou" à forma de dicionário "fiscalizar"?
- Tokenização
- Remoção de stopwords
+ Lematização
- Bag of words
!: A lematização devolve o lema (forma de dicionário). O stemming só corta o radical, sem garantir uma palavra real.
```

#### Tarefas de PLN

- **Classificação de textos:** spam, assunto de uma petição, sentimento (**análise de sentimento**: positivo, negativo, neutro).
- **Reconhecimento de entidades nomeadas (NER):** achar nomes de **pessoas**, **empresas**, **lugares**, datas e valores no texto (extrair CNPJ e valores de um contrato).
- **Extração de informação**, **sumarização**, **tradução automática**, **perguntas e respostas** e **modelagem de tópicos** (LDA, não supervisionada).
- **Similaridade de textos:** comparar documentos pelo **cosseno** entre seus vetores (detectar petições copiadas).

#### Modelos de linguagem grandes (LLMs)

- Baseados na arquitetura **Transformer**, com o mecanismo de **atenção**, que permite considerar todas as palavras da frase ao mesmo tempo.
- São **pré-treinados** em grandes volumes de texto e podem ser **ajustados** (*fine-tuning*) ou orientados por instruções (*prompts*).
- **IA generativa** cria texto, imagem ou código.
- **Riscos:** **alucinação** (respostas plausíveis, mas falsas), vazamento de dados sigilosos inseridos nos prompts, vieses do treino. Mitigações: **RAG** (geração aumentada por recuperação, que busca a resposta em documentos confiáveis), revisão humana e regras de uso de dados.

```pergunta
?: Um modelo de linguagem responde, com segurança, citando um artigo de lei que não existe. Esse fenômeno é chamado de:
- Sobreajuste
+ Alucinação
- Tokenização
- Deriva de conceito
!: Alucinação é a geração de conteúdo plausível, mas falso. Mitiga-se com recuperação de fontes confiáveis (RAG) e verificação humana.
```

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Uma equipe quer agrupar 100 mil respostas de contribuintes a intimações por assunto, sem rótulos prévios, e depois identificar nelas CNPJs e valores citados. Assinale a combinação de técnicas mais adequada.

- (A) Regressão linear para os assuntos e stemming para os CNPJs.
- (B) Modelagem de tópicos ou agrupamento sobre vetores TF-IDF para os assuntos, e reconhecimento de entidades nomeadas para CNPJs e valores.
- (C) Análise de sentimento para os assuntos e bag of words para os CNPJs.
- (D) Classificação supervisionada para os assuntos, que dispensa rótulos, e tokenização para os valores.
- (E) Remoção de stopwords para os assuntos e lematização para os CNPJs.

**Gabarito: B.** Sem rótulos, agrupar por assunto é tarefa não supervisionada (tópicos ou clustering); extrair CNPJs e valores é NER. (A) e (C) usam técnicas de outra finalidade. (D) erra: a classificação supervisionada exige rótulos. (E) traz só etapas de pré-processamento.

#### Resumo

- IA responsável: justiça (viés dos dados, retroalimentação), explicabilidade (SHAP, LIME), privacidade (LGPD, revisão de decisão automatizada), supervisão humana, robustez e deriva.
- PLN: tokenização, normalização, stopwords, stemming (radical) × lematização (lema).
- Representação: bag of words (sem ordem), TF-IDF (raridade pesa), n-gramas, embeddings (sentido próximo, vetores próximos).
- Tarefas: classificação, sentimento, NER, sumarização, tópicos, similaridade por cosseno.
- LLMs: Transformer e atenção; riscos de alucinação e vazamento; RAG e revisão humana.

## Big Data e programação

### Big Data e computação em nuvem
questoes: rfb-2022-auditor-p1#74, rfb-2022-analista-p1#63

A Receita lida com bilhões de documentos fiscais eletrônicos por ano. Esta aula cobre o que a FGV pergunta sobre **Big Data** (os Vs, o ecossistema Hadoop e Spark, data lake e data warehouse) e sobre **computação em nuvem** (modelos de serviço e de implantação).

#### Os Vs do Big Data

- **Volume:** quantidade enorme de dados.
- **Velocidade:** dados gerados e processados rapidamente, muitas vezes em **tempo real** (*streaming*).
- **Variedade:** dados **estruturados** (tabelas), **semiestruturados** (JSON, XML, como a NF-e) e **não estruturados** (textos, imagens, áudio).
- **Veracidade:** confiabilidade e qualidade dos dados.
- **Valor:** a utilidade que se extrai deles.

```pergunta
?: O arquivo XML de uma nota fiscal eletrônica é um exemplo de dado:
- Estruturado
+ Semiestruturado
- Não estruturado
- Analógico
!: XML e JSON têm marcações (tags) que dão organização, mas sem o esquema rígido de uma tabela relacional: são semiestruturados.
```

#### Processamento distribuído

- **Hadoop:** ecossistema de código aberto para guardar e processar dados em **clusters** de máquinas comuns.
  - **HDFS:** sistema de arquivos **distribuído**, que divide os arquivos em blocos e os **replica** em vários nós (tolerância a falhas).
  - **MapReduce:** modelo de programação em duas fases: **Map** (processa os pedaços em paralelo, gerando pares chave-valor) e **Reduce** (agrega os resultados por chave). Grava resultados intermediários em **disco**.
  - **YARN:** gerencia os recursos do cluster.
- **Apache Spark:** processa em **memória** (RAM), sendo muito mais rápido que o MapReduce em tarefas iterativas, como aprendizado de máquina. Tem módulos para SQL, *streaming*, ML (MLlib) e grafos.
- **Kafka:** plataforma de **mensageria** e *streaming* de eventos em tempo real.
- **Escalabilidade horizontal** (*scale out*: mais máquinas) × **vertical** (*scale up*: máquina mais potente). Big Data aposta na horizontal.

```pergunta
?: A principal vantagem do Apache Spark sobre o MapReduce tradicional é:
+ O processamento em memória, mais rápido em tarefas iterativas
- Não precisar de um cluster de máquinas
- Armazenar dados de forma relacional com ACID
- Dispensar a divisão dos dados em partes
!: O Spark mantém os dados em memória entre as etapas; o MapReduce grava resultados intermediários em disco.
```

#### Armazenamento analítico

| | **Data warehouse** | **Data lake** |
|---|---|---|
| Dados | **estruturados**, tratados e integrados | **brutos**, de qualquer tipo |
| Esquema | **na escrita** (*schema-on-write*): define-se antes de carregar | **na leitura** (*schema-on-read*): define-se ao consultar |
| Usuários | analistas de negócio, relatórios | cientistas de dados, exploração |
| Processo | **ETL** (extrair, transformar, carregar) | **ELT** (extrair, carregar, transformar depois) |

- **Data mart:** recorte do data warehouse para uma área (só a fiscalização, por exemplo).
- **Lakehouse:** combina o armazenamento barato do lake com a organização do warehouse.
- **OLTP × OLAP:** sistemas **transacionais** (OLTP: muitas transações curtas, como o registro de cada nota) × sistemas **analíticos** (OLAP: consultas agregadas sobre grandes volumes, em cubos com operações de **drill-down**, **roll-up**, **slice** e **dice**).
- **Modelo dimensional:** **tabela fato** (medidas numéricas, como o valor das notas) cercada de **tabelas dimensão** (quem, quando, onde, o quê). O **esquema estrela** tem dimensões desnormalizadas; o **floco de neve**, dimensões normalizadas.

#### Computação em nuvem

**Características essenciais (NIST):** autoatendimento sob demanda, amplo acesso pela rede, **agrupamento de recursos** (*multi-tenancy*), **elasticidade rápida** e **serviço medido** (paga-se pelo uso).

**Modelos de serviço:**

| Modelo | O provedor entrega | O cliente gerencia | Exemplo |
|---|---|---|---|
| **IaaS** | infraestrutura: servidores virtuais, rede, armazenamento | sistema operacional, aplicações e dados | máquinas virtuais |
| **PaaS** | plataforma de desenvolvimento e execução | as aplicações e os dados | ambiente para publicar sistemas, bancos gerenciados |
| **SaaS** | a aplicação pronta | só o uso e os dados | e-mail, editores de texto na web |

**Modelos de implantação:** **pública** (recursos compartilhados de um provedor), **privada** (uso exclusivo de uma organização), **híbrida** (combina as duas) e **comunitária** (compartilhada por organizações com interesses comuns).

```pergunta
?: Um órgão contrata servidores virtuais e instala neles o sistema operacional e os seus próprios sistemas. O modelo de serviço é:
+ IaaS
- PaaS
- SaaS
- Nuvem comunitária
!: O provedor entrega a infraestrutura; o cliente gerencia o sistema operacional e as aplicações. É IaaS.
```

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Sobre Big Data e armazenamento analítico, assinale a afirmativa correta.

- (A) O data lake exige que o esquema dos dados seja definido antes da carga.
- (B) O HDFS armazena cada arquivo inteiro em um único nó, sem replicação.
- (C) Sistemas OLTP são otimizados para consultas analíticas agregadas sobre grandes volumes históricos.
- (D) No modelo dimensional, a tabela fato guarda as medidas numéricas e se relaciona com as tabelas dimensão.
- (E) A elasticidade da nuvem significa que os recursos contratados não podem ser alterados durante o contrato.

**Gabarito: D.** É a definição do modelo dimensional. (A) erra: no lake, o esquema é definido na leitura. (B) erra: o HDFS divide em blocos e replica. (C) descreve o OLAP. (E) erra: elasticidade é ampliar ou reduzir recursos rapidamente.

#### Resumo

- Vs: volume, velocidade, variedade (estruturado, semiestruturado, não estruturado), veracidade, valor.
- Hadoop: HDFS (blocos replicados), MapReduce (map e reduce, em disco), YARN. Spark: em memória. Kafka: streaming. Escala horizontal.
- Warehouse (tratado, schema-on-write, ETL) × lake (bruto, schema-on-read, ELT); OLTP × OLAP; fato e dimensões, estrela e floco de neve.
- Nuvem: autoatendimento, rede, pooling, elasticidade, serviço medido. IaaS, PaaS, SaaS. Pública, privada, híbrida, comunitária.

### Programação em Python e R
questoes: rfb-2022-auditor-p1#76, rfb-2022-auditor-p1#78, rfb-2022-analista-p1#64, rfb-2022-analista-p1#65, rfb-2022-analista-p1#66

A FGV cobra trechos curtos de código em **Python** e **R** e pergunta o resultado. Não é preciso programar bem: é preciso conhecer as **estruturas de dados**, a **indexação** (Python começa em 0; R começa em 1), o **fatiamento** e as funções mais comuns de análise de dados (pandas e data frames do R). Foram duas questões na prova de Auditor de 2022.

#### Python: tipos e estruturas

- Tipos básicos: `int`, `float`, `str`, `bool` (`True`/`False`) e `None`.
- **Lista** `[1, 2, 3]`: ordenada e **mutável**. **Tupla** `(1, 2, 3)`: ordenada e **imutável**. **Conjunto** `{1, 2, 3}`: **sem ordem** e **sem repetição**. **Dicionário** `{"IR": 27.5, "IPI": 10}`: pares **chave-valor**.
- **Indexação começa em 0**, e índices **negativos** contam do fim: em `x = [10, 20, 30, 40]`, `x[0]` é 10 e `x[-1]` é 40.
- **Fatiamento** `x[início:fim:passo]`: o **fim é exclusivo**. `x[1:3]` é `[20, 30]`; `x[:2]` é `[10, 20]`; `x[::-1]` inverte a lista.
- `len(x)` dá o tamanho; `range(5)` gera 0, 1, 2, 3, 4 (o 5 fica de fora); `range(2, 10, 3)` gera 2, 5, 8.
- **Divisão:** `7 / 2` é 3.5; `7 // 2` é 3 (divisão inteira); `7 % 2` é 1 (resto); `2 ** 3` é 8 (potência).
- **Indentação** define os blocos (`if`, `for`, `def`).

```pergunta
?: Em Python, qual é o resultado de x[1:4] se x = [5, 10, 15, 20, 25]?
- [5, 10, 15, 20]
+ [10, 15, 20]
- [10, 15, 20, 25]
- [15, 20, 25]
!: O índice começa em 0 e o fim do fatiamento é exclusivo: posições 1, 2 e 3, ou seja, 10, 15 e 20.
```

#### Python: controle e funções

```python
def aliquota(base):
    if base <= 2000:
        return 0
    elif base <= 5000:
        return 0.15
    else:
        return 0.275

valores = [1500, 3000, 8000]
print([aliquota(v) for v in valores])   # [0, 0.15, 0.275]
```

- **List comprehension:** `[v * 2 for v in valores if v > 2000]` cria lista filtrada e transformada: `[6000, 16000]`.
- **Mutabilidade:** `b = a` faz `b` apontar para a **mesma** lista; alterar `b` altera `a`. Para copiar, `b = a.copy()` ou `b = a[:]`.

#### pandas, o "Excel" do Python

- `import pandas as pd`; `df = pd.read_csv("notas.csv")`.
- `df.head()` mostra as primeiras linhas; `df.shape` dá (linhas, colunas); `df.describe()` traz estatísticas.
- **Selecionar:** `df["valor"]` (coluna); `df[df["valor"] > 1000]` (filtro); `df.loc[linha, coluna]` (por **rótulo**); `df.iloc[0, 2]` (por **posição**).
- **Agrupar:** `df.groupby("uf")["valor"].sum()` soma o valor por UF.
- **Ausentes:** `df.isna()` identifica, `df.dropna()` remove, `df.fillna(0)` preenche.
- **Juntar tabelas:** `pd.merge(df1, df2, on="cnpj", how="left")`, como um `LEFT JOIN`.

```pergunta
?: Em pandas, qual comando soma a coluna "valor" para cada "uf"?
- df.sum("uf", "valor")
+ df.groupby("uf")["valor"].sum()
- df["uf"].sum("valor")
- df.loc["uf"].sum()
!: groupby agrupa pelas UFs, seleciona a coluna "valor" e soma em cada grupo.
```

#### R: o essencial

- **Atribuição** com `<-` (também aceita `=`).
- **Vetor:** `x <- c(10, 20, 30, 40)`. **Indexação começa em 1**: `x[1]` é 10. **Índice negativo exclui**: `x[-1]` é `20 30 40` (diferente do Python!).
- `x[2:3]` é `20 30` (em R, o intervalo **inclui** o fim). `seq(1, 10, by = 3)` gera 1, 4, 7, 10.
- **Operações vetorizadas:** `x * 2` multiplica cada elemento; `x > 15` dá `FALSE TRUE TRUE TRUE`; `x[x > 15]` filtra.
- `length(x)`, `sum(x)`, `mean(x)`, `sd(x)` (desvio padrão **amostral**).
- **Ausentes:** `NA`. `mean(c(1, NA, 3))` dá `NA`; com `na.rm = TRUE`, dá 2.
- **Estruturas:** `list` (elementos de tipos diferentes), `matrix`, `factor` (categorias) e **`data.frame`** (tabela). Acesso a coluna: `df$valor`; filtro: `df[df$valor > 1000, ]` (linha, coluna).
- **Funções úteis:** `summary(df)`, `table(df$uf)` (frequências), `aggregate(valor ~ uf, data = df, FUN = sum)`, `merge(df1, df2, by = "cnpj")`, `lm(y ~ x, data = df)` (regressão linear).
- **tidyverse/dplyr:** `df %>% filter(valor > 1000) %>% group_by(uf) %>% summarise(total = sum(valor))`.

```pergunta
?: Em R, se x <- c(5, 10, 15, 20), qual é o resultado de x[-2]?
- 15
- 5 10 15
+ 5 15 20
- 20
!: Em R, o índice negativo exclui o elemento daquela posição (a 2ª, o 10). Em Python, x[-2] seria o penúltimo.
```

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Considere o código Python:

```python
notas = [1200, 300, 4500, 800, 2500]
altas = [n for n in notas if n > 1000]
print(len(altas), altas[-1], sum(notas[1:3]))
```

O que é impresso?

- (A) 3 2500 4800
- (B) 3 1200 4800
- (C) 2 2500 5700
- (D) 3 2500 1500
- (E) 4 2500 4800

**Gabarito: A.** `altas` = [1200, 4500, 2500]: tamanho 3; o último (`altas[-1]`) é 2500. `notas[1:3]` = [300, 4500], soma 4800. (B) pega o primeiro em vez do último. (C) erra a contagem e o fatiamento. (D) soma as posições erradas. (E) conta mal os maiores que 1000.

#### Resumo

- Python: lista (mutável), tupla (imutável), conjunto (sem repetição), dicionário (chave-valor). Índice começa em 0; negativo conta do fim; fatia com fim exclusivo; `//` e `%`.
- pandas: `loc` (rótulo) × `iloc` (posição), filtro booleano, `groupby`, `merge`, `isna`/`fillna`.
- R: `<-`; índice começa em 1; negativo exclui; `2:3` inclui o fim; vetorização; `NA` e `na.rm = TRUE`; data.frame com `df$coluna`; `lm` para regressão.

## Bancos de dados

### SQL: NULL, subconsultas e divisão relacional
questoes: rfb-2022-auditor-p1#77, rfb-2022-auditor-p1#80, rfb-2022-analista-p1#69, rfb-2022-analista-p1#70

SQL é a linguagem para consultar bancos de dados relacionais, e a FGV cobrou duas questões dela na prova de Auditor de 2022, ambas com pegadinhas: o comportamento do **NULL**, as **subconsultas** com `IN`, `EXISTS` e `NOT IN`, e a **divisão relacional** ("quem fez **todos**"). Esta aula usa as tabelas `Contribuinte(cnpj, nome, uf)` e `Nota(id, cnpj, valor, ano)`.

#### Estrutura e ordem de execução

```sql
SELECT uf, SUM(valor) AS total
FROM Contribuinte c JOIN Nota n ON c.cnpj = n.cnpj
WHERE ano = 2025
GROUP BY uf
HAVING SUM(valor) > 1000000
ORDER BY total DESC;
```

- A ordem **lógica** de execução é: **FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY**.
- **WHERE** filtra **linhas** antes de agrupar; **HAVING** filtra **grupos** depois de agrupar (e pode usar agregações).
- Por isso o apelido criado no SELECT (`total`) pode ser usado no ORDER BY, mas não no WHERE.

#### Junções

- **INNER JOIN:** só as linhas com correspondência nas duas tabelas.
- **LEFT JOIN:** todas as linhas da tabela da **esquerda**, com NULL onde não há correspondência na direita. Achar contribuintes **sem** notas: `LEFT JOIN ... WHERE n.id IS NULL`.
- **RIGHT JOIN:** o espelho do LEFT. **FULL OUTER JOIN:** todas as linhas das duas.
- **CROSS JOIN:** produto cartesiano (todas as combinações): m × n linhas.

```pergunta
?: Qual junção retorna todos os contribuintes, inclusive os que não têm nenhuma nota, com NULL nas colunas da nota?
- INNER JOIN de Contribuinte com Nota
+ LEFT JOIN de Contribuinte com Nota
- CROSS JOIN de Contribuinte com Nota
- RIGHT JOIN de Contribuinte com Nota
!: O LEFT JOIN preserva todas as linhas da tabela da esquerda (Contribuinte). O RIGHT, com essa ordem, preservaria as notas.
```

#### NULL e a lógica de três valores

NULL significa **valor desconhecido ou ausente**, e qualquer comparação com ele dá **UNKNOWN** (desconhecido), nem verdadeiro nem falso.

| Operação | Resultado |
|---|---|
| TRUE OR UNKNOWN | TRUE |
| FALSE OR UNKNOWN | UNKNOWN |
| TRUE AND UNKNOWN | UNKNOWN |
| FALSE AND UNKNOWN | FALSE |
| NOT UNKNOWN | UNKNOWN |

- `x = NULL` é **sempre UNKNOWN**, mesmo se x for NULL. Use **`IS NULL`** e **`IS NOT NULL`**.
- O **WHERE** só devolve linhas em que a condição é **TRUE**: as UNKNOWN são descartadas.
- **Agregações ignoram NULL:** `COUNT(*)` conta **todas as linhas**; `COUNT(coluna)` conta só as **não nulas**; `SUM` e `AVG` ignoram os NULL (o AVG divide pelo número de não nulos).
- Operações aritméticas com NULL dão NULL: `valor + NULL` é NULL. `COALESCE(valor, 0)` troca NULL por 0.

```pergunta
?: A coluna "valor" tem os registros 100, NULL e 200. Quais são, respectivamente, COUNT(*), COUNT(valor) e AVG(valor)?
- 3, 3 e 100
+ 3, 2 e 150
- 2, 2 e 150
- 3, 2 e 100
!: COUNT(*) conta as 3 linhas; COUNT(valor) ignora o NULL (2); AVG = (100 + 200)/2 = 150, sem contar o NULL.
```

#### Subconsultas

- **`IN (subconsulta)`:** verdadeiro se o valor está no conjunto devolvido.
- **`EXISTS (subconsulta)`:** verdadeiro se a subconsulta devolve **pelo menos uma linha** (não importa o conteúdo).
- **Subconsulta correlacionada:** usa colunas da consulta externa e é avaliada para cada linha dela.
- **A armadilha do `NOT IN` com NULL:** se a subconsulta devolver **algum NULL**, `x NOT IN (...)` nunca é TRUE (vira UNKNOWN), e a consulta pode não devolver **nada**. `NOT EXISTS` não tem esse problema.
- **`ANY`/`SOME`** e **`ALL`:** `valor > ALL (subconsulta)` exige ser maior que todos; `> ANY`, maior que pelo menos um.

```pergunta
?: A subconsulta (SELECT cnpj FROM Nota) devolve alguns valores NULL. A consulta SELECT nome FROM Contribuinte WHERE cnpj NOT IN (SELECT cnpj FROM Nota) devolve:
- Os contribuintes sem nota, normalmente
+ Nenhuma linha, porque a comparação com o NULL torna o NOT IN desconhecido
- Todos os contribuintes
- Um erro de sintaxe
!: x NOT IN (a, b, NULL) equivale a x <> a AND x <> b AND x <> NULL; o último termo é UNKNOWN, então o resultado nunca é TRUE.
```

#### Divisão relacional: "quem fez todos"

SQL não tem "para todo". Para achar os contribuintes que emitiram notas em **todos os anos** da tabela `Ano(ano)`, usa-se a **dupla negação**: "não existe ano em que não exista nota do contribuinte".

```sql
SELECT c.nome FROM Contribuinte c
WHERE NOT EXISTS (
  SELECT * FROM Ano a
  WHERE NOT EXISTS (
    SELECT * FROM Nota n
    WHERE n.cnpj = c.cnpj AND n.ano = a.ano));
```

Alternativa por contagem: agrupar por contribuinte e exigir `COUNT(DISTINCT ano) = (SELECT COUNT(*) FROM Ano)`.

#### Outros pontos que caem

- `DISTINCT` remove linhas repetidas. `UNION` junta resultados **sem** repetição; `UNION ALL` mantém as repetidas; `INTERSECT` e `EXCEPT` (ou `MINUS`) fazem interseção e diferença.
- `LIKE 'Ab%'` (começa com Ab; `%` = qualquer sequência, `_` = um caractere). `BETWEEN 10 AND 20` inclui os extremos.
- **DDL** (CREATE, ALTER, DROP), **DML** (SELECT, INSERT, UPDATE, DELETE), **DCL** (GRANT, REVOKE), **DTL** (COMMIT, ROLLBACK).
- **Chave primária** (única e não nula) e **chave estrangeira** (referencia outra tabela, garantindo a integridade referencial).

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

A tabela `Nota` tem 5 linhas, com os valores 100, 200, NULL, 300 e NULL. Considere a consulta:

```sql
SELECT COUNT(*), COUNT(valor), SUM(valor), AVG(valor)
FROM Nota WHERE valor > 150 OR valor IS NULL;
```

O resultado é:

- (A) 5, 3, 600, 200
- (B) 4, 2, 500, 250
- (C) 4, 4, 500, 125
- (D) 2, 2, 500, 250
- (E) 4, 2, 500, 125

**Gabarito: B.** O WHERE mantém 200, 300 e os dois NULL (o `IS NULL` é TRUE para eles): 4 linhas. `COUNT(valor)` = 2 (só os não nulos); `SUM` = 500; `AVG` = 500/2 = 250. (C) e (E) dividem por 4, como se o NULL contasse. (D) esquece as linhas com NULL no COUNT(*).

#### Resumo

- Ordem lógica: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY. WHERE filtra linhas; HAVING, grupos.
- INNER (só correspondências), LEFT (todas da esquerda; `IS NULL` acha quem não tem par), FULL, CROSS (m × n).
- NULL: comparação dá UNKNOWN; use IS NULL; WHERE descarta o UNKNOWN; COUNT(*) conta tudo, COUNT(col) e AVG ignoram NULL.
- NOT IN com NULL na subconsulta não devolve nada; prefira NOT EXISTS.
- "Para todo" = dupla negação com NOT EXISTS, ou contagem.

### Triggers, NoSQL e teorema CAP
questoes: rfb-2022-auditor-p1#79, rfb-2022-analista-p1#67, rfb-2022-analista-p1#68

Esta aula fecha a parte de bancos de dados: os **triggers** (gatilhos) dos bancos relacionais, as propriedades **ACID** das transações, os bancos **NoSQL** e o **teorema CAP**, que explica as escolhas dos sistemas distribuídos.

#### Triggers

Um **trigger** é um procedimento executado **automaticamente** pelo banco quando ocorre um evento numa tabela.

- **Evento:** `INSERT`, `UPDATE` ou `DELETE`.
- **Momento:** **`BEFORE`** (antes da operação, útil para **validar** ou ajustar os dados) ou **`AFTER`** (depois, útil para **auditoria** e atualizações em outras tabelas). Em views, `INSTEAD OF`.
- **Granularidade:** **`FOR EACH ROW`** (uma execução por linha afetada) ou por **comando** (*statement*, uma execução por comando, mesmo que ele afete mil linhas).
- **`OLD` e `NEW`:** dão acesso aos valores **antes** e **depois** da mudança. No INSERT só existe NEW; no DELETE, só OLD; no UPDATE, os dois.
- **Usos:** trilhas de **auditoria** (gravar quem alterou o quê), regras de negócio complexas, manter totais atualizados.
- **Cuidados:** lógica escondida, dificuldade de depuração e **disparo em cascata** (um trigger que dispara outro).

```pergunta
?: Um órgão quer registrar, numa tabela de auditoria, o valor antigo e o novo sempre que um servidor alterar o valor de um débito. A solução mais adequada é:
- Um trigger BEFORE DELETE que usa apenas NEW
+ Um trigger AFTER UPDATE, por linha, que grava OLD.valor e NEW.valor
- Uma view com UNION ALL
- Um índice na coluna valor
!: A alteração é um UPDATE; o registro de auditoria cabe num AFTER UPDATE por linha, que tem acesso ao valor antigo (OLD) e ao novo (NEW).
```

#### Transações e ACID

- **Atomicidade:** a transação é **tudo ou nada**; se uma parte falha, tudo é desfeito (**rollback**).
- **Consistência:** a transação leva o banco de um estado **válido** a outro, respeitando as regras de integridade.
- **Isolamento:** transações concorrentes não interferem umas nas outras (níveis: *read uncommitted*, *read committed*, *repeatable read*, *serializable*; os problemas evitados são leitura suja, leitura não repetível e leitura fantasma).
- **Durabilidade:** depois do **commit**, a mudança persiste, mesmo com queda do sistema.

#### NoSQL

Bancos **não relacionais**, criados para grande volume, escalabilidade **horizontal** e esquemas **flexíveis**. Quatro tipos principais:

| Tipo | Como guarda | Exemplos | Bom para |
|---|---|---|---|
| **Chave-valor** | pares chave → valor, como um dicionário | Redis, DynamoDB | cache, sessões, acesso muito rápido por chave |
| **Documento** | documentos JSON/BSON com estrutura variável | MongoDB, Couchbase | catálogos, cadastros com campos que variam |
| **Colunar (família de colunas)** | linhas com conjuntos de colunas agrupadas | Cassandra, HBase | grandes volumes de escrita, séries temporais |
| **Grafo** | **nós** e **arestas** (relacionamentos) | Neo4j | redes de relacionamento: **sócios em comum, laranjas, grupos econômicos** |

- **BASE** (*Basically Available, Soft state, Eventual consistency*) é a filosofia de muitos NoSQL: disponibilidade alta e **consistência eventual** (os dados convergem com o tempo), em contraste com o ACID.
- NoSQL não significa "sem SQL": vários oferecem linguagens parecidas, e o nome se lê como "*not only SQL*".

```pergunta
?: Para investigar redes de empresas ligadas por sócios em comum e identificar possíveis laranjas, o tipo de banco NoSQL mais adequado é:
- Chave-valor
- Documento
- Colunar
+ Grafo
!: Bancos de grafo modelam entidades como nós e vínculos como arestas, e percorrem relacionamentos de vários níveis com eficiência.
```

#### Teorema CAP

Num sistema **distribuído**, diante de uma **partição de rede** (falha de comunicação entre nós), não é possível garantir ao mesmo tempo as três propriedades:

- **C (Consistência):** todos os nós veem **o mesmo dado** ao mesmo tempo (toda leitura recebe a escrita mais recente).
- **A (Disponibilidade):** toda requisição recebe **resposta**, mesmo que não seja a mais recente.
- **P (Tolerância a partição):** o sistema continua funcionando apesar de falhas de comunicação entre os nós.

Como **partições acontecem** em sistemas distribuídos, a escolha real é entre **CP** (prioriza consistência e pode recusar requisições durante a partição, como o HBase e o MongoDB na configuração padrão) e **AP** (prioriza disponibilidade e aceita dados temporariamente desatualizados, como o Cassandra e o DynamoDB). Um banco relacional num único servidor é tratado como **CA**, porque não é distribuído.

```pergunta
?: Durante uma falha de comunicação entre dois data centers, um sistema continua respondendo em ambos, mesmo que um deles mostre dados desatualizados por alguns segundos. Pelo teorema CAP, ele priorizou:
+ Disponibilidade e tolerância a partição (AP)
- Consistência e tolerância a partição (CP)
- Consistência e disponibilidade (CA)
- As três propriedades ao mesmo tempo
!: Responder sempre, mesmo com dado desatualizado, durante a partição, é a escolha AP, com consistência eventual.
```

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Sobre bancos de dados, assinale a afirmativa correta.

- (A) Um trigger FOR EACH ROW é executado uma única vez por comando, independentemente do número de linhas afetadas.
- (B) Em um trigger de DELETE, os valores da linha excluída estão disponíveis em NEW.
- (C) Bancos NoSQL orientados a documento exigem que todos os documentos de uma coleção tenham exatamente os mesmos campos.
- (D) Pelo teorema CAP, durante uma partição de rede, um sistema distribuído precisa escolher entre consistência e disponibilidade.
- (E) A atomicidade garante que, depois do commit, os dados não se percam em caso de falha.

**Gabarito: D.** Com a partição, só se garante C ou A. (A) descreve o trigger por comando. (B) erra: no DELETE, os valores estão em OLD. (C) erra: o esquema é flexível. (E) descreve a durabilidade; a atomicidade é o "tudo ou nada".

#### Resumo

- Trigger: evento (INSERT, UPDATE, DELETE), momento (BEFORE para validar, AFTER para auditar), por linha ou por comando; OLD e NEW.
- ACID: atomicidade (tudo ou nada), consistência, isolamento, durabilidade (após o commit).
- NoSQL: chave-valor (Redis), documento (MongoDB), colunar (Cassandra), grafo (Neo4j, redes de sócios). BASE e consistência eventual.
- CAP: com partição, escolha entre consistência (CP) e disponibilidade (AP).

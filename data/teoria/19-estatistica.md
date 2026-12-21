# Estatística

## Estatística descritiva

### Medidas de posição e de dispersão
questoes: rfb-2022-auditor-p1#27, rfb-2022-analista-p1#32

A estatística descritiva resume um conjunto de dados em poucos números: onde os dados se concentram (**posição**) e quanto se espalham (**dispersão**). A FGV cobra cálculo direto e, sobretudo, **propriedades** que dispensam conta: o que acontece com a média e o desvio padrão quando se soma ou se multiplica uma constante.

#### Medidas de posição

- **Média aritmética:** soma dos valores ÷ quantidade. **Média ponderada:** Σ(xᵢ × pᵢ) / Σpᵢ.
- **Mediana:** valor central dos dados **ordenados**. Com n **ímpar**, é o termo de posição (n + 1)/2; com n **par**, a média dos dois centrais.
- **Moda:** valor **mais frequente**. Pode não existir (amodal) ou haver mais de uma (bimodal).
- **Quartis e percentis:** dividem os dados ordenados em 4 ou 100 partes. Q2 = mediana. A **amplitude interquartil** é Q3 − Q1.

**Exemplo.** Dados: 2, 3, 3, 5, 7, 10. Média = 30/6 = **5**. Mediana = (3 + 5)/2 = **4**. Moda = **3**.

- A **média** é sensível a valores extremos (*outliers*); a **mediana** e a moda, não. Por isso a renda costuma ser descrita pela mediana.
- **Assimetria:** se média > mediana > moda, a distribuição é **assimétrica à direita** (cauda longa para valores altos, como a renda); se média < mediana < moda, assimétrica à esquerda; se as três coincidem, simétrica.

```pergunta
?: Em um conjunto de salários, a média é R$ 9.000 e a mediana é R$ 5.000. Isso indica que:
- A distribuição é simétrica
+ Há valores muito altos puxando a média, com assimetria à direita
- Metade dos salários é maior que R$ 9.000
- A moda é necessariamente maior que R$ 9.000
!: Média bem acima da mediana indica cauda à direita: poucos salários altos elevam a média. Metade dos salários fica acima da mediana (5.000), não da média.
```

#### Medidas de dispersão

- **Amplitude:** maior − menor valor.
- **Variância populacional:** σ² = Σ(xᵢ − μ)² / **N**. **Amostral:** s² = Σ(xᵢ − x̄)² / (**n − 1**). O n − 1 corrige o viés da amostra.
- **Fórmula prática:** σ² = (média dos quadrados) − (quadrado da média) = E(X²) − [E(X)]².
- **Desvio padrão:** raiz quadrada da variância, na **mesma unidade** dos dados.
- **Coeficiente de variação (CV):** desvio padrão ÷ média. É **adimensional** e compara a dispersão de conjuntos com médias ou unidades diferentes. Quanto menor, mais homogêneo.

**Exemplo.** Dados: 2, 4, 6 (população). Média 4. Desvios: −2, 0, 2. Quadrados: 4, 0, 4. σ² = 8/3 ≈ **2,67**; σ ≈ **1,63**. Pela fórmula prática: média dos quadrados = (4 + 16 + 36)/3 = 56/3; menos 4² = 16: 56/3 − 48/3 = 8/3. ✔

```pergunta
?: Dois setores têm salário médio de R$ 4.000 (DP R$ 800) e R$ 10.000 (DP R$ 1.500). Qual é mais homogêneo?
+ O segundo, com CV de 15%, contra 20% do primeiro
- O primeiro, porque tem desvio padrão menor
- Os dois são igualmente homogêneos
- Não é possível comparar médias diferentes
!: CV = DP/média: 800/4.000 = 20%; 1.500/10.000 = 15%. Com médias diferentes, compara-se pelo CV, não pelo desvio padrão.
```

#### Propriedades que poupam conta

| Transformação de todos os dados | Média | Variância | Desvio padrão |
|---|---|---|---|
| **Somar** a constante k | + k | **não muda** | **não muda** |
| **Multiplicar** por k | × k | × **k²** | × **│k│** |
| Y = aX + b | a·média + b | a²·σ² | │a│·σ |

- **Exemplo:** salários com média 5.000 e DP 1.000 recebem aumento de 10% e mais R$ 200. Nova média: 1,1 × 5.000 + 200 = **5.700**. Novo DP: 1,1 × 1.000 = **1.100** (o + 200 não altera a dispersão).
- **Soma dos desvios** em relação à média é sempre **zero**.
- A média é o valor que **minimiza a soma dos quadrados** dos desvios; a mediana minimiza a soma dos desvios **absolutos**.

```pergunta
?: Todos os valores de um conjunto foram multiplicados por 3 e somados a 5. O desvio padrão original era 2. O novo desvio padrão é:
- 2
+ 6
- 11
- 18
!: Somar 5 não altera a dispersão; multiplicar por 3 multiplica o desvio padrão por 3: 2 × 3 = 6. (A variância vira 4 × 9 = 36.)
```

#### Dados agrupados

Em **tabelas de frequência**, a média é Σ(xᵢ × fᵢ)/Σfᵢ, usando o **ponto médio** de cada classe. A **classe modal** é a de maior frequência, e a mediana fica na classe em que a frequência acumulada passa de n/2.

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Os valores de 5 autos de infração, em milhares de reais, foram: 10, 12, 12, 15 e 51. Sobre esses dados, assinale a afirmativa correta.

- (A) A média é igual à mediana.
- (B) A mediana é 15.
- (C) Retirando-se o valor 51, a média cai mais do que a mediana.
- (D) A moda é 10.
- (E) A amplitude é 39 e não depende do valor extremo.

**Gabarito: C.** Média = 100/5 = 20; mediana = 12. Sem o 51: média = 49/4 = 12,25 (cai 7,75); mediana = (12 + 12)/2 = 12 (não muda). (A) e (B) erram os valores. (D) erra: a moda é 12. (E) erra: a amplitude (51 − 10 = 41) depende diretamente do extremo.

#### Resumo

- Média (sensível a extremos), mediana (central, ordenar antes), moda (mais frequente).
- Média > mediana: assimetria à direita.
- Variância populacional ÷ N; amostral ÷ (n − 1); σ² = E(X²) − [E(X)]².
- CV = DP/média, para comparar conjuntos.
- Somar constante não muda a dispersão; multiplicar por k multiplica o DP por │k│ e a variância por k².

## Probabilidade

### Probabilidade, probabilidade condicional e probabilidade total
questoes: rfb-2022-auditor-p1#28, rfb-2022-auditor-p1#19, rfb-2022-auditor-p1#25, rfb-2022-analista-p1#26, rfb-2022-analista-p1#27, rfb-2022-analista-p1#29

Probabilidade é o tema de Estatística que mais caiu na prova de Auditor de 2022: três questões. Além do básico (casos favoráveis sobre possíveis), a FGV gosta de **probabilidade condicional**, **independência**, **probabilidade total** e **Teorema de Bayes**, quase sempre com uma história de testes, falhas ou fraudes.

#### Axiomas e regras básicas

- 0 ≤ P(A) ≤ 1; P(Ω) = 1; P(∅) = 0.
- **Complementar:** P(Aᶜ) = 1 − P(A).
- **União:** P(A ∪ B) = P(A) + P(B) − P(A ∩ B). Se **mutuamente exclusivos**, P(A ∩ B) = 0.
- **Condicional:** P(A | B) = P(A ∩ B) / P(B), com P(B) > 0.
- **Regra do produto:** P(A ∩ B) = P(B) × P(A | B) = P(A) × P(B | A).

#### Independência × exclusão

- **Independentes:** um evento não altera a probabilidade do outro: **P(A ∩ B) = P(A) × P(B)**, ou P(A | B) = P(A).
- **Mutuamente exclusivos:** não acontecem juntos: P(A ∩ B) = 0.
- Eventos exclusivos com probabilidades **positivas** **não** podem ser independentes: se um ocorre, o outro passa a ter probabilidade zero.

```pergunta
?: A e B têm P(A) = 0,3 e P(B) = 0,4. Se são independentes, P(A ∪ B) é:
- 0,12
- 0,70
+ 0,58
- 0,82
!: P(A ∩ B) = 0,3 × 0,4 = 0,12. P(A ∪ B) = 0,3 + 0,4 − 0,12 = 0,58.
```

#### Probabilidade total

Se os eventos B₁, B₂, ..., Bₖ formam uma **partição** de Ω (são exclusivos e cobrem tudo), então:

**P(A) = Σ P(Bᵢ) × P(A | Bᵢ)**

**Exemplo.** Uma empresa recebe declarações de três escritórios: 50% do escritório X, 30% do Y e 20% do Z. As taxas de erro são 2%, 5% e 10%. A probabilidade de uma declaração qualquer ter erro é:

P(erro) = 0,5 × 0,02 + 0,3 × 0,05 + 0,2 × 0,10 = 0,010 + 0,015 + 0,020 = **0,045** (4,5%).

#### Teorema de Bayes

Bayes faz o caminho **inverso**: sabendo que A ocorreu, qual a chance de ter vindo de Bᵢ?

**P(Bᵢ | A) = P(Bᵢ) × P(A | Bᵢ) / P(A)**

No exemplo, se uma declaração tem erro, a probabilidade de ter vindo do escritório Z é 0,020 / 0,045 = **4/9 ≈ 44,4%**. Embora Z envie só 20% das declarações, responde por quase metade dos erros.

```pergunta
?: No exemplo dos escritórios, dado que a declaração tem erro, qual a probabilidade de ter vindo do escritório X?
+ 2/9
- 1/2
- 1/3
- 1/45
!: P(X | erro) = 0,010/0,045 = 10/45 = 2/9 ≈ 22,2%.
```

#### Testes, falsos positivos e a taxa de base

O exemplo clássico de Bayes: um teste detecta fraude com **sensibilidade** de 90% (P(positivo | fraude)) e **especificidade** de 95% (P(negativo | sem fraude)). Se só **2%** das empresas fraudam, qual a chance de uma empresa com teste positivo fraudar?

- P(positivo) = 0,02 × 0,90 + 0,98 × 0,05 = 0,018 + 0,049 = **0,067**.
- P(fraude | positivo) = 0,018 / 0,067 ≈ **26,9%**.

Mesmo com um bom teste, a maioria dos positivos é **falso positivo**, porque a fraude é rara. É o argumento estatístico para a **seleção por risco** na fiscalização: o alarme só vira autuação depois da análise do auditor.

```pergunta
?: No exemplo do teste de fraude, por que P(fraude | positivo) é baixa apesar da sensibilidade de 90%?
- Porque o teste tem especificidade de 100%
+ Porque a fraude é rara (2%), e os falsos positivos entre as não fraudadoras superam os verdadeiros positivos
- Porque Bayes só vale para eventos independentes
- Porque a sensibilidade deveria ser somada à especificidade
!: Com taxa de base baixa, 5% de 98% (4,9%) de falsos positivos é mais que 90% de 2% (1,8%) de verdadeiros positivos.
```

#### Distribuição de probabilidade como tabela

Em muitas questões, a tabela de **dupla entrada** (contagens ou proporções conjuntas) resolve tudo: as margens dão as probabilidades marginais, as células dão as conjuntas e as razões dentro de uma linha ou coluna dão as condicionais. Para testar **independência**, compare cada célula com o produto das margens.

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Em uma malha fiscal, 10% das declarações são de contribuintes com rendimentos omitidos. Um filtro automático marca 80% das declarações com omissão e 15% das declarações sem omissão. Se uma declaração foi marcada pelo filtro, a probabilidade de ela ter omissão é, aproximadamente:

- (A) 8%
- (B) 22%
- (C) 37%
- (D) 53%
- (E) 80%

**Gabarito: C.** P(marcada) = 0,10 × 0,80 + 0,90 × 0,15 = 0,08 + 0,135 = 0,215. P(omissão | marcada) = 0,08 / 0,215 ≈ **0,372**. (A) é P(omissão ∩ marcada). (E) confunde P(marcada | omissão) com P(omissão | marcada). (B) é a P(marcada) arredondada.

#### Resumo

- P(A ∪ B) = P(A) + P(B) − P(A ∩ B); P(A | B) = P(A ∩ B)/P(B).
- Independentes: P(A ∩ B) = P(A)P(B). Exclusivos: P(A ∩ B) = 0. Exclusivos com probabilidades positivas não são independentes.
- Probabilidade total: soma dos caminhos P(Bᵢ)P(A|Bᵢ).
- Bayes: P(Bᵢ|A) = caminho de Bᵢ ÷ total.
- Evento raro + teste imperfeito = muitos falsos positivos. Não confunda P(A|B) com P(B|A).

### Variáveis aleatórias e distribuições
questoes: rfb-2022-auditor-p1#29, rfb-2022-analista-p1#33

Uma **variável aleatória** associa um número a cada resultado de um experimento. A FGV cobra a **esperança** e a **variância** de variáveis discretas e as distribuições clássicas: **binomial**, **Poisson**, **uniforme** e, principalmente, a **normal**, com a padronização Z.

#### Variáveis discretas: esperança e variância

- **Discreta:** assume valores contáveis (número de autuações, de erros). **Contínua:** valores num intervalo (tempo, valor de um tributo).
- **Esperança (média):** E(X) = Σ xᵢ × P(xᵢ).
- **Variância:** Var(X) = E(X²) − [E(X)]².
- **Propriedades:** E(aX + b) = a·E(X) + b; Var(aX + b) = a²·Var(X). Para X e Y **independentes**: E(X + Y) = E(X) + E(Y) e Var(X + Y) = Var(X) + Var(Y). A esperança da soma vale **sempre**; a variância da soma só soma assim se forem **independentes** (ou não correlacionadas). E **Var(X − Y) = Var(X) + Var(Y)** também, para independentes.

**Exemplo.** Uma fiscalização resulta em multa de R$ 0 (prob. 0,5), R$ 10 mil (0,3) ou R$ 50 mil (0,2).

- E(X) = 0 + 3 + 10 = **13** mil.
- E(X²) = 0 + 0,3 × 100 + 0,2 × 2.500 = 30 + 500 = 530.
- Var(X) = 530 − 13² = 530 − 169 = **361**; DP = **19** mil.

```pergunta
?: X e Y são independentes, com Var(X) = 4 e Var(Y) = 9. Qual é Var(X − Y)?
- −5
- 5
+ 13
- 36
!: Para independentes, Var(X − Y) = Var(X) + (−1)²·Var(Y) = 4 + 9 = 13. A variância nunca é negativa.
```

#### Binomial

Conta o número de **sucessos** em **n tentativas independentes**, cada uma com probabilidade **p** de sucesso.

- **P(X = k) = C(n, k) × pᵏ × (1 − p)ⁿ⁻ᵏ**
- **E(X) = n·p**; **Var(X) = n·p·(1 − p)**.

**Exemplo.** 10% das declarações têm erro. Escolhendo 5, P(exatamente 1 com erro) = C(5, 1) × 0,1 × 0,9⁴ = 5 × 0,1 × 0,6561 ≈ **0,328**. Média de declarações com erro: 5 × 0,1 = **0,5**.

#### Poisson

Conta **ocorrências num intervalo** (tempo, área) com taxa média **λ**, quando os eventos são raros e independentes.

- **P(X = k) = e^(−λ) × λᵏ / k!**
- **E(X) = Var(X) = λ**: média e variância são iguais.
- A Poisson aproxima a binomial quando n é grande e p é pequeno, com λ = n·p.

```pergunta
?: Em média, chegam 3 pedidos de restituição por hora a um atendimento, segundo uma Poisson. Qual a variância do número de pedidos por hora?
- 1
- √3
+ 3
- 9
!: Na Poisson, a variância é igual à média: λ = 3.
```

#### Uniforme e exponencial (contínuas)

- **Uniforme** em [a, b]: densidade constante. E(X) = (a + b)/2; Var(X) = (b − a)²/12. P(X entre c e d) = (d − c)/(b − a).
- **Exponencial** com taxa λ: tempo **entre** eventos de uma Poisson. E(X) = 1/λ; Var(X) = 1/λ². Não tem memória: o tempo que já passou não muda a chance do que falta.

#### Normal

A distribuição em **forma de sino**, simétrica em torno da média μ, com desvio padrão σ. Média = mediana = moda.

- **Padronização:** **Z = (X − μ) / σ**. Z tem média 0 e desvio padrão 1 (normal padrão), e as probabilidades vêm da tabela.
- **Regra empírica:** cerca de **68%** dos valores ficam a 1σ da média; **95%** a 2σ (exatamente, 1,96σ); **99,7%** a 3σ.
- Valores de Z que caem: P(Z < 1,64) ≈ 0,95; P(Z < 1,96) ≈ 0,975; P(Z < 2,58) ≈ 0,995.
- **Combinação linear** de normais independentes é normal: se X ~ N(μ₁, σ₁²) e Y ~ N(μ₂, σ₂²), então X + Y ~ N(μ₁ + μ₂, σ₁² + σ₂²).

**Exemplo.** O tempo de análise de um processo é normal com média 40 min e DP 5 min. P(tempo > 50 min) = P(Z > (50 − 40)/5) = P(Z > 2) ≈ **2,3%** (metade dos 5% fora de ±2σ, aproximadamente).

```pergunta
?: Os valores de restituição seguem distribuição normal com média R$ 2.000 e desvio padrão R$ 400. O valor R$ 2.800 corresponde a qual Z?
- 0,5
- 1
+ 2
- 8
!: Z = (2.800 − 2.000)/400 = 800/400 = 2.
```

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Uma auditoria seleciona 20 notas fiscais de um lote em que 5% das notas têm irregularidade, de forma independente. Seja X o número de notas irregulares na amostra. A esperança e a variância de X são, respectivamente:

- (A) 1 e 1
- (B) 1 e 0,95
- (C) 0,05 e 0,0475
- (D) 1 e 0,0475
- (E) 20 e 0,95

**Gabarito: B.** Binomial com n = 20 e p = 0,05: E(X) = 20 × 0,05 = **1**; Var(X) = 20 × 0,05 × 0,95 = **0,95**. (A) usaria a Poisson (média = variância), que só aproxima. (C) e (D) usam n = 1.

#### Resumo

- E(X) = Σ x·P(x); Var(X) = E(X²) − [E(X)]²; E(aX + b) = aE(X) + b; Var(aX + b) = a²Var(X).
- Independentes: variâncias se somam, também na diferença.
- Binomial: np e np(1 − p). Poisson: média = variância = λ.
- Uniforme: (a + b)/2 e (b − a)²/12. Exponencial: 1/λ e 1/λ².
- Normal: Z = (X − μ)/σ; 68–95–99,7; 1,64, 1,96 e 2,58.

## Inferência

### Distribuições amostrais, intervalos de confiança e testes
questoes: rfb-2022-auditor-p1#30, rfb-2022-auditor-p1#31, rfb-2022-analista-p1#34

**Inferência** é tirar conclusões sobre a **população** a partir de uma **amostra**. A FGV cobra a distribuição da média amostral, o cálculo e a interpretação de **intervalos de confiança** e a lógica dos **testes de hipóteses**: erros tipo I e II, nível de significância e p-valor. Foram duas questões na prova de Auditor de 2022.

#### Distribuição amostral da média

- **Parâmetro:** número da população (μ, σ, p). **Estatística:** número calculado da amostra (x̄, s, p̂), que varia de amostra para amostra.
- A média amostral x̄ tem **média μ** e **desvio padrão σ/√n**, chamado **erro padrão**.
- **Teorema Central do Limite:** para n grande (regra prática, n ≥ 30), x̄ tem distribuição **aproximadamente normal**, qualquer que seja a distribuição da população.
- Para **proporção**: p̂ tem média p e erro padrão √[p(1 − p)/n].

```pergunta
?: Para reduzir à metade o erro padrão da média amostral, o tamanho da amostra deve ser:
- Dobrado
+ Quadruplicado
- Reduzido à metade
- Multiplicado por √2
!: Erro padrão = σ/√n. Para dividir por 2, √n precisa dobrar, logo n precisa ser multiplicado por 4.
```

#### Intervalo de confiança

**Média, com σ conhecido:** x̄ ± z × σ/√n. **Proporção:** p̂ ± z × √[p̂(1 − p̂)/n].

| Confiança | z |
|---|---|
| 90% | 1,64 |
| 95% | 1,96 |
| 99% | 2,58 |

- Com σ **desconhecido** e amostra pequena, usa-se s e a distribuição **t de Student** com n − 1 graus de liberdade (caudas mais grossas, intervalo mais largo).
- **Margem de erro** = z × erro padrão. Ela **aumenta** com a confiança e com a dispersão, e **diminui** com o tamanho da amostra.
- **Tamanho da amostra** para margem E: n = (z·σ/E)². Para proporção sem informação prévia, usa-se p = 0,5 (pior caso): n = z²·0,25/E².
- **Interpretação correta:** se repetíssemos a amostragem muitas vezes, **95% dos intervalos** construídos conteriam μ. **Não** se diz que "μ tem 95% de chance de estar neste intervalo" (μ é fixo).

**Exemplo.** Amostra de 100 declarações, média de deduções R$ 4.000, σ = R$ 1.000. IC 95%: 4.000 ± 1,96 × 1.000/10 = 4.000 ± **196**, ou seja, de R$ 3.804 a R$ 4.196.

```pergunta
?: Mantidos os demais fatores, o que acontece com o intervalo de confiança se o nível passar de 95% para 99%?
- Fica mais estreito
+ Fica mais largo
- Não muda, porque depende só da amostra
- Passa a ter 99% de chance de conter a média amostral
!: Mais confiança exige z maior (2,58 em vez de 1,96), logo margem maior. O intervalo sempre contém a média amostral; o que se busca é a média populacional.
```

#### Testes de hipóteses

- **H₀ (hipótese nula):** a afirmação de "nada mudou" ou "igual a". **H₁ (alternativa):** o que se quer mostrar (diferente, maior ou menor).
- **Erro tipo I:** **rejeitar H₀ verdadeira**. Sua probabilidade máxima é o **nível de significância α** (por exemplo, 5%).
- **Erro tipo II:** **não rejeitar H₀ falsa**, com probabilidade **β**. **Poder do teste** = 1 − β.
- Diminuir α (ser mais exigente para rejeitar) **aumenta** β, com o mesmo n. Só aumentando a amostra se reduzem os dois.
- **p-valor:** a probabilidade, **supondo H₀ verdadeira**, de obter um resultado tão ou mais extremo que o observado. **Rejeita-se H₀ quando p-valor < α**.
- **Estatística do teste** para a média: Z = (x̄ − μ₀)/(σ/√n). Rejeita-se H₀ se |Z| passar do valor crítico (bilateral, 1,96 a 5%).
- **Relação com o IC:** num teste bilateral a 5%, rejeita-se H₀: μ = μ₀ exatamente quando μ₀ **fica fora** do IC de 95%.

```pergunta
?: Um teste a 5% de significância resultou em p-valor de 0,03. A conclusão correta é:
+ Rejeitar H₀ a 5%
- Aceitar H₀, porque 0,03 é pequeno
- H₀ tem 3% de chance de ser verdadeira
- Não rejeitar H₀ a 5%, mas rejeitar a 1%
!: p-valor (0,03) < α (0,05): rejeita-se H₀. O p-valor não é a probabilidade de H₀ ser verdadeira, e a 1% (0,03 > 0,01) não se rejeitaria.
```

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Uma auditoria quer testar se o valor médio das notas fiscais de um setor é diferente de R$ 500. Com uma amostra de 64 notas, obteve-se média de R$ 530. O desvio padrão populacional é conhecido e igual a R$ 120. Ao nível de 5%, bilateral:

- (A) o erro padrão é R$ 120, e não se rejeita H₀.
- (B) a estatística Z vale 2, e rejeita-se H₀.
- (C) a estatística Z vale 0,25, e não se rejeita H₀.
- (D) a estatística Z vale 2, mas não se rejeita H₀, porque 2 < 2,58.
- (E) o IC de 95% contém R$ 500, e rejeita-se H₀.

**Gabarito: B.** Erro padrão = 120/√64 = 15. Z = (530 − 500)/15 = **2** > 1,96: rejeita-se H₀. (A) esquece de dividir por √n. (C) divide por 120. (D) usa o valor crítico de 1%. (E) é contraditória: se o IC contivesse 500, não se rejeitaria.

#### Resumo

- x̄: média μ, erro padrão σ/√n; TCL: normal para n grande.
- IC: x̄ ± z·σ/√n (1,64; 1,96; 2,58); t de Student com σ desconhecido e n pequeno.
- Margem cresce com confiança e dispersão, cai com √n; n = (zσ/E)².
- Tipo I: rejeitar H₀ verdadeira (α). Tipo II: manter H₀ falsa (β). Poder = 1 − β.
- Rejeita-se H₀ se p-valor < α ou se μ₀ está fora do IC.

### Correlação e regressão linear
questoes: rfb-2022-auditor-p1#32, rfb-2022-analista-p1#35

**Correlação** mede a força e o sentido da relação **linear** entre duas variáveis; **regressão** estima a reta que melhor prevê uma a partir da outra. Para o Auditor, é a base dos modelos que estimam receita, detectam outliers e selecionam contribuintes. A FGV cobra a interpretação do coeficiente, a reta de mínimos quadrados e o R².

#### Covariância e correlação

- **Covariância:** Cov(X, Y) = E[(X − μₓ)(Y − μᵧ)] = E(XY) − E(X)E(Y). Positiva: as variáveis andam juntas; negativa: em sentidos opostos. Depende das **unidades**, por isso é difícil de interpretar sozinha.
- **Coeficiente de correlação de Pearson:** **r = Cov(X, Y) / (σₓ × σᵧ)**, sempre entre **−1 e 1**.
  - r = 1: relação linear perfeita positiva; r = −1: perfeita negativa.
  - r = 0: **nenhuma relação linear** (pode haver relação **não linear**, como uma parábola).
  - |r| perto de 1: forte; perto de 0: fraca.
- **Propriedades:** r **não muda** se somarmos constantes ou multiplicarmos as variáveis por constantes **positivas**; muda de **sinal** se uma delas for multiplicada por número negativo. Não tem unidade.
- Se X e Y são **independentes**, a covariância é **zero**; o contrário não vale (covariância zero não garante independência).

```pergunta
?: A correlação entre o faturamento declarado (em reais) e o imposto pago (em reais) de um grupo de empresas é 0,8. Se os dois valores forem convertidos para milhares de reais, a nova correlação será:
- 0,0008
+ 0,8
- 800
- −0,8
!: A correlação é adimensional e não muda com mudança de escala por constante positiva.
```

#### Correlação não é causalidade

Uma correlação forte **não prova** que X causa Y. Pode haver uma **terceira variável** (variável de confusão) que move as duas, ou a relação pode ser **coincidência**. Vendas de sorvete e afogamentos são correlacionados, porque ambos sobem no verão.

#### Regressão linear simples

O modelo é **Y = β₀ + β₁X + ε**. A reta estimada por **mínimos quadrados ordinários (MQO)** minimiza a **soma dos quadrados dos resíduos** (diferenças entre o valor observado e o previsto).

- **Inclinação:** **b₁ = Cov(X, Y) / Var(X)** = r × (sᵧ / sₓ).
- **Intercepto:** **b₀ = ȳ − b₁·x̄**. A reta **sempre passa pelo ponto (x̄, ȳ)**.
- **Interpretação de b₁:** a variação **média** de Y para **cada unidade a mais** de X.
- **Interpretação de b₀:** o valor previsto de Y quando X = 0 (pode não ter sentido prático, se X = 0 estiver fora dos dados).
- Os **resíduos** somam **zero**.
- O sinal de **b₁** é sempre o mesmo de **r**.

**Exemplo.** Cov(X, Y) = 30; Var(X) = 10; x̄ = 5; ȳ = 40. b₁ = 30/10 = **3**; b₀ = 40 − 3 × 5 = **25**. Reta: ŷ = 25 + 3x. Para x = 8: ŷ = 49.

```pergunta
?: Numa regressão, a média de X é 10 e a de Y é 50, e a inclinação estimada é 2. O intercepto é:
- 10
+ 30
- 50
- 70
!: A reta passa por (x̄, ȳ): b₀ = ȳ − b₁·x̄ = 50 − 2 × 10 = 30.
```

#### Coeficiente de determinação (R²)

- **R²** = proporção da **variação de Y explicada** pela regressão: R² = SQReg / SQTotal = 1 − SQRes / SQTotal.
- Na regressão **simples**, **R² = r²**. Com r = 0,8, R² = 0,64: o modelo explica **64%** da variação de Y.
- R² vai de 0 a 1. R² alto não prova causalidade nem que o modelo seja adequado; é preciso olhar os **resíduos** (devem ser aleatórios, sem padrão, com variância constante).
- Na regressão **múltipla**, o R² sempre aumenta ao incluir variáveis; por isso se usa o **R² ajustado**, que penaliza variáveis inúteis.

```pergunta
?: Numa regressão linear simples, o coeficiente de correlação é −0,9. O que se pode afirmar?
- O modelo explica 90% da variação de Y
+ O modelo explica 81% da variação de Y, e a inclinação é negativa
- O modelo explica −81% da variação de Y
- A inclinação é positiva, porque R² é positivo
!: R² = r² = 0,81. O sinal da inclinação acompanha o de r: negativo.
```

#### Pressupostos do modelo (noção)

Para os testes e intervalos da regressão valerem: relação **linear**; erros com **média zero**, **variância constante** (homocedasticidade), **independentes** e, para amostras pequenas, **normais**. Violações comuns: heterocedasticidade (variância dos resíduos cresce com X) e autocorrelação (resíduos de séries temporais correlacionados entre si).

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Um modelo de regressão linear simples estimou a arrecadação de um tributo (Y, em R$ milhões) a partir do PIB setorial (X, em R$ bilhões): ŷ = 12 + 0,5x, com r = 0,7. Assinale a afirmativa correta.

- (A) Cada R$ 1 bilhão a mais de PIB setorial está associado, em média, a R$ 0,5 milhão a mais de arrecadação.
- (B) O modelo explica 70% da variação da arrecadação.
- (C) A correlação de 0,7 prova que o aumento do PIB causa o aumento da arrecadação.
- (D) Se o PIB setorial for zero, a arrecadação será necessariamente R$ 12 milhões.
- (E) Multiplicando a arrecadação por 1.000 (passando a mil reais), a correlação passa a ser 700.

**Gabarito: A.** A inclinação é a variação média de Y por unidade de X. (B) erra: R² = 0,49 (49%). (C) erra: correlação não prova causa. (D) erra: o intercepto é uma extrapolação, sem garantia de sentido real. (E) erra: a correlação não muda com a escala.

#### Resumo

- Cov = E(XY) − E(X)E(Y); r = Cov/(σₓσᵧ), entre −1 e 1, sem unidade, invariante a escala positiva.
- r = 0: sem relação linear (pode haver não linear). Correlação não é causalidade.
- MQO: b₁ = Cov/Var(X); b₀ = ȳ − b₁x̄; a reta passa por (x̄, ȳ); resíduos somam zero.
- R² = r² na simples; % da variação de Y explicada. Na múltipla, use o R² ajustado.
- Pressupostos: linearidade, homocedasticidade, independência e normalidade dos erros.

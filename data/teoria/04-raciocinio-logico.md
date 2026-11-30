# Raciocínio Lógico

## Lógica proposicional

### Proposições e conectivos
questoes: inss-2022-tecnico#49, bb-2023-escriturario#16

**Proposição** é uma sentença declarativa que pode ser julgada como **verdadeira (V) ou falsa (F)**, nunca as duas ao mesmo tempo.

#### O que não é proposição

- Perguntas: "Que horas são?"
- Ordens e pedidos: "Estude para a prova."
- Exclamações: "Que dia lindo!"
- Sentenças abertas, com variável: "x + 2 = 5"; "Ele é delegado" (quem?).
- Paradoxos: "Esta frase é falsa."

#### Conectivos

| Conectivo | Símbolo | Leitura | Só é verdadeiro quando... | Só é falso quando... |
|---|---|---|---|---|
| Negação | ¬p (~p) | não p | p é falso | p é verdadeiro |
| Conjunção | p ∧ q | p **e** q | **ambos** são V | algum é F |
| Disjunção inclusiva | p ∨ q | p **ou** q | algum é V | **ambos** são F |
| Disjunção exclusiva | p ⊻ q | **ou** p **ou** q | os valores são **diferentes** | os valores são iguais |
| Condicional | p → q | **se** p, **então** q | — | **V → F** (antecedente V e consequente F) |
| Bicondicional | p ↔ q | p **se e somente se** q | os valores são **iguais** | os valores são diferentes |

> **Regra de ouro da condicional ("Vera Fischer é falsa")**: p → q só é falso quando o antecedente é **V** e o consequente é **F**. Se o antecedente é falso, a condicional é verdadeira, seja qual for o consequente.

#### Formas de expressar a condicional

"Se p, então q" = "**Quando** p, q" = "p **implica** q" = "p é **condição suficiente** para q" = "q é **condição necessária** para p" = "p **somente se** q" = "Todo p é q".

#### Resumo

- Proposição: declarativa, V ou F; perguntas, ordens e sentenças abertas não são proposições.
- Conjunção: só V com tudo V. Disjunção: só F com tudo F.
- Condicional: só F em V → F.

### Tabela-verdade, tautologia e contradição
questoes: pf-2021-agente#54, inss-2022-tecnico#48, inss-2022-tecnico#50

A tabela-verdade lista **todas as combinações** de valores das proposições simples.

#### Número de linhas

**Linhas = 2ⁿ**, em que *n* é o número de **proposições simples distintas**.

| Proposições simples | Linhas |
|---|---|
| 1 | 2 |
| 2 | 4 |
| 3 | 8 |
| 4 | 16 |

> **PF 2021:** o argumento tinha três proposições simples (fiscalização deficiente, falhas corrigidas, mutuários com prejuízo), então a condicional associada tem **2³ = 8 linhas**, menos de dez. Conte as proposições **distintas**: a mesma ideia negada não é uma nova proposição.

#### Montagem (exemplo com p → q)

| p | q | p → q |
|---|---|---|
| V | V | V |
| V | F | **F** |
| F | V | V |
| F | F | V |

#### Classificação

- **Tautologia**: sempre verdadeira, em todas as linhas. Ex.: p ∨ ¬p.
- **Contradição**: sempre falsa. Ex.: p ∧ ¬p.
- **Contingência**: às vezes V, às vezes F.

#### Condicional associada a um argumento

Todo argumento com premissas P1, P2, ..., Pn e conclusão C pode ser escrito como **(P1 ∧ P2 ∧ ... ∧ Pn) → C**. O argumento é **válido** se essa condicional for uma **tautologia**.

#### Resumo

- Linhas = 2ⁿ (n = proposições simples distintas).
- Tautologia: sempre V; contradição: sempre F.
- Argumento válido ⇔ (premissas) → conclusão é tautologia.

### Equivalências lógicas
questoes: pf-2021-agente#52, pf-2021-agente#55

Duas proposições são **equivalentes** quando têm a **mesma tabela-verdade**. É o tema mais cobrado em lógica pelo Cebraspe.

#### Equivalências da condicional (decore)

| Original | Equivalente | Nome |
|---|---|---|
| p → q | **¬q → ¬p** | Contrapositiva: inverte e nega |
| p → q | **¬p ∨ q** | "Nega o primeiro **ou** mantém o segundo" |
| p → q | **¬(p ∧ ¬q)** | "Não é verdade que p e não q" |

> **Atenção às falsas equivalências:**
> - **Recíproca** (q → p): não é equivalente.
> - **Inversa** (¬p → ¬q): não é equivalente.
>
> Na PF 2021, P2 ("Se as falhas foram corrigidas, os mutuários não tiveram prejuízos") **não** equivale a "Se as falhas não foram corrigidas, os mutuários tiveram prejuízos" (inversa). Já P1 ("Se a fiscalização foi deficiente, as falhas não foram corrigidas") **equivale** a "Não é verdade que a fiscalização foi deficiente e que as falhas foram corrigidas": p → ¬q ≡ ¬(p ∧ q).

#### Outras equivalências importantes

- **Bicondicional**: p ↔ q ≡ (p → q) ∧ (q → p).
- **Leis de De Morgan**: ¬(p ∧ q) ≡ ¬p ∨ ¬q; ¬(p ∨ q) ≡ ¬p ∧ ¬q.
- **Dupla negação**: ¬(¬p) ≡ p.
- **Distributivas**: p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r).

#### Como resolver

1. Traduza cada frase para símbolos (p, q, ¬p...).
2. Compare com as formas da tabela acima.
3. Em caso de dúvida, procure a linha que torna a original falsa (V → F) e veja se a proposta também é falsa ali.

#### Resumo

- p → q ≡ ¬q → ¬p ≡ ¬p ∨ q ≡ ¬(p ∧ ¬q).
- Recíproca e inversa não são equivalentes.
- De Morgan: nega tudo e troca "e" por "ou".

### Negação de proposições
questoes: pf-2021-agente#53

Negar uma proposição é construir outra que tenha **sempre o valor oposto**.

| Proposição | Negação |
|---|---|
| p ∧ q | ¬p **∨** ¬q |
| p ∨ q | ¬p **∧** ¬q |
| **p → q** | **p ∧ ¬q** ("mantém o primeiro **e** nega o segundo") |
| p ↔ q | p ⊻ q (ou p ↔ ¬q) |
| Todo A é B | **Algum** A **não** é B |
| Algum A é B | **Nenhum** A é B |
| Nenhum A é B | **Algum** A é B |

> **A negação de uma condicional nunca é outra condicional.** Na PF 2021, a negação de "Se a fiscalização foi deficiente, as falhas construtivas não foram corrigidas" é "**A fiscalização foi deficiente e as falhas construtivas foram corrigidas**". A frase "Se a fiscalização não foi deficiente, as falhas foram corrigidas" está errada.

#### Pegadinhas de quantificadores

- A negação de "Todos os candidatos passaram" **não** é "Nenhum candidato passou"; é "**Algum** candidato **não** passou".
- A negação de "Nenhum policial é corrupto" é "**Algum** policial é corrupto".

#### Resumo

- Negação da condicional: **mantém o primeiro E nega o segundo**.
- De Morgan: troca "e" por "ou" e nega as partes.
- Todo ↔ algum... não; nenhum ↔ algum.

### Argumentos e validade
questoes: pf-2021-agente#56, pf-2021-agente#57

Um **argumento** é um conjunto de **premissas** que sustentam uma **conclusão**. Ele é **válido** quando, sempre que todas as premissas forem verdadeiras, a conclusão também for. Validade diz respeito à **forma**, não ao conteúdo.

#### Válido não significa verdadeiro

- Um argumento válido pode ter conclusão **falsa**, se alguma premissa for falsa.
- Por isso, na PF 2021, "**caso o argumento seja válido, a proposição C será verdadeira**" estava **errado**: a validade só garante C verdadeira se as premissas forem verdadeiras.

#### Método prático: tentar a conclusão falsa

1. Suponha a **conclusão falsa**.
2. Tente deixar **todas as premissas verdadeiras**.
3. Se conseguir, o argumento é **inválido** (você achou um contraexemplo). Se for impossível, é **válido**.

> **PF 2021, passo a passo**: P1 (p → ¬q), P2 (q → ¬r), P3 (p), C (r).
> Suponha C falsa: r = F. P3 exige p = V. P1 exige ¬q = V, então q = F. P2 (F → V) fica verdadeira.
> Todas as premissas são verdadeiras e a conclusão é falsa: o argumento **não é válido**.

#### Formas válidas clássicas

| Nome | Forma |
|---|---|
| **Modus ponens** | p → q; p; logo q |
| **Modus tollens** | p → q; ¬q; logo ¬p |
| **Silogismo hipotético** | p → q; q → r; logo p → r |
| **Silogismo disjuntivo** | p ∨ q; ¬p; logo q |

#### Falácias formais (inválidas)

- **Afirmar o consequente**: p → q; q; logo p.
- **Negar o antecedente**: p → q; ¬p; logo ¬q.

#### Resumo

- Válido: premissas verdadeiras garantem conclusão verdadeira.
- Teste: conclusão falsa e premissas verdadeiras ao mesmo tempo é contraexemplo, e o argumento é inválido.
- Afirmar o consequente e negar o antecedente são falácias.

### Lógica de argumentação com quantificadores

Proposições com **todo, algum e nenhum** (categóricas) se resolvem com **diagramas de Venn**.

| Proposição | Diagrama |
|---|---|
| **Todo A é B** | O círculo A fica **dentro** de B |
| **Nenhum A é B** | Círculos A e B **separados** |
| **Algum A é B** | Círculos **com interseção** não vazia |
| **Algum A não é B** | Há uma parte de A **fora** de B |

#### Como resolver silogismos

1. Desenhe as premissas, começando pelas universais ("todo" e "nenhum").
2. Para "algum", marque a região de interseção que **certamente** tem elementos.
3. A conclusão só é válida se aparecer em **todos** os desenhos possíveis.

> Exemplo: "Todo policial é servidor. Algum servidor é professor." **Não** se conclui que algum policial é professor: o servidor que é professor pode estar fora do círculo dos policiais.

#### Resumo

- Use diagramas: "todo" é inclusão; "nenhum", separação; "algum", interseção.
- A conclusão precisa valer em todos os desenhos possíveis.

## Conjuntos

### Teoria dos conjuntos
questoes: pf-2021-agente#58, pf-2021-agente#59, pf-2021-agente#60, inss-2022-tecnico#47

#### Relações e operações

- **Pertinência** (∈, ∉): elemento em relação a conjunto.
- **Inclusão** (⊂, ⊃): conjunto em relação a conjunto. A ⊂ B quando **todo** elemento de A também está em B.
- **União** (A ∪ B): elementos que estão em A **ou** em B.
- **Interseção** (A ∩ B): elementos que estão em A **e** em B.
- **Diferença** (A − B): elementos que estão em A, mas **não** em B.
- **Complementar**: o que falta para completar o conjunto universo.

#### Conjuntos encaixados (PF 2021)

Se P1 = policiais com até 1 ano de experiência, P2 = até 2 anos, P3 = até 3 anos..., então **P1 ⊂ P2 ⊂ P3 ⊂ ...**: quem tem até 1 ano também tem até 2.

- P2 **não** é subconjunto de P1 (P2 tem gente com mais de 1 ano).
- P2 − P3 = ∅ (vazio), porque todo elemento de P2 está em P3.
- Quem tem **entre 2 e 3 anos** está em **P3 − P2**.
- A união de todos os Pn é o conjunto P inteiro.

#### Princípio da inclusão-exclusão

**n(A ∪ B) = n(A) + n(B) − n(A ∩ B)**

Para três conjuntos: n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A ∩ B) − n(A ∩ C) − n(B ∩ C) + n(A ∩ B ∩ C).

> Exemplo: 40 candidatos estudam Direito, 30 estudam Contabilidade e 10 estudam as duas. Estudam pelo menos uma delas: 40 + 30 − 10 = 60.

#### Número de subconjuntos

Um conjunto com *n* elementos tem **2ⁿ subconjuntos** (incluindo o vazio e ele próprio).

#### Resumo

- ⊂ é inclusão (entre conjuntos); ∈ é pertinência (elemento).
- n(A ∪ B) = n(A) + n(B) − n(A ∩ B).
- Em conjuntos encaixados, a diferença do menor pelo maior é vazia.

## Contagem e probabilidade

### Princípio fundamental da contagem e arranjos
questoes: pf-2021-agente#49, pf-2021-agente#50, pf-2021-agente#51

#### Princípio multiplicativo

Se uma decisão tem *m* maneiras e outra, independente, tem *n* maneiras, as duas juntas têm **m × n** maneiras.

> Senhas com 2 letras (26 opções) seguidas de 3 algarismos (10 opções): 26 × 26 × 10 × 10 × 10 = 676.000.

#### Fatorial

n! = n × (n − 1) × ... × 2 × 1. Por definição, 0! = 1. Exemplos: 4! = 24; 5! = 120; 6! = 720.

#### Ordem importa? (a pergunta-chave)

- **Ordem importa** (posições ou funções diferentes): arranjo ou princípio multiplicativo.
- **Ordem não importa** (grupos, comissões): combinação.

Teste: troque dois elementos de lugar. Se o resultado muda, a ordem importa.

#### Arranjo simples

**A(n, p) = n! / (n − p)!** Escolher *p* elementos de *n*, em ordem.

> Presidente e vice entre 10 candidatos: A(10, 2) = 10 × 9 = 90.

#### Distribuição em grupos distintos (PF 2021)

Duas equipes para **duas localidades diferentes** (as equipes são distinguíveis), cada uma com 1 delegado, 1 escrivão e 2 agentes, escolhidos entre 3 delegados, 4 escrivães e 6 agentes:

- Delegados: 3 opções para a 1ª localidade × 2 para a 2ª = **6**.
- Escrivães: 4 × 3 = **12**.
- Agentes: C(6, 2) para a 1ª e C(4, 2) para a 2ª = 15 × 6 = **90**.
- Total: 6 × 12 × 90 = **6.480** (menor que 6.500).

Com exatamente 2 delegados, 2 escrivães e 4 agentes: 2 × 2 × C(4,2) = **24 = 4!**, o mesmo número de maneiras de montar uma única equipe, porque a escolha da primeira equipe já define a segunda.

#### Resumo

- Multiplique as possibilidades de cada etapa.
- Ordem importa: arranjo; não importa: combinação.
- Grupos para tarefas ou lugares diferentes são distinguíveis.

### Combinações e permutações
questoes: pf-2021-agente#49, pf-2021-agente#51, rfb-2022-auditor-p1#20, rfb-2022-auditor-p1#23, rfb-2022-analista-p1#31, bb-2023-escriturario#20

#### Combinação simples

**C(n, p) = n! / [p! × (n − p)!]** Escolher *p* elementos de *n* **sem** importar a ordem.

> Comissão de 3 agentes entre 6: C(6, 3) = 6! / (3! × 3!) = 20.

Propriedade útil: **C(n, p) = C(n, n − p)**. Escolher quem entra equivale a escolher quem fica de fora.

#### Permutação simples

**P(n) = n!** Ordenar todos os *n* elementos.

> Anagramas de AMOR: 4! = 24.

#### Permutação com repetição

**P = n! / (a! × b! × ...)**, dividindo pelos fatoriais das repetições.

> Anagramas de BANANA (6 letras, A repete 3 vezes e N, 2): 6! / (3! × 2!) = 60.

#### Permutação circular

**Pc(n) = (n − 1)!** Pessoas em volta de uma mesa redonda: 5 pessoas → 4! = 24.

#### Resumo

- Combinação: C(n, p) = n! / [p!(n − p)!], ordem não importa.
- Permutação: n!; com repetição, divida pelos fatoriais repetidos.
- Mesa redonda: (n − 1)!.

### Probabilidade
questoes: pf-2021-agente#60, rfb-2022-auditor-p1#25, rfb-2022-analista-p1#26, rfb-2022-analista-p1#27

#### Definição clássica

**P(A) = casos favoráveis / casos possíveis**, com resultados igualmente prováveis. Sempre 0 ≤ P(A) ≤ 1.

> **PF 2021:** escolhendo alguém **no conjunto P**, a probabilidade de ter entre 2 e 3 anos de experiência é **n(P3 − P2) / n(P)**. O denominador é o conjunto de onde se sorteia (P), e não P3.

#### Regras principais

- **Complementar**: P(não A) = 1 − P(A). Útil em "pelo menos um": P(pelo menos um) = 1 − P(nenhum).
- **União**: P(A ∪ B) = P(A) + P(B) − P(A ∩ B). Se os eventos são mutuamente exclusivos, P(A ∩ B) = 0.
- **Eventos independentes**: P(A ∩ B) = P(A) × P(B).
- **Probabilidade condicional**: P(A | B) = P(A ∩ B) / P(B). O universo passa a ser B.

#### Palavras-chave

- "**e**" (os dois acontecem): multiplica.
- "**ou**" (um ou outro): soma, descontando a interseção.

> Exemplo: duas moedas honestas. P(duas caras) = 1/2 × 1/2 = 1/4. P(pelo menos uma cara) = 1 − P(nenhuma cara) = 1 − 1/4 = 3/4.

#### Resumo

- P = favoráveis / possíveis, sobre o conjunto de onde se sorteia.
- "Pelo menos um": use o complementar.
- Independentes: multiplica; condicional: divide pela probabilidade da condição.

## Matemática aplicada

### Sequências, progressões e proporcionalidade
questoes: prf-2021-policial#27, prf-2021-policial#28, prf-2021-policial#29, prf-2021-policial#30, prf-2021-policial#31, prf-2021-policial#32, rfb-2022-auditor-p1#24, rfb-2022-auditor-p1#26, rfb-2022-analista-p1#28, rfb-2022-analista-p1#30, prf-2019-policial#21, prf-2019-policial#22, prf-2019-policial#23

Em provas policiais, a parte de "raciocínio lógico-matemático" costuma trazer uma situação do dia a dia (fiscalização, notícia que se espalha) com um modelo simples por trás. O segredo é **traduzir o texto em fórmula** e testar os valores.

#### Grandezas proporcionais

- **Diretamente proporcionais:** y = k · x (dobra uma, dobra a outra).
- **Inversamente proporcionais:** y = k / x.
- **Proporcional ao produto:** y = k · a · b. Exemplo (PRF 2021): o espalhamento de uma notícia é proporcional ao percentual que **já conhece** (p) vezes o percentual que **ainda não conhece** (1 − p): **E = k · p · (1 − p)**.

#### Função do 2º grau: máximo e mínimo

E = p − p² é uma parábola com concavidade para baixo. O máximo está no vértice, **p = −b / 2a = 0,5**, e vale 0,5 × 0,5 = **0,25**.

| p (já conhece) | E = p(1 − p) |
|---|---|
| 0,1 | 0,09 |
| 0,2 | 0,16 |
| 0,3 | 0,21 |
| 0,5 | **0,25** (máximo) |
| 0,8 | 0,16 |

> Repare na simetria: p = 0,2 e p = 0,8 dão o mesmo valor. Por isso, saber que E = 16% **não** permite concluir quantos ainda desconhecem (pode ser 80% ou 20%).

#### Progressão aritmética (PA)

Cada termo é o anterior **mais** uma razão r.

- Termo geral: **aₙ = a₁ + (n − 1) · r**
- Soma dos n primeiros: **Sₙ = (a₁ + aₙ) · n / 2**

#### Progressão geométrica (PG)

Cada termo é o anterior **vezes** uma razão q.

- Termo geral: **aₙ = a₁ · qⁿ⁻¹**
- Soma finita: **Sₙ = a₁ · (qⁿ − 1) / (q − 1)**

#### Totais acumulados × valores por período

Quando o enunciado dá o **total acumulado** (20, 60, 120, 200, 300 veículos até o fim de cada hora), os valores **de cada hora** são as diferenças: 20, 40, 60, 80, 100. Essas diferenças formam uma **PA de razão 20**, e os totais são somas dessa PA: Sₙ = 10 · n · (n + 1). Até a 7ª hora: 10 · 7 · 8 = 560.

#### Como resolver

1. Escreva a regra do enunciado como fórmula.
2. Para afirmações "é possível que...", procure o máximo ou mínimo.
3. Para "então, necessariamente...", procure um contraexemplo (a simetria da parábola ajuda).
4. Em sequências, calcule as diferenças entre termos: se forem constantes, é PA; se as razões forem constantes, é PG.

#### Resumo

- p(1 − p) tem máximo 25% em p = 50% e é simétrica em torno desse ponto.
- PA soma razão; PG multiplica razão.
- Totais acumulados são somas; as diferenças entre eles mostram o padrão.

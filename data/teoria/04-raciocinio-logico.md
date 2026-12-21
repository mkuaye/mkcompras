# Raciocínio Lógico

## Lógica proposicional

### Proposições e conectivos
questoes: inss-2022-tecnico#49, bb-2023-escriturario#16

A lógica proposicional é a base de quase todo o Raciocínio Lógico da FGV: tabelas-verdade, equivalências, negações e argumentos dependem de saber **o que é proposição** e **quando cada conectivo é verdadeiro**. Vale decorar a tabela desta aula até sair no automático.

#### O que é proposição

**Proposição** é uma sentença **declarativa** que pode ser julgada como **verdadeira (V) ou falsa (F)**, nunca as duas ao mesmo tempo (princípios da **não contradição** e do **terceiro excluído**).

Não são proposições:

- **Perguntas:** "Que horas são?"
- **Ordens e pedidos:** "Entregue a declaração."
- **Exclamações:** "Que prova difícil!"
- **Sentenças abertas**, com variável: "x + 2 = 5"; "Ele é auditor" (quem?). Viram proposição quando a variável é fixada ou quantificada ("Existe x tal que x + 2 = 5").
- **Paradoxos:** "Esta frase é falsa."

```pergunta
?: Qual das sentenças é uma proposição?
- Qual é o prazo da declaração?
- Entregue a declaração até sexta.
+ O prazo da declaração termina em maio.
- x é maior que 10.
!: Só a terceira é declarativa e pode ser julgada V ou F. A quarta é sentença aberta: depende do valor de x.
```

#### Proposições simples e compostas

- **Simples:** uma só ideia, sem conectivo. "A Receita arrecadou mais."
- **Composta:** duas ou mais simples ligadas por **conectivos**. "A Receita arrecadou mais **e** o déficit caiu."
- O valor lógico da composta depende **só** dos valores das simples e do conectivo.

#### Os conectivos

| Conectivo | Símbolo | Leitura | Verdadeiro quando... | Falso quando... |
|---|---|---|---|---|
| **Negação** | ~p ou ¬p | não p | p é F | p é V |
| **Conjunção** | p ∧ q | p **e** q | **ambos** V | algum é F |
| **Disjunção inclusiva** | p ∨ q | p **ou** q | algum é V | **ambos** F |
| **Disjunção exclusiva** | p ⊻ q | **ou** p **ou** q | valores **diferentes** | valores iguais |
| **Condicional** | p → q | **se** p, **então** q | todos os outros casos | **V → F** |
| **Bicondicional** | p ↔ q | p **se e somente se** q | valores **iguais** | valores diferentes |

> **Regra da condicional ("Vera Fischer é falsa"):** p → q só é falso quando o antecedente é **V** e o consequente é **F**. Se o antecedente é falso, a condicional é verdadeira, seja qual for o consequente.

- Na conjunção, "**mas**", "**porém**", "**embora**" e "**nem**" também valem como **e**: "Pagou, mas atrasou" = pagou ∧ atrasou. "Nem pagou nem declarou" = ~p ∧ ~q.
- A **disjunção exclusiva** aparece como "**ou** p **ou** q" ou "p ou q, **mas não ambos**".

```pergunta
?: Sabe-se que "Se o contribuinte declarou, então ele pagou" é verdadeira e que o contribuinte não pagou. O que se conclui?
- O contribuinte declarou
+ O contribuinte não declarou
- Nada se pode concluir
- A proposição é falsa
!: Se ele tivesse declarado (V), com "pagou" F, a condicional seria V → F, falsa. Como ela é verdadeira, "declarou" tem de ser F.
```

#### Formas de expressar a condicional

"Se p, então q" equivale a:

- "**Quando** p, q" / "**Sempre que** p, q";
- "p **implica** q";
- "p é **condição suficiente** para q";
- "q é **condição necessária** para p";
- "p **somente se** q";
- "**Todo** p é q".

E a bicondicional "p se e somente se q" = "p é **condição necessária e suficiente** para q".

```pergunta
?: "Ser aprovado na prova objetiva é condição necessária para ter a discursiva corrigida." Em forma condicional, isso é:
- Se for aprovado na objetiva, terá a discursiva corrigida
+ Se tiver a discursiva corrigida, foi aprovado na objetiva
- Se não for aprovado na objetiva, terá a discursiva corrigida
- Terá a discursiva corrigida se e somente se for aprovado na objetiva
!: "q é condição necessária para p" = "p → q". Aqui q = aprovado na objetiva; p = discursiva corrigida. Então: se discursiva corrigida, então aprovado.
```

#### Número de linhas e ordem dos conectivos

- Uma tabela-verdade com **n** proposições simples tem **2ⁿ** linhas. Com 3 proposições, 8 linhas; com 4, 16.
- Sem parênteses, a ordem de precedência é: **~**, depois **∧**, depois **∨**, depois **→**, depois **↔**. Em prova, a FGV costuma usar parênteses ou vírgulas para indicar o conectivo principal.

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Considere as proposições: P: "A empresa entregou a declaração"; Q: "A empresa foi multada". Sabe-se que P é falsa e Q é verdadeira. Assinale a proposição composta **verdadeira**.

- (A) P ∧ Q
- (B) P ↔ Q
- (C) Q → P
- (D) P ∨ ~Q
- (E) P → Q

**Gabarito: E.** F → V é verdadeira (antecedente falso). (A) F ∧ V = F. (B) valores diferentes: F. (C) V → F: F. (D) F ∨ F: F.

#### Resumo

- Proposição: declarativa, V ou F. Perguntas, ordens, exclamações e sentenças abertas não são.
- Conjunção: só V com tudo V. Disjunção: só F com tudo F. Exclusiva: V com valores diferentes.
- Condicional: só F em V → F. Bicondicional: V com valores iguais.
- p → q = p é suficiente para q = q é necessária para p = p somente se q = todo p é q.
- Tabela com n proposições: 2ⁿ linhas.

### Tabela-verdade, tautologia e contradição
questoes: pf-2021-agente#54, inss-2022-tecnico#48, inss-2022-tecnico#50

A tabela-verdade mostra o valor lógico de uma proposição composta para **todas as combinações** de valores das simples. A FGV a usa para perguntar se uma proposição é **tautologia**, **contradição** ou **contingência**, ou quantas linhas dão V. Com método, nenhuma tabela é difícil.

#### Montando a tabela

1. Conte as proposições simples: **n**. A tabela tem **2ⁿ** linhas.
2. Na primeira coluna, alterne **metade V, metade F**; na segunda, alterne em blocos da metade do anterior; na última, alterne **V, F, V, F**.
3. Resolva **de dentro para fora**: primeiro negações, depois os parênteses, por fim o conectivo principal.

| p | q | ~p | p ∧ q | p ∨ q | p → q | p ↔ q |
|---|---|---|---|---|---|---|
| V | V | F | V | V | V | V |
| V | F | F | F | V | **F** | F |
| F | V | V | F | V | V | F |
| F | F | V | F | F | V | V |

```pergunta
?: Quantas linhas tem a tabela-verdade da proposição (p ∧ q) → (r ∨ ~s)?
- 4
- 8
+ 16
- 32
!: Há 4 proposições simples (p, q, r, s): 2⁴ = 16 linhas.
```

#### Tautologia, contradição e contingência

- **Tautologia:** **sempre V**, em todas as linhas. Exemplos: p ∨ ~p; p → p; (p ∧ q) → p.
- **Contradição:** **sempre F**. Exemplos: p ∧ ~p; ~(p → p).
- **Contingência:** às vezes V, às vezes F. A maioria das proposições.

**Atalho sem tabela:** para provar que uma condicional é **tautologia**, tente torná-la **falsa** (antecedente V e consequente F). Se isso levar a uma contradição nos valores, ela é tautologia.

Exemplo: (p ∧ q) → p. Para ser F, o antecedente p ∧ q deve ser V (então p = V e q = V) e o consequente p deve ser F. Mas p não pode ser V e F ao mesmo tempo. Logo, nunca é falsa: **tautologia**.

```pergunta
?: A proposição (p ∨ q) → p é:
- Tautologia
- Contradição
+ Contingência
- Equivalente a p ∨ ~p
!: Para ser falsa: p ∨ q = V e p = F. Basta q = V e p = F, o que é possível. Então às vezes é F e às vezes V: contingência.
```

#### Contando linhas verdadeiras

- Uma **conjunção** de n proposições simples é V em **1** linha só (todas V).
- Uma **disjunção** de n proposições simples é F em **1** linha só (todas F), logo V em 2ⁿ − 1.
- Uma **condicional** p → q é F em 1 de 4 linhas; com antecedente e consequente compostos, conte as linhas em que o antecedente é V **e** o consequente é F, e subtraia do total.

Exemplo: (p ∧ q) → r. O antecedente é V só quando p = q = V (2 linhas, por causa de r). Dessas, a condicional é F quando r = F: 1 linha. Logo, é V em **7** das 8 linhas.

#### Proposições logicamente equivalentes e implicação

- Duas proposições são **equivalentes** (≡) quando têm **a mesma tabela-verdade**. Equivalentemente, p ↔ q é tautologia.
- p **implica logicamente** q (p ⇒ q) quando p → q é **tautologia**: sempre que p é V, q também é.

```pergunta
?: Em quantas linhas da tabela-verdade a proposição p ∨ q ∨ r é falsa?
+ 1
- 3
- 7
- 8
!: A disjunção só é falsa quando todas as parcelas são falsas: uma linha (F, F, F). É verdadeira nas outras 7.
```

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Considere a proposição composta S: [(p → q) ∧ p] → q. Sobre S, é correto afirmar que:

- (A) é uma contradição.
- (B) é falsa quando p é verdadeira e q é falsa.
- (C) é uma tautologia.
- (D) é verdadeira em exatamente 3 das 4 linhas de sua tabela-verdade.
- (E) é equivalente a p ∧ q.

**Gabarito: C.** Para S ser falsa, o antecedente (p → q) ∧ p deve ser V e q deve ser F. Se p = V e q = F, então p → q = F, e o antecedente vira F. Não há como S ser falsa: é tautologia (é a regra do *modus ponens*). (B) erra: com p = V e q = F, o antecedente é F, logo S = V. (D) e (E) erram pelo mesmo motivo: S é V nas 4 linhas.

#### Resumo

- 2ⁿ linhas; resolva de dentro para fora.
- Tautologia (sempre V), contradição (sempre F), contingência (às vezes).
- Atalho: tente tornar a condicional falsa; se não der, é tautologia.
- Conjunção de n simples: V em 1 linha; disjunção: F em 1 linha.
- Equivalência: mesma tabela; implicação lógica: a condicional é tautologia.

### Equivalências lógicas
questoes: pf-2021-agente#52, pf-2021-agente#55

Duas proposições são **equivalentes** quando têm a **mesma tabela-verdade**: dizem a mesma coisa com outras palavras. A FGV adora pedir "a afirmação **equivalente** a 'Se o contribuinte não declarou, então foi multado'". São poucas equivalências, e elas resolvem quase todas as questões.

#### As equivalências da condicional

1. **Contrapositiva:** p → q ≡ **~q → ~p**. Inverte e nega as duas.
2. **Condicional em disjunção:** p → q ≡ **~p ∨ q**. Nega a primeira, troca "se... então" por "ou" e mantém a segunda.
3. A **recíproca** (q → p) e a **inversa** (~p → ~q) **não** são equivalentes a p → q. São as alternativas erradas preferidas da banca.

Exemplo: "Se chove, então a rua molha."

- Contrapositiva: "Se a rua **não** molha, então **não** chove." ✔
- Disjunção: "**Não** chove **ou** a rua molha." ✔
- Recíproca: "Se a rua molha, então chove." ✘
- Inversa: "Se não chove, então a rua não molha." ✘

```pergunta
?: Qual proposição é equivalente a "Se o auditor encontrou divergência, então lavrou o auto"?
- Se o auditor lavrou o auto, então encontrou divergência
- Se o auditor não encontrou divergência, então não lavrou o auto
+ Se o auditor não lavrou o auto, então não encontrou divergência
- O auditor encontrou divergência e lavrou o auto
!: Contrapositiva: ~q → ~p. As duas primeiras são a recíproca e a inversa, que não são equivalentes.
```

```pergunta
?: "O contribuinte pagou ou foi inscrito em dívida ativa." Uma equivalente é:
+ Se o contribuinte não pagou, então foi inscrito em dívida ativa
- Se o contribuinte pagou, então não foi inscrito em dívida ativa
- O contribuinte pagou e foi inscrito em dívida ativa
- Se o contribuinte foi inscrito, então não pagou
!: p ∨ q ≡ ~p → q. Nega a primeira e transforma em "se... então". A segunda opção seria verdade só na disjunção exclusiva.
```

#### Outras equivalências

| Nome | Equivalência |
|---|---|
| **Dupla negação** | ~(~p) ≡ p |
| **Comutativa** | p ∧ q ≡ q ∧ p; p ∨ q ≡ q ∨ p |
| **Distributiva** | p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r); p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r) |
| **Bicondicional** | p ↔ q ≡ (p → q) ∧ (q → p) ≡ (p ∧ q) ∨ (~p ∧ ~q) |
| **Exportação** | (p ∧ q) → r ≡ p → (q → r) |
| **Absorção** | p ∨ (p ∧ q) ≡ p; p ∧ (p ∨ q) ≡ p |

- **Condicional com antecedente composto:** (p ∨ q) → r ≡ (p → r) ∧ (q → r). "Se chover ou nevar, a aula é cancelada" = "se chover, é cancelada **e** se nevar, é cancelada".

#### Equivalências com "todo" e "nenhum"

- "**Todo** A é B" ≡ "Se é A, então é B" ≡ "Se **não** é B, então **não** é A" (contrapositiva) ≡ "**Nenhum** A é não B".
- "**Nenhum** A é B" ≡ "Todo A é não B" ≡ "Se é A, então não é B".

```pergunta
?: "Todo auditor estudou Direito Tributário" é equivalente a:
- Todo quem estudou Direito Tributário é auditor
+ Quem não estudou Direito Tributário não é auditor
- Algum auditor não estudou Direito Tributário
- Nenhum auditor estudou Direito Tributário
!: Todo A é B = se A, então B ≡ se não B, então não A (contrapositiva). A primeira é a recíproca; a terceira é a negação.
```

#### Método para questões de equivalência

1. **Traduza** a frase para símbolos (p, q, conectivo).
2. Identifique se a alternativa é **contrapositiva**, **disjunção** ou outra forma conhecida.
3. Se nenhuma bater, monte as tabelas e compare, ou use a técnica de **tornar uma falsa** e ver se a outra também fica falsa nas mesmas condições.

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Considere a afirmação: "Se a empresa não entregou a ECF, então ela não pode emitir certidão negativa." Assinale a afirmação logicamente equivalente.

- (A) Se a empresa entregou a ECF, então ela pode emitir certidão negativa.
- (B) Se a empresa pode emitir certidão negativa, então ela entregou a ECF.
- (C) A empresa entregou a ECF e não pode emitir certidão negativa.
- (D) A empresa não entregou a ECF ou pode emitir certidão negativa.
- (E) Se a empresa não pode emitir certidão negativa, então não entregou a ECF.

**Gabarito: B.** Com p = "não entregou" e q = "não pode emitir", a contrapositiva ~q → ~p é "se pode emitir, então entregou". (A) é a inversa. (E) é a recíproca. (C) é a negação. (D) é p ∨ ~q, que equivale à recíproca; a forma ~p ∨ q seria "a empresa entregou a ECF ou não pode emitir certidão negativa".

#### Resumo

- p → q ≡ ~q → ~p (contrapositiva) ≡ ~p ∨ q.
- Recíproca (q → p) e inversa (~p → ~q) não são equivalentes.
- p ∨ q ≡ ~p → q.
- p ↔ q ≡ (p → q) ∧ (q → p).
- Todo A é B ≡ se A então B ≡ se não B então não A.

### Negação de proposições
questoes: pf-2021-agente#53

Negar uma proposição é escrever outra que seja **falsa sempre que a original for verdadeira**, e vice-versa. A FGV pede "a **negação** de..." quase em toda prova, e as alternativas erradas são equivalências ou negações pela metade. As regras são poucas e fixas.

#### Negação das compostas

| Proposição | Negação | Como lembrar |
|---|---|---|
| p ∧ q | **~p ∨ ~q** | nega as duas e troca **e** por **ou** (De Morgan) |
| p ∨ q | **~p ∧ ~q** | nega as duas e troca **ou** por **e** (De Morgan) |
| p → q | **p ∧ ~q** | **"mantém a primeira e nega a segunda"** (MA-NÉ) |
| p ↔ q | **p ⊻ q** (ou p ↔ ~q) | "ou um ou outro, mas não ambos" |
| p ⊻ q | **p ↔ q** | "se e somente se" |

- A negação de uma condicional **não é uma condicional**: é uma **conjunção**. Alternativa com "se... então" na negação de condicional está errada.

```pergunta
?: Qual é a negação de "Se o contribuinte declarou, então pagou o imposto"?
- Se o contribuinte não declarou, então não pagou o imposto
- O contribuinte não declarou e não pagou o imposto
+ O contribuinte declarou e não pagou o imposto
- O contribuinte não declarou ou pagou o imposto
!: ~(p → q) ≡ p ∧ ~q: mantém a primeira, nega a segunda, troca por "e". A última é equivalente à original, não a negação.
```

```pergunta
?: Qual é a negação de "O auditor analisou o processo e lavrou o auto"?
- O auditor não analisou o processo e não lavrou o auto
+ O auditor não analisou o processo ou não lavrou o auto
- Se o auditor analisou o processo, então lavrou o auto
- O auditor analisou o processo ou lavrou o auto
!: De Morgan: ~(p ∧ q) ≡ ~p ∨ ~q. Basta uma das partes ser falsa para a conjunção ser falsa.
```

#### Negação com quantificadores

| Proposição | Negação |
|---|---|
| **Todo** A é B | **Algum** A **não** é B (= existe A que não é B) |
| **Algum** A é B | **Nenhum** A é B (= todo A é não B) |
| **Nenhum** A é B | **Algum** A é B |
| **Algum** A **não** é B | **Todo** A é B |

- A negação de "**todo**" **não** é "nenhum": basta **um contraexemplo**. "Todos os contribuintes pagaram" é negada por "**pelo menos um** contribuinte **não** pagou".
- Formas de "algum": existe, pelo menos um, há.

```pergunta
?: A negação de "Todos os processos foram julgados no prazo" é:
- Nenhum processo foi julgado no prazo
+ Pelo menos um processo não foi julgado no prazo
- Todos os processos foram julgados fora do prazo
- Algum processo foi julgado no prazo
!: Para negar "todos", basta um contraexemplo: existe pelo menos um que não foi julgado no prazo.
```

#### Negações em frases do dia a dia

- **Advérbios e comparações:** a negação de "**maior**" é "**menor ou igual**", não "menor". A negação de "x > 5" é "x ≤ 5".
- **"Sempre"** é negado por "**às vezes não**" (pelo menos uma vez não); "**nunca**" por "**às vezes sim**".
- **Antônimos não negam:** "O processo é rápido" não se nega com "O processo é lento" (pode ser nem rápido nem lento); nega-se com "O processo **não** é rápido".
- **Composta com quantificador:** "Todo auditor é rigoroso **e** justo" → "Algum auditor **não** é rigoroso **ou não** é justo".

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Assinale a negação lógica de: "Se todas as declarações foram entregues, então nenhuma multa será aplicada."

- (A) Se nem todas as declarações foram entregues, então alguma multa será aplicada.
- (B) Todas as declarações foram entregues e alguma multa será aplicada.
- (C) Nenhuma declaração foi entregue e todas as multas serão aplicadas.
- (D) Alguma declaração não foi entregue ou nenhuma multa será aplicada.
- (E) Todas as declarações foram entregues e nenhuma multa será aplicada.

**Gabarito: B.** ~(p → q) ≡ p ∧ ~q. Mantém p ("todas foram entregues") e nega q: a negação de "nenhuma multa" é "alguma multa". (A) é a inversa. (C) nega errado os quantificadores. (D) é equivalente à original (~p ∨ q). (E) não nega q.

#### Resumo

- ~(p ∧ q) ≡ ~p ∨ ~q; ~(p ∨ q) ≡ ~p ∧ ~q (De Morgan).
- ~(p → q) ≡ p ∧ ~q (mantém a primeira, nega a segunda).
- ~(p ↔ q) ≡ p ⊻ q.
- Todo → algum não; algum → nenhum; nenhum → algum.
- Maior → menor ou igual; sempre → pelo menos uma vez não; antônimo não é negação.

### Argumentos e validade
questoes: pf-2021-agente#56, pf-2021-agente#57

Um **argumento** é um conjunto de **premissas** que leva a uma **conclusão**. Ele é **válido** quando, **se todas as premissas forem verdadeiras, a conclusão é obrigatoriamente verdadeira**. A FGV dá premissas em linguagem comum e pede "o que se conclui", ou pergunta se um argumento é válido.

#### Validade não é verdade

- A validade depende da **forma**, não do conteúdo. "Todo peixe voa; Rex é peixe; logo Rex voa" é **válido** (a forma é boa), embora as premissas sejam falsas.
- Um argumento é **inválido** (sofisma, falácia) quando é possível ter **todas as premissas V e a conclusão F**.
- Em prova, **assuma as premissas como verdadeiras**, mesmo que pareçam absurdas, e veja o que decorre delas.

#### Formas válidas que caem

| Nome | Forma | Exemplo |
|---|---|---|
| **Modus ponens** | p → q; p; logo **q** | Se declarou, pagou. Declarou. Logo, pagou. |
| **Modus tollens** | p → q; ~q; logo **~p** | Se declarou, pagou. Não pagou. Logo, não declarou. |
| **Silogismo hipotético** | p → q; q → r; logo **p → r** | Se atrasa, paga multa; se paga multa, perde o desconto. Logo, se atrasa, perde o desconto. |
| **Silogismo disjuntivo** | p ∨ q; ~p; logo **q** | Pagou à vista ou parcelou. Não pagou à vista. Logo, parcelou. |
| **Dilema construtivo** | p → q; r → s; p ∨ r; logo **q ∨ s** | — |

#### Falácias formais (inválidas)

- **Afirmação do consequente:** p → q; q; logo p. ✘ "Se chove, a rua molha. A rua molhou. Logo, choveu." (pode ter sido um caminhão-pipa).
- **Negação do antecedente:** p → q; ~p; logo ~q. ✘ "Se chove, a rua molha. Não choveu. Logo, a rua não molhou."

```pergunta
?: "Se a empresa está em dia, ela obtém a certidão. A empresa obteve a certidão. Logo, está em dia." O argumento é:
- Válido, por modus ponens
- Válido, por modus tollens
+ Inválido, por afirmação do consequente
- Inválido, por negação do antecedente
!: Da condicional e do consequente verdadeiro não se tira o antecedente. A certidão pode ter vindo por outro caminho (positiva com efeitos de negativa, por exemplo).
```

#### Método para "o que se conclui"

1. **Traduza** cada premissa em símbolos.
2. Procure uma premissa **simples** (sem conectivo): ela é o ponto de partida, porque seu valor é conhecido.
3. Propague os valores pelas condicionais e disjunções, usando *modus ponens*, *tollens* e silogismo disjuntivo.
4. Se não houver premissa simples, **teste a conclusão**: suponha a conclusão **falsa** com todas as premissas verdadeiras. Se der contradição, o argumento é válido.

**Exemplo.** Premissas: (1) Se Ana é auditora, Bia é analista. (2) Se Bia é analista, Caio é técnico. (3) Caio não é técnico.

- De (3) e (2), por *modus tollens*: Bia **não** é analista.
- De (1) e disso, por *modus tollens*: Ana **não** é auditora.

```pergunta
?: Premissas: "O contribuinte parcelou ou pagou à vista." "Se pagou à vista, recebeu desconto." "Não recebeu desconto." Conclui-se que o contribuinte:
- Pagou à vista
+ Parcelou
- Não parcelou
- Pagou à vista e parcelou
!: De "não recebeu desconto" e da condicional: não pagou à vista (modus tollens). Da disjunção: parcelou (silogismo disjuntivo).
```

#### Diagramas para argumentos com "todo", "algum" e "nenhum"

Com quantificadores, desenhe **diagramas de Venn**: "todo A é B" põe o círculo A **dentro** de B; "nenhum A é B" deixa os círculos **separados**; "algum A é B" faz os círculos se **cruzarem**, com pelo menos um elemento na interseção. O argumento é válido se **todo** desenho possível das premissas mostrar a conclusão. Esse método está na aula de quantificadores.

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Considere as premissas:

1. Se o sistema ficou fora do ar, o prazo foi prorrogado.
2. Se o prazo foi prorrogado, a multa não foi aplicada.
3. A multa foi aplicada.

Pode-se concluir que:

- (A) o sistema ficou fora do ar e o prazo foi prorrogado.
- (B) o prazo foi prorrogado.
- (C) o sistema não ficou fora do ar.
- (D) o sistema ficou fora do ar, mas a multa foi aplicada.
- (E) nada se pode concluir sobre o sistema.

**Gabarito: C.** De (3), "a multa não foi aplicada" é F; por *modus tollens* em (2), o prazo **não** foi prorrogado; por *modus tollens* em (1), o sistema **não** ficou fora do ar. (A), (B) e (D) contrariam essas conclusões. (E) erra: a cadeia de *modus tollens* leva até o sistema.

#### Resumo

- Válido: premissas V garantem conclusão V. Validade é forma, não conteúdo.
- Válidos: modus ponens, modus tollens, silogismo hipotético, silogismo disjuntivo.
- Falácias: afirmar o consequente e negar o antecedente.
- Comece pela premissa simples e propague; ou suponha a conclusão falsa e procure contradição.

### Lógica de argumentação com quantificadores

Os **quantificadores** (todo, algum, nenhum) transformam frases em relações entre **conjuntos**. A FGV cobra silogismos do tipo "Todo A é B; algum C é A; logo..." e pede a conclusão **necessariamente** verdadeira. O método mais seguro é desenhar **diagramas de Venn** e testar **todos** os desenhos possíveis.

#### As quatro proposições categóricas

| Forma | Leitura | Diagrama |
|---|---|---|
| **Todo A é B** | universal afirmativa | círculo A **dentro** de B (A ⊂ B) |
| **Nenhum A é B** | universal negativa | círculos **separados** (sem interseção) |
| **Algum A é B** | particular afirmativa | círculos com **interseção não vazia** |
| **Algum A não é B** | particular negativa | existe parte de A **fora** de B |

- "**Algum**" em lógica significa "**pelo menos um**", e **não exclui** "todos". "Algum auditor é contador" é verdadeira mesmo que todos os auditores sejam contadores.
- "Todo A é B" **não** garante que exista algum A, mas a banca costuma supor que os conjuntos não são vazios.
- "Todo A é B" **não** significa "todo B é A": o B pode ser maior.

```pergunta
?: "Todo auditor é servidor público." Daí se conclui necessariamente que:
- Todo servidor público é auditor
+ Quem não é servidor público não é auditor
- Algum servidor público não é auditor
- Nenhum servidor público é auditor
!: A ⊂ B: quem está fora de B está fora de A (contrapositiva). Que B seja maior que A é possível, mas não necessário.
```

#### Método dos diagramas

1. Desenhe primeiro as premissas **universais** (todo, nenhum), que são mais rígidas.
2. Depois as **particulares** (algum), marcando o elemento onde é **obrigatório** que ele esteja.
3. Se houver mais de um jeito de desenhar, teste a conclusão em **todos**. Ela só é necessária se valer em todos.

**Exemplo 1.** "Todo A é B. Todo B é C." Logo, **todo A é C** (A ⊂ B ⊂ C). ✔

**Exemplo 2.** "Todo A é B. Algum C é A." Logo, **algum C é B**: o elemento que é C e A está dentro de A, portanto dentro de B. ✔

**Exemplo 3.** "Nenhum A é B. Algum C é A." Logo, **algum C não é B**: o elemento que é C e A não pode estar em B. ✔

**Exemplo 4.** "Todo A é B. Algum C é B." **Nada se conclui** sobre A e C: o C pode estar na parte de B fora de A. ✘

```pergunta
?: "Nenhum contribuinte omisso recebe restituição. Alguns empresários são contribuintes omissos." Conclui-se necessariamente que:
- Nenhum empresário recebe restituição
+ Algum empresário não recebe restituição
- Todo empresário é omisso
- Algum empresário recebe restituição
!: Os empresários omissos estão no conjunto dos omissos, que não toca o dos que recebem restituição. Sobre os outros empresários, nada se sabe.
```

#### Erros comuns

- Concluir "**nenhum**" quando só se sabe "**algum não**".
- Concluir que dois conjuntos se cruzam só porque ambos estão dentro de um terceiro ("Todo A é C; todo B é C" não diz nada sobre A e B).
- Esquecer que "algum" pode ser "todos".
- Confundir "**somente** A é B" (= todo B é A) com "todo A é B".

```pergunta
?: "Todo auditor é aprovado em concurso. Todo analista é aprovado em concurso." Conclui-se que:
- Todo auditor é analista
- Algum auditor é analista
- Nenhum auditor é analista
+ Nada se pode concluir sobre a relação entre auditores e analistas
!: Os dois conjuntos estão dentro do conjunto dos aprovados, mas podem se cruzar ou não. Nenhuma das três primeiras é necessária.
```

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Sabe-se que:

- Todo processo julgado pelo CARF passou pela DRJ.
- Nenhum processo arquivado passou pela DRJ.
- Algum processo de 2025 foi julgado pelo CARF.

Pode-se concluir necessariamente que:

- (A) nenhum processo de 2025 foi arquivado.
- (B) algum processo de 2025 não foi arquivado.
- (C) todo processo que passou pela DRJ foi julgado pelo CARF.
- (D) algum processo arquivado foi julgado pelo CARF.
- (E) todo processo de 2025 passou pela DRJ.

**Gabarito: B.** O processo de 2025 julgado pelo CARF passou pela DRJ, e quem passou pela DRJ não foi arquivado. Logo, esse processo de 2025 não foi arquivado. (A) generaliza: outros processos de 2025 podem ter sido arquivados. (C) inverte o "todo". (D) contradiz: os do CARF estão na DRJ, separada dos arquivados. (E) generaliza "algum" para "todo".

#### Resumo

- Todo A é B: A dentro de B. Nenhum: separados. Algum: interseção. Algum não: parte de A fora de B.
- "Algum" = pelo menos um, sem excluir todos.
- Desenhe universais primeiro, depois particulares; a conclusão precisa valer em todos os desenhos.
- Todo A é B + todo B é C ⇒ todo A é C. Todo A é B + algum C é A ⇒ algum C é B. Dois conjuntos dentro de um terceiro: nada se conclui.

## Conjuntos

### Teoria dos conjuntos
questoes: pf-2021-agente#58, pf-2021-agente#59, pf-2021-agente#60, inss-2022-tecnico#47

Conjuntos aparecem em questões de **contagem com sobreposição**: quantos fazem duas coisas, quantos não fazem nenhuma, quantos fazem só uma. A ferramenta é o **diagrama de Venn**, preenchido **de dentro para fora**.

#### Noções e operações

- **Pertinência** (∈) liga elemento e conjunto; **inclusão** (⊂) liga conjunto e conjunto. "3 ∈ {1, 2, 3}"; "{1, 2} ⊂ {1, 2, 3}".
- **Conjunto vazio** (∅) está contido em **qualquer** conjunto.
- **Conjunto das partes:** um conjunto com **n** elementos tem **2ⁿ subconjuntos** (incluindo ∅ e ele mesmo).
- **União** A ∪ B: elementos que estão em A **ou** em B (ou em ambos).
- **Interseção** A ∩ B: elementos que estão em A **e** em B.
- **Diferença** A − B: elementos de A que **não** estão em B ("só A").
- **Complementar** de A (Aᶜ): o que está no universo e **fora** de A.

```pergunta
?: Quantos subconjuntos tem o conjunto {IR, IPI, IOF, II}?
- 4
- 8
+ 16
- 24
!: Um conjunto com n elementos tem 2ⁿ subconjuntos: 2⁴ = 16, contando o vazio e o próprio conjunto.
```

#### Fórmula da união

- Dois conjuntos: **n(A ∪ B) = n(A) + n(B) − n(A ∩ B)**.
- Três conjuntos: **n(A ∪ B ∪ C) = n(A) + n(B) + n(C) − n(A ∩ B) − n(A ∩ C) − n(B ∩ C) + n(A ∩ B ∩ C)**.
- **Nenhum** = total − união.

A interseção é subtraída porque foi contada duas vezes; com três conjuntos, a interseção tripla é somada de volta porque foi tirada demais.

**Exemplo.** Numa turma de 50 candidatos, 30 estudam Tributário, 25 estudam Contabilidade e 10 estudam as duas. Quantos não estudam nenhuma?

- União: 30 + 25 − 10 = **45**.
- Nenhuma: 50 − 45 = **5**.
- Só Tributário: 30 − 10 = 20; só Contabilidade: 25 − 10 = 15.

```pergunta
?: Numa empresa de 80 empregados, 45 falam inglês, 30 falam espanhol e 12 falam os dois idiomas. Quantos não falam nenhum dos dois?
- 5
+ 17
- 23
- 35
!: União = 45 + 30 − 12 = 63. Nenhum = 80 − 63 = 17.
```

#### Diagrama de três conjuntos: de dentro para fora

1. Comece pela **interseção dos três**.
2. Preencha as interseções **duas a duas**, descontando a tripla ("só A e B" = A ∩ B − tripla).
3. Preencha os "**só A**", "**só B**", "**só C**", descontando tudo que já foi posto em cada círculo.
4. Some as regiões e compare com o total para achar quem está **fora**.

**Exemplo.** Dos 100 contribuintes fiscalizados: 40 tinham problema no IR, 35 no IPI, 30 no PIS; 15 no IR e no IPI; 10 no IR e no PIS; 12 no IPI e no PIS; 5 nos três.

- Só IR e IPI: 15 − 5 = 10; só IR e PIS: 10 − 5 = 5; só IPI e PIS: 12 − 5 = 7.
- Só IR: 40 − (10 + 5 + 5) = 20; só IPI: 35 − (10 + 7 + 5) = 13; só PIS: 30 − (5 + 7 + 5) = 13.
- União: 20 + 13 + 13 + 10 + 5 + 7 + 5 = **73**. Sem problema: 100 − 73 = **27**.
- Conferindo pela fórmula: 40 + 35 + 30 − 15 − 10 − 12 + 5 = 73. ✔

```pergunta
?: No exemplo acima, quantos contribuintes tinham problema em exatamente um tributo?
- 33
+ 46
- 52
- 73
!: Só IR (20) + só IPI (13) + só PIS (13) = 46.
```

#### Pegadinhas

- "**Pelo menos um**" = a união. "**Exatamente um**" = soma dos "só". "**No máximo um**" = nenhum + exatamente um.
- Quando o enunciado dá "**só A**" em vez de "A", não desconte de novo.
- Questões com **mínimo de interseção**: n(A ∩ B) ≥ n(A) + n(B) − total. Com 70% que leem jornal e 60% que veem TV, pelo menos 30% fazem as duas coisas.

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Em uma delegacia da Receita, 60 servidores fizeram pelo menos um de dois cursos, A e B. Sabe-se que 38 fizeram o curso A e 34 fizeram o curso B. O número de servidores que fizeram apenas o curso A é:

- (A) 12
- (B) 22
- (C) 26
- (D) 34
- (E) 38

**Gabarito: C.** A união é 60 (todos fizeram pelo menos um). 60 = 38 + 34 − n(A ∩ B), logo n(A ∩ B) = 12. Só A = 38 − 12 = **26**. (A) é a interseção; (B) é "só B" (34 − 12); (E) é o total de A.

#### Resumo

- ∈ (elemento) × ⊂ (conjunto); n elementos ⇒ 2ⁿ subconjuntos.
- n(A ∪ B) = n(A) + n(B) − n(A ∩ B); com três, soma os três, tira as duplas, soma a tripla.
- Diagrama de dentro para fora; nenhum = total − união.
- Pelo menos um = união; exatamente um = soma dos "só"; mínimo da interseção = soma − total.

## Contagem e probabilidade

### Princípio fundamental da contagem e arranjos
questoes: pf-2021-agente#49, pf-2021-agente#50, pf-2021-agente#51

Contar sem listar: quantas senhas, placas, comissões ordenadas ou caminhos existem. Tudo começa no **princípio fundamental da contagem (PFC)**, e os **arranjos** são um caso particular dele. A pergunta-chave em toda questão é: **a ordem importa?**

#### Princípio fundamental da contagem

Se uma decisão tem **etapas sucessivas e independentes**, com m modos na primeira, n na segunda e assim por diante, o total de modos é o **produto**: **m × n × ...**

- **"E"** (etapas que acontecem juntas) → **multiplica**.
- **"OU"** (casos que se excluem) → **soma**.

**Exemplo.** Uma senha tem 2 letras (de 26) seguidas de 3 algarismos (de 10), **com repetição**: 26 × 26 × 10 × 10 × 10 = **676.000** senhas.

**Sem repetição:** 26 × 25 × 10 × 9 × 8 = **468.000**.

```pergunta
?: Um contribuinte pode escolher entre 3 formas de declaração, 2 modos de pagamento e 4 datas. De quantas maneiras pode combinar as três escolhas?
- 9
- 12
+ 24
- 48
!: Etapas independentes: multiplica. 3 × 2 × 4 = 24.
```

#### Restrições: comece por elas

Quando uma posição tem restrição, **preencha-a primeiro**.

**Exemplo.** Quantos números de 3 algarismos **distintos** são **pares**?

- Último algarismo (par): 0, 2, 4, 6, 8. Mas o **zero não pode ser o primeiro**, o que complica. Separe os casos:
  - Termina em **0**: último = 1 modo; primeiro = 9 (1 a 9); meio = 8. Total: 9 × 8 × 1 = **72**.
  - Termina em **2, 4, 6 ou 8**: último = 4 modos; primeiro = 8 (1 a 9 menos o usado); meio = 8 (inclui o zero, menos os dois usados). Total: 8 × 8 × 4 = **256**.
- Soma (casos exclusivos, "ou"): 72 + 256 = **328**.

#### Fatorial

**n! = n × (n − 1) × ... × 2 × 1**, com **0! = 1**.

- 3! = 6; 4! = 24; 5! = 120; 6! = 720; 7! = 5.040.
- Simplifique antes de multiplicar: 8! / 6! = 8 × 7 = 56.

#### Arranjo simples

Escolher **p** elementos de um total de **n**, **importando a ordem**, sem repetição:

**A(n, p) = n! / (n − p)!** = n × (n − 1) × ... (p fatores).

- **Exemplo:** de 10 auditores, escolher **presidente, vice e secretário** (cargos diferentes, a ordem importa): A(10, 3) = 10 × 9 × 8 = **720**.
- Teste da ordem: troque dois escolhidos de lugar. Se o resultado **muda** (presidente vira vice), a ordem importa: **arranjo**. Se **não muda** (comissão sem cargos), é **combinação**.

```pergunta
?: Num pódio com ouro, prata e bronze, de quantas formas 8 atletas podem ocupar as três posições?
- 56
+ 336
- 512
- 40.320
!: A ordem importa (ouro ≠ prata): A(8, 3) = 8 × 7 × 6 = 336.
```

#### Arranjo com repetição

Quando os elementos **podem se repetir**, cada posição tem n opções: **nᵖ**.

- Placas com 4 algarismos: 10⁴ = **10.000**.
- Respostas de um gabarito com 10 questões de 5 alternativas: 5¹⁰.

```pergunta
?: Quantas sequências diferentes de respostas há numa prova com 4 questões, cada uma com 5 alternativas (A a E)?
- 20
- 120
+ 625
- 1.024
!: Cada questão tem 5 opções, com repetição: 5⁴ = 625.
```

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Um código de protocolo é formado por 3 letras distintas, escolhidas entre A, B, C, D e E, seguidas de 2 algarismos distintos, escolhidos entre 1, 2, 3 e 4. O número de códigos que **começam pela letra A** é:

- (A) 48
- (B) 72
- (C) 144
- (D) 240
- (E) 720

**Gabarito: C.** Primeira letra fixa (A): 1 modo. Segunda e terceira letras distintas entre as 4 restantes: 4 × 3 = 12. Algarismos distintos entre 4: 4 × 3 = 12. Total: 1 × 12 × 12 = **144**. (E) é o total sem a restrição (5 × 4 × 3 × 12 = 720).

#### Resumo

- PFC: etapas "e" multiplicam; casos "ou" somam.
- Comece pela posição com restrição; separe casos quando a restrição depende de outra posição (zero na frente).
- n! com 0! = 1; simplifique frações de fatoriais.
- Arranjo simples: ordem importa, A(n, p) = n!/(n − p)!. Com repetição: nᵖ.
- Teste: trocar dois escolhidos muda o resultado? Sim → arranjo; não → combinação.

### Combinações e permutações
questoes: pf-2021-agente#49, pf-2021-agente#51, rfb-2022-auditor-p1#20, rfb-2022-auditor-p1#23, rfb-2022-analista-p1#31, bb-2023-escriturario#20

Combinações e permutações completam a análise combinatória. A FGV cobrou o tema em duas questões na prova de Auditor de 2022, quase sempre com **comissões** (combinação) ou **anagramas e filas** (permutação), e com alguma restrição no meio.

#### Combinação simples

Escolher **p** elementos de **n**, **sem importar a ordem**:

**C(n, p) = n! / [p! × (n − p)!]**

- Na prática: faça o arranjo e **divida por p!**, que tira as ordens repetidas. C(10, 3) = (10 × 9 × 8) / (3 × 2 × 1) = **120**.
- **Propriedade:** C(n, p) = C(n, n − p). Escolher 3 de 10 para ficar é o mesmo que escolher 7 para sair. C(10, 7) = C(10, 3) = 120.
- C(n, 1) = n; C(n, n) = 1; C(n, 0) = 1; C(n, 2) = n(n − 1)/2 (útil para "apertos de mão" e "jogos entre times").

```pergunta
?: De um grupo de 8 auditores, quantas comissões de 3 membros, sem cargos, podem ser formadas?
- 24
+ 56
- 336
- 512
!: A ordem não importa: C(8, 3) = (8 × 7 × 6)/(3 × 2 × 1) = 56. O 336 seria o arranjo.
```

#### Comissões com restrições

- **"Com homens e mulheres":** multiplique as escolhas de cada grupo. Comissão de 2 homens (de 5) e 2 mulheres (de 4): C(5, 2) × C(4, 2) = 10 × 6 = **60**.
- **"Pelo menos um":** use o **complementar**: total − nenhum. Comissões de 3 (de 5 homens e 4 mulheres) com pelo menos uma mulher: C(9, 3) − C(5, 3) = 84 − 10 = **74**.
- **"Fulano deve estar":** fixe-o e escolha os demais: C(n − 1, p − 1). **"Fulano não pode estar":** C(n − 1, p). **"Dois que não podem estar juntos":** total − comissões com os dois juntos.

```pergunta
?: De 6 auditores e 4 analistas, quantas equipes de 3 pessoas têm pelo menos um analista?
- 20
- 80
+ 100
- 120
!: Total C(10, 3) = 120. Sem analista (só auditores): C(6, 3) = 20. Com pelo menos um analista: 120 − 20 = 100.
```

#### Permutação simples

Ordenar **todos** os n elementos distintos: **Pₙ = n!**

- **Filas:** 5 pessoas numa fila: 5! = **120**.
- **Anagramas** de palavra com letras distintas: FISCO tem 5! = **120** anagramas.
- **Restrições:** "começa com F": fixa F e permuta o resto, 4! = 24. "Duas pessoas juntas": trate-as como um **bloco** (n − 1)! e multiplique por 2! (a ordem dentro do bloco).

#### Permutação com repetição

Quando há elementos **repetidos**, divida pelos fatoriais das repetições:

**P = n! / (a! × b! × ...)**

- Anagramas de **ARARA** (5 letras: A três vezes, R duas): 5! / (3! × 2!) = 120 / 12 = **10**.
- Também resolve **caminhos em grade**: ir de um canto a outro com 4 passos para a direita e 3 para cima = 7! / (4! × 3!) = **35**.

```pergunta
?: Quantos anagramas tem a palavra TAXA?
- 6
+ 12
- 24
- 4
!: 4 letras, com o A repetido duas vezes: 4!/2! = 24/2 = 12.
```

#### Permutação circular

Pessoas em volta de uma **mesa redonda**, quando só importa a posição relativa: **PCₙ = (n − 1)!**. Seis pessoas: 5! = **120**.

#### Como decidir

1. Usa **todos** os elementos e só ordena? **Permutação**.
2. Escolhe **parte** e a ordem **importa**? **Arranjo**.
3. Escolhe **parte** e a ordem **não importa**? **Combinação**.
4. Há "pelo menos"? Pense no **complementar**.

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Uma equipe de fiscalização terá 4 integrantes, escolhidos entre 5 auditores e 3 analistas. A equipe deve ter **exatamente 2 analistas**, e um auditor específico, Paulo, **não pode** participar por estar de férias. O número de equipes possíveis é:

- (A) 18
- (B) 30
- (C) 36
- (D) 60
- (E) 70

**Gabarito: A.** Analistas: C(3, 2) = 3. Auditores: sobram 4 (sem Paulo), e são escolhidos 2: C(4, 2) = 6. Total: 3 × 6 = **18**. (B) esquece de excluir Paulo (3 × C(5, 2) = 30). (E) é C(8, 4), sem nenhuma restrição.

#### Resumo

- Combinação: ordem não importa, C(n, p) = n!/[p!(n − p)!] = arranjo ÷ p!; C(n, p) = C(n, n − p).
- Grupos distintos: multiplique as combinações; "pelo menos um": total − nenhum.
- Permutação: n!; com repetição: n!/(a! b! ...); circular: (n − 1)!.
- Bloco para "juntos" (× ordem interna); complementar para "separados".

### Probabilidade
questoes: pf-2021-agente#60, rfb-2022-auditor-p1#25, rfb-2022-analista-p1#26, rfb-2022-analista-p1#27

Probabilidade é a medida da chance de um evento: **casos favoráveis / casos possíveis**, quando todos são igualmente prováveis. A FGV cobrou o tema na prova de Auditor de 2022 e costuma misturá-lo com contagem. As regras do "e" e do "ou" resolvem quase tudo.

#### Definição e propriedades

- **P(A) = n(A) / n(Ω)**, em que Ω é o espaço amostral (todos os resultados possíveis).
- 0 ≤ P(A) ≤ 1. P(evento impossível) = 0; P(evento certo) = 1.
- **Complementar:** P(não A) = **1 − P(A)**. Muito útil para "**pelo menos um**".

**Exemplo.** Num lote de 20 declarações, 5 têm erro. Sorteando uma, P(erro) = 5/20 = **1/4 = 25%**.

```pergunta
?: Dois dados comuns são lançados. Qual a probabilidade de a soma ser 7?
- 1/12
+ 1/6
- 7/36
- 1/4
!: São 36 resultados. Soma 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) = 6 casos. 6/36 = 1/6.
```

#### Regra do "ou": união

- **P(A ∪ B) = P(A) + P(B) − P(A ∩ B)**.
- Se A e B são **mutuamente exclusivos** (não acontecem juntos), P(A ∩ B) = 0 e basta somar.

#### Regra do "e": interseção e independência

- **Eventos independentes** (um não afeta o outro): **P(A ∩ B) = P(A) × P(B)**.
- **Dependentes** (sem reposição, por exemplo): **P(A ∩ B) = P(A) × P(B | A)**, em que P(B | A) é a probabilidade de B **sabendo** que A ocorreu.

**Exemplo sem reposição.** Uma urna tem 3 bolas azuis e 2 vermelhas. Retiram-se duas, sem reposição. P(as duas azuis) = 3/5 × 2/4 = 6/20 = **3/10**.

**Exemplo com reposição.** Mesma urna, com reposição: 3/5 × 3/5 = **9/25**.

```pergunta
?: A probabilidade de um contribuinte ser selecionado para fiscalização é 10%. Selecionando-se, de forma independente, dois contribuintes, a probabilidade de nenhum ser fiscalizado é:
- 0,01
- 0,20
+ 0,81
- 0,90
!: P(não fiscalizado) = 0,9. Independentes: 0,9 × 0,9 = 0,81.
```

#### "Pelo menos um": use o complementar

P(pelo menos um) = **1 − P(nenhum)**.

**Exemplo.** Um sistema falha com probabilidade 0,2 a cada dia, independentemente. Em 3 dias, P(pelo menos uma falha) = 1 − 0,8³ = 1 − 0,512 = **0,488**.

#### Probabilidade condicional

**P(A | B) = P(A ∩ B) / P(B)**: o espaço amostral **encolhe** para B.

**Exemplo com tabela.** De 200 processos, 120 são de IR e 80 de IPI; entre os de IR, 30 têm recurso; entre os de IPI, 20.

| | Com recurso | Sem recurso | Total |
|---|---|---|---|
| IR | 30 | 90 | 120 |
| IPI | 20 | 60 | 80 |
| Total | 50 | 150 | 200 |

- P(recurso) = 50/200 = 1/4.
- P(IR | recurso) = 30/50 = **3/5**: entre os que têm recurso, 3 em 5 são de IR.

#### Probabilidade total e Bayes (noção)

Quando um evento pode acontecer por vários caminhos, some os caminhos: **P(B) = P(A₁)P(B|A₁) + P(A₂)P(B|A₂) + ...** E, para "voltar" ao caminho, **P(A₁|B) = P(A₁)P(B|A₁) / P(B)** (Bayes). A aula de Estatística aprofunda.

```pergunta
?: Na tabela de processos acima, sorteado um processo de IPI, qual a probabilidade de ele ter recurso?
- 1/10
+ 1/4
- 2/5
- 1/2
!: Condicional: o espaço vira os 80 processos de IPI. 20/80 = 1/4.
```

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

Uma caixa contém 4 processos de IR e 6 de IPI. Dois processos são retirados ao acaso, sem reposição. A probabilidade de serem **de tributos diferentes** é:

- (A) 4/15
- (B) 6/25
- (C) 12/25
- (D) 8/15
- (E) 2/3

**Gabarito: D.** Dois caminhos: IR depois IPI = 4/10 × 6/9 = 24/90; IPI depois IR = 6/10 × 4/9 = 24/90. Soma: 48/90 = **8/15**. Por combinação: C(4,1) × C(6,1) / C(10, 2) = 24/45 = 8/15. (A) é só um dos caminhos (24/90 = 4/15). (C) usa reposição só num caminho (2 × 4/10 × 6/10 = 12/25 é com reposição).

#### Resumo

- P = favoráveis / possíveis; P(não A) = 1 − P(A).
- "Ou": soma e tira a interseção; exclusivos, só soma.
- "E": independentes multiplicam; sem reposição, multiplica pela condicional.
- Pelo menos um = 1 − nenhum.
- Condicional: o espaço encolhe; P(A|B) = P(A ∩ B)/P(B). Total soma os caminhos; Bayes volta ao caminho.

## Matemática aplicada

### Sequências, progressões e proporcionalidade
questoes: prf-2021-policial#27, prf-2021-policial#28, prf-2021-policial#29, prf-2021-policial#30, prf-2021-policial#31, prf-2021-policial#32, rfb-2022-auditor-p1#24, rfb-2022-auditor-p1#26, rfb-2022-analista-p1#28, rfb-2022-analista-p1#30, prf-2019-policial#21, prf-2019-policial#22, prf-2019-policial#23

Esta aula junta a "matemática aplicada" que a FGV cobra em Raciocínio Lógico: descobrir o padrão de uma **sequência**, usar **progressões aritméticas e geométricas**, e resolver problemas de **razão, proporção, regra de três e porcentagem**. São contas simples, mas com pegadinhas de interpretação.

#### Sequências lógicas

Procure o padrão nesta ordem:

1. **Diferenças** entre termos consecutivos (constantes? crescem de 1 em 1?).
2. **Razões** (multiplica sempre pelo mesmo número?).
3. **Intercaladas:** duas sequências misturadas nas posições pares e ímpares.
4. **Padrões de letras** (posição no alfabeto), de **figuras** (rotação, acréscimo) ou **ciclos** (repetição a cada k termos: use o **resto da divisão** da posição por k).

**Exemplo.** 2, 5, 10, 17, 26, ... Diferenças: 3, 5, 7, 9 (ímpares). Próximo: 26 + 11 = **37**. (São n² + 1.)

**Exemplo de ciclo.** A sequência A, B, C, D, A, B, C, D, ... Qual o 50º termo? 50 ÷ 4 = 12, resto **2** → **B**.

```pergunta
?: Na sequência 3, 6, 11, 18, 27, ..., o próximo termo é:
- 36
+ 38
- 40
- 45
!: As diferenças são 3, 5, 7, 9; a próxima é 11. 27 + 11 = 38. (Os termos são n² + 2.)
```

#### Progressão aritmética (PA)

Cada termo é o anterior **mais** uma razão **r**.

- **Termo geral:** aₙ = a₁ + (n − 1) × r.
- **Soma dos n primeiros:** Sₙ = (a₁ + aₙ) × n / 2.
- Num trecho de PA, o termo do **meio** é a **média** dos vizinhos.

**Exemplo.** Um servidor economiza R$ 100 no 1º mês e aumenta R$ 50 por mês. No 12º mês: a₁₂ = 100 + 11 × 50 = **650**. Total em 12 meses: (100 + 650) × 12 / 2 = **4.500**.

#### Progressão geométrica (PG)

Cada termo é o anterior **vezes** uma razão **q**.

- **Termo geral:** aₙ = a₁ × qⁿ⁻¹.
- **Soma dos n primeiros:** Sₙ = a₁ × (qⁿ − 1) / (q − 1), com q ≠ 1.
- **Soma infinita** (|q| < 1): S = a₁ / (1 − q).
- **Juros compostos** são uma PG: um capital C a taxa i por período vira C × (1 + i)ⁿ.

```pergunta
?: Uma dívida dobra a cada ano. Se hoje é de R$ 1.000, qual será o valor daqui a 5 anos?
- R$ 10.000
+ R$ 32.000
- R$ 16.000
- R$ 6.000
!: PG de razão 2: 1.000 × 2⁵ = 32.000. (Daqui a 5 anos, são 5 multiplicações.)
```

#### Razão, proporção e divisão proporcional

- **Razão:** a/b. **Proporção:** igualdade de razões, a/b = c/d ⇒ **a × d = b × c**.
- **Divisão em partes diretamente proporcionais:** some os pesos e divida. R$ 9.000 entre três pessoas na proporção 2, 3 e 4: cada parte vale 9.000 / 9 = 1.000; recebem **2.000, 3.000 e 4.000**.
- **Inversamente proporcionais:** use os **inversos** dos números como pesos.

#### Regra de três

- **Simples direta:** as grandezas crescem juntas (mais horas, mais páginas). Multiplica em cruz.
- **Simples inversa:** uma cresce e a outra cai (mais servidores, menos dias). Inverta uma das razões antes de multiplicar.
- **Composta:** monte a tabela, compare cada grandeza com a da incógnita (direta ou inversa) e resolva como produto de razões.

**Exemplo inverso.** 6 auditores analisam um lote em 10 dias. Em quantos dias 4 auditores, no mesmo ritmo, analisam o mesmo lote? Menos auditores, mais dias: 6 × 10 = 4 × x ⇒ x = **15 dias**.

```pergunta
?: 5 servidores, trabalhando 6 horas por dia, analisam 300 processos em 8 dias. Quantos dias 10 servidores, trabalhando 8 horas por dia, levam para analisar 600 processos?
- 4
+ 6
- 8
- 12
!: Dias × servidores × horas é proporcional aos processos. 8 × 5 × 6 / 300 = x × 10 × 8 / 600 ⇒ 240/300 = 80x/600 ⇒ 0,8 = 0,1333x ⇒ x = 6.
```

#### Porcentagem

- **Aumento** de i%: multiplique por (1 + i). **Desconto** de i%: por (1 − i).
- **Aumentos sucessivos** se multiplicam, não se somam: +10% e depois +20% = 1,1 × 1,2 = 1,32, ou **+32%** (não 30%).
- **Aumento seguido de desconto igual** não volta ao valor inicial: +20% e −20% = 1,2 × 0,8 = 0,96, ou **−4%**.
- **Variação percentual** = (final − inicial) / inicial.

#### Questão comentada

*Questão no estilo FGV, escrita para estudo (não é de prova).*

A arrecadação de um tributo foi de R$ 200 milhões em um ano, aumentou 10% no ano seguinte e diminuiu 10% no terceiro ano. Em relação ao primeiro ano, a arrecadação do terceiro ano:

- (A) ficou igual.
- (B) caiu 1%.
- (C) caiu 2%.
- (D) subiu 1%.
- (E) caiu 10%.

**Gabarito: B.** 200 × 1,1 × 0,9 = 200 × 0,99 = 198 milhões: queda de 1%. (A) é o erro de somar +10% e −10%. As demais não correspondem ao fator 0,99.

#### Resumo

- Sequências: diferenças, razões, intercaladas, ciclos (resto da divisão).
- PA: aₙ = a₁ + (n − 1)r; Sₙ = (a₁ + aₙ)n/2. PG: aₙ = a₁qⁿ⁻¹; Sₙ = a₁(qⁿ − 1)/(q − 1); infinita a₁/(1 − q).
- Proporção: produto dos meios = produto dos extremos; divisão proporcional pelos pesos (inversa, pelos inversos).
- Regra de três: direta multiplica em cruz; inversa inverte antes; composta compara cada grandeza com a incógnita.
- Porcentagens sucessivas se multiplicam; +i% e −i% dão queda.

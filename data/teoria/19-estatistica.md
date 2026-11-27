# Estatística

## Estatística descritiva

### Medidas de posição e de dispersão
questoes: rfb-2022-auditor-p1#27, rfb-2022-analista-p1#32

#### Posição

- **Média:** soma ÷ quantidade.
- **Mediana:** valor central dos dados **ordenados** (com n ímpar, o termo (n + 1)/2; com n par, a média dos dois centrais).
- **Moda:** valor mais frequente.

#### Dispersão

- **Variância populacional:** σ² = Σ(xᵢ − μ)² / n. **Amostral:** s² = Σ(xᵢ − x̄)² / (n − 1).
- **Desvio padrão:** raiz da variância. **Coeficiente de variação:** DP ÷ média.

#### Propriedades que poupam conta

- Somar uma constante a todos os dados **não altera** variância nem desvio padrão.
- Multiplicar todos os dados por k multiplica o desvio padrão por |k| e a variância por k².
- Para n valores **igualmente espaçados** com passo h, o desvio padrão populacional é h·√((n² − 1)/12). Ex.: 4 valores consecutivos (passo 1) → √(15/12) ≈ 1,12.

#### Resumo

- Translação não muda a dispersão; escala muda.
- Mediana: ordene antes.

## Probabilidade

### Probabilidade, probabilidade condicional e probabilidade total
questoes: rfb-2022-auditor-p1#28, rfb-2022-auditor-p1#19, rfb-2022-auditor-p1#25, rfb-2022-analista-p1#26, rfb-2022-analista-p1#27, rfb-2022-analista-p1#29

- **Clássica:** P(A) = casos favoráveis ÷ casos possíveis.
- **Complementar:** P(não A) = 1 − P(A). Use para "pelo menos um".
- **União:** P(A ∪ B) = P(A) + P(B) − P(A ∩ B).
- **Independência:** P(A ∩ B) = P(A) · P(B).
- **Condicional:** P(A | B) = P(A ∩ B) / P(B).
- **Probabilidade total:** P(A) = Σ P(A | Bᵢ) · P(Bᵢ), somando os cenários ponderados pelo peso de cada um.
- **Hipergeométrica** (sem reposição): P = C(K, k) · C(N − K, n − k) / C(N, n).

#### Jogo justo

Um jogo é **honesto** quando a esperança de ganho de cada jogador é **zero**: p · (ganho) = (1 − p) · (perda).

#### Resumo

- "Pelo menos um" → complementar.
- Cenários com pesos → probabilidade total.

### Variáveis aleatórias e distribuições
questoes: rfb-2022-auditor-p1#29, rfb-2022-analista-p1#33

#### Discretas

- **Função de probabilidade:** p(x) ≥ 0 e Σ p(x) = 1. **Esperança:** E(X) = Σ x · p(x).
- **Binomial (n, p):** número de sucessos em n tentativas independentes. P(X = k) = C(n, k) pᵏ (1 − p)ⁿ⁻ᵏ; E(X) = np; Var(X) = np(1 − p).
- **Poisson (λ):** contagens em um intervalo; E(X) = Var(X) = λ.

#### Contínuas

- **Normal (μ, σ²):** simétrica; padronize com Z = (X − μ)/σ. P(−1,96 < Z < 1,96) = 0,95.
- **Qui-quadrado**, **t de Student** e **F**: usadas em inferência.

#### Resumo

- Binomial: "mais de um" = 1 − P(0) − P(1).
- Normal: padronize com Z.

## Inferência

### Distribuições amostrais, intervalos de confiança e testes
questoes: rfb-2022-auditor-p1#30, rfb-2022-auditor-p1#31, rfb-2022-analista-p1#34

#### Distribuições amostrais (população normal)

- **X̄ ~ Normal(μ, σ²/n).**
- (n − 1)S²/σ² = Q/σ² ~ **χ² com n − 1 graus de liberdade**.
- **X̄ e S² são independentes** (não correlacionados).
- Com σ desconhecido: (X̄ − μ)/(S/√n) ~ **t** com n − 1 graus de liberdade.

#### Intervalo de confiança

- Média com σ conhecido: **x̄ ± z · σ/√n** (95% → z = 1,96).
- Proporção: **p̂ ± z · √(p̂(1 − p̂)/n)**.

#### Teste de hipóteses

- H₀ (hipótese nula) × H₁. **Erro tipo I:** rejeitar H₀ verdadeira (probabilidade α). **Erro tipo II:** não rejeitar H₀ falsa (β). Poder = 1 − β.
- **Ligação com o intervalo:** num teste bilateral ao nível α, rejeita-se H₀: θ = θ₀ **exatamente quando θ₀ fica fora** do intervalo de confiança de (1 − α). Dentro → não rejeita. Não existe "inconclusivo".
- **p-valor:** menor α com o qual se rejeitaria H₀; rejeite se p-valor < α.

#### Resumo

- X̄ e S² independentes; Q/σ² é qui-quadrado com n − 1.
- θ₀ fora do IC → rejeita H₀.

### Correlação e regressão linear
questoes: rfb-2022-auditor-p1#32, rfb-2022-analista-p1#35

- **Correlação de Pearson (r):** entre −1 e 1; mede a força da relação **linear**.
- **Regressão linear simples:** ŷ = a + bx, por **mínimos quadrados**. b = Cov(x, y) / Var(x); a = ȳ − b·x̄.
- O **coeficiente angular** b indica o sentido da relação (b > 0: x maior → y maior). O **intercepto** a é o valor previsto quando x = 0 e nada diz sobre a relação.
- **Coeficiente de determinação:** R² = r² na regressão simples. É a fração da variação de y explicada pela regressão. Ex.: r = 0,9 → R² = 0,81 (81%); r = 0,756 → R² ≈ 0,57.

#### Resumo

- R² = r².
- Sentido da relação: inclinação, não intercepto.

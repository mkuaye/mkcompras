# Matemática Financeira

## Juros

### Juros simples
questoes: bb-2023-escriturario#28

#### Fórmulas

- **Juros:** *J* = *C* · *i* · *t*
- **Montante:** *M* = *C* + *J* = *C* (1 + *i* · *t*)

*C* = capital; *i* = taxa (na forma decimal); *t* = tempo. **Taxa e tempo precisam estar na mesma unidade.**

#### Características

- Os juros incidem **sempre sobre o capital inicial**: crescem em **progressão aritmética** (o gráfico do montante é uma **reta**).
- Taxas **proporcionais** são equivalentes no regime simples: 2% ao mês = 24% ao ano = 6% ao trimestre.

#### Exemplo

R$ 5.000,00 a 1,5% ao mês por 8 meses: *J* = 5.000 × 0,015 × 8 = **R$ 600,00**; *M* = **R$ 5.600,00**.

Em quanto tempo um capital **dobra** a 4% ao mês simples? *M* = 2*C* → 1 + 0,04*t* = 2 → *t* = **25 meses**.

#### Juro exato × comercial

- **Comercial:** ano de 360 dias, mês de 30 dias (padrão em provas, salvo aviso).
- **Exato:** ano civil de 365 (ou 366) dias.

#### Resumo

- *J* = *Cit*; montante cresce em reta.
- Taxas proporcionais = equivalentes (só no simples).
- Ajuste taxa e tempo à mesma unidade.

### Juros compostos
questoes: bb-2023-escriturario#26, bb-2023-escriturario#29, bb-2023-escriturario#30

#### Fórmulas

- **Montante:** *M* = *C* (1 + *i*)ᵗ
- **Juros:** *J* = *M* − *C*

#### Características

- Os juros de cada período são **incorporados ao capital** ("juros sobre juros"): o montante cresce em **progressão geométrica** (curva exponencial).
- Para *t* = 1, juros simples e compostos dão o **mesmo** montante. Para *t* > 1, o composto rende mais; para 0 < *t* < 1, o simples rende mais.

#### Exemplo

R$ 10.000,00 a 10% ao ano por 3 anos: *M* = 10.000 × 1,1³ = 10.000 × 1,331 = **R$ 13.310,00**; *J* = **R$ 3.310,00** (no simples seriam R$ 3.000,00).

#### Tempo com logaritmos

*t* = log(*M*/*C*) / log(1 + *i*). Provas costumam dar valores como log 2 ≈ 0,301 e log 1,1 ≈ 0,041. Dobrar o capital a 10% ao período: *t* = 0,301 / 0,041 ≈ **7,3 períodos**.

**Regra prática (dos 70 ou 72):** o tempo para dobrar é aproximadamente 70 / (taxa em %).

#### Resumo

- *M* = *C*(1 + *i*)ᵗ; juros sobre juros.
- Em um período, simples = composto.
- Tempo para dobrar ≈ 70 / taxa.

### Taxas: proporcionais, equivalentes, nominais, efetivas e reais
questoes: bb-2023-escriturario#27

#### Proporcionais × equivalentes

- **Proporcionais:** razão direta com o tempo (12% ao ano ↔ 1% ao mês). Valem no regime **simples**.
- **Equivalentes:** produzem o mesmo montante no regime **composto**: (1 + *i*ₐ) = (1 + *i*ₘ)¹². 1% ao mês composto equivale a 1,01¹² − 1 ≈ **12,68% ao ano**.

#### Nominal × efetiva

- **Taxa nominal:** o período da taxa difere do período de capitalização (24% ao ano **capitalizados mensalmente**).
- Para achar a **efetiva**: divida proporcionalmente (24% / 12 = 2% ao mês efetivos) e depois capitalize (1,02¹² − 1 ≈ **26,82% ao ano**).
- A taxa efetiva anual é sempre **maior** que a nominal quando a capitalização é mais frequente.

#### Taxa real (inflação)

Fórmula de Fisher: (1 + taxa aparente) = (1 + taxa real) × (1 + inflação).

Rendimento de 10% com inflação de 4%: 1,10 / 1,04 = 1,0577 → taxa real ≈ **5,77%** (não 6%).

#### Resumo

- Simples: proporcionais; composto: equivalentes.
- Nominal → divida → capitalize.
- Real: divida os fatores, não subtraia as taxas.

## Descontos e amortização

### Descontos

#### Conceitos

- **Valor nominal (*N*):** valor do título no vencimento.
- **Valor atual (*A*):** valor pago antes do vencimento.
- **Desconto (*D*)** = *N* − *A*.

#### Desconto simples

| Tipo | Base | Fórmulas |
|---|---|---|
| **Comercial (por fora, bancário)** | valor **nominal** | *Dc* = *N* · *i* · *t*; *A* = *N* (1 − *i* · *t*) |
| **Racional (por dentro)** | valor **atual** | *Dr* = *A* · *i* · *t*; *A* = *N* / (1 + *i* · *t*) |

- O **desconto comercial é maior** que o racional, para a mesma taxa e prazo. Relação: *Dc* = *Dr* (1 + *i* · *t*).
- No desconto comercial, a **taxa efetiva** cobrada é maior que a taxa de desconto: no prazo todo, ela vale *i* · *t* / (1 − *i* · *t*).

#### Exemplo

Título de R$ 2.000,00, descontado 3 meses antes, a 2% ao mês, desconto comercial simples: *D* = 2.000 × 0,02 × 3 = **R$ 120,00**; *A* = **R$ 1.880,00**. Racional: *A* = 2.000 / 1,06 ≈ R$ 1.886,79; *D* ≈ R$ 113,21.

#### Desconto composto

- **Racional composto:** *A* = *N* / (1 + *i*)ᵗ (o mais usado; é o "valor presente").
- **Comercial composto:** *A* = *N* (1 − *i*)ᵗ.

#### Resumo

- Comercial = por fora, sobre o nominal (maior).
- Racional = por dentro, sobre o atual.
- Valor presente: *N* / (1 + *i*)ᵗ.

### Sistemas de amortização

#### Conceitos

Cada prestação = **amortização** (devolução do principal) + **juros** (sobre o saldo devedor do período anterior).

#### SAC (Sistema de Amortização Constante)

- **Amortização constante** = dívida / número de prestações.
- Juros **decrescentes** (o saldo cai) → **prestações decrescentes**, em progressão aritmética.
- Exemplo: R$ 12.000,00 em 4 parcelas a 10% ao período. Amortização = 3.000. 1ª prestação = 3.000 + 1.200 = 4.200; 2ª = 3.000 + 900 = 3.900; 3ª = 3.600; 4ª = 3.300.

#### Sistema Francês (Tabela Price)

- **Prestações constantes**: *P* = *PV* · *i* / [1 − (1 + *i*)⁻ⁿ].
- Juros decrescentes e **amortizações crescentes** (em progressão geométrica de razão 1 + *i*).
- No início, a maior parte da prestação é juros.

#### Comparação

| | SAC | Price |
|---|---|---|
| Prestação | decrescente | constante |
| Amortização | constante | crescente |
| Primeira prestação | **maior** | menor |
| Total de juros pagos | **menor** | maior |

#### Rendas (séries uniformes)

Valor presente de *n* pagamentos iguais *P*, postecipados: *PV* = *P* · [1 − (1 + *i*)⁻ⁿ] / *i*. Antecipados (1ª parcela no ato): multiplique por (1 + *i*).

#### Resumo

- SAC: amortização constante, prestação cai, juros totais menores.
- Price: prestação constante, amortização cresce.
- Juros sempre sobre o saldo devedor anterior.

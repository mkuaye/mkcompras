# Informática

## Internet e navegação

### Internet, intranet e buscadores
questoes: pf-2021-agente#61, prf-2021-policial#35, prf-2019-policial#30

#### Internet, intranet e extranet

| | O que é | Acesso |
|---|---|---|
| **Internet** | Rede mundial de redes, baseada na pilha **TCP/IP** | Público |
| **Intranet** | Rede **privada** de uma organização que usa as **mesmas tecnologias** da Internet (TCP/IP, HTTP, navegador) | Restrito aos membros; pode ser acessada de fora via VPN |
| **Extranet** | Parte da intranet aberta a **parceiros externos** autorizados (fornecedores, clientes) | Restrito a convidados |

> Intranet **não** precisa estar desconectada da Internet. O que a define é o acesso restrito, e não a tecnologia, que é a mesma.

#### URL

Em `https://www.gov.br/pf/pt-br`:
- `https` é o **protocolo**;
- `www.gov.br` é o **nome do host** (domínio);
- `/pf/pt-br` é o **caminho** do recurso.

#### Operadores de busca do Google

| Operador | Função | Exemplo |
|---|---|---|
| `"frase"` | Busca a frase **exata** | `"crime organizado"` |
| `site:` | Restringe a um site ou domínio | `site:pf.gov.br` |
| `-` | Exclui um termo | `jaguar -carro` |
| `filetype:` | Tipo de arquivo | `edital filetype:pdf` |
| `OR` | Um termo ou outro | `PF OR PRF` |
| `*` | Curinga | `"lei * de licitações"` |
| `intitle:` | Termo no título da página | `intitle:concurso` |

> **PF 2021:** a busca correta da frase exata só no site da PF é `"crime organizado" site:pf.gov.br`. O operador `in` **não existe**.

#### Resumo

- Intranet: rede privada com tecnologia da Internet.
- Aspas = frase exata; `site:` = restringe ao domínio; `-` = exclui; `filetype:` = tipo de arquivo.

### Navegadores e navegação segura
questoes: pf-2021-agente#62, pf-2021-agente#63, prf-2021-policial#33, inss-2022-tecnico#41, inss-2022-tecnico#42, prf-2019-policial#29, bb-2023-escriturario#55

#### Recursos comuns dos navegadores

- **Navegação anônima/privativa** (Chrome: Ctrl+Shift+N; Firefox e Edge: Ctrl+Shift+P): não grava histórico, cookies nem dados de formulário **no computador** depois de fechada a janela. **Não** esconde a navegação do provedor, do empregador nem dos sites visitados.
- **Histórico**: lista de páginas visitadas. **Cache**: cópias locais de partes das páginas, para carregar mais rápido.
- **Cookies**: pequenos arquivos gravados pelos sites para lembrar preferências e sessões.
- **Gerenciador de senhas** e **verificação de senhas**: o Chrome avisa se uma senha salva aparece em **vazamentos de dados** conhecidos.
- **Extensões (plug-ins)**: acrescentam funções, como bloqueadores de anúncios.

#### HTTPS e o cadeado

O **cadeado** ao lado da URL indica que a conexão usa **HTTPS** (HTTP sobre TLS), ou seja, é **criptografada** e o site apresentou um **certificado digital** válido.

- O cadeado **não** garante que o site é confiável: sites de phishing também podem ter certificado.
- O cadeado **não** indica intranet. Na PF 2021, o item que dizia isso estava errado.

#### Atalhos que mais caem (Chrome)

| Atalho | Função |
|---|---|
| Ctrl+T | Nova guia |
| Ctrl+Shift+T | Reabrir a última guia fechada |
| Ctrl+Shift+N | Janela anônima |
| Ctrl+H | Histórico |
| Ctrl+J | Downloads |
| Ctrl+D | Adicionar aos favoritos |
| F5 | Atualizar |

#### Resumo

- Anônima: não guarda dados localmente, mas não esconde do provedor.
- Cadeado: conexão HTTPS criptografada, com certificado; não é sinal de intranet nem de site honesto.

### Correio eletrônico
questoes: bb-2023-escriturario#43, bb-2023-escriturario#51

#### Protocolos

| Protocolo | Função | Porta padrão |
|---|---|---|
| **SMTP** | **Envio** de mensagens (do cliente ao servidor e entre servidores) | 25 (587 com autenticação) |
| **POP3** | **Recebimento**: baixa as mensagens para o dispositivo, em regra removendo-as do servidor | 110 (995 com SSL) |
| **IMAP** | **Recebimento** mantendo as mensagens **no servidor**, sincronizadas entre vários dispositivos | 143 (993 com SSL) |

> O SMTP serve só para e-mail. Formulários de sites trafegam por **HTTP/HTTPS** (item 68 da PF 2021).

#### Campos da mensagem

- **Para**: destinatários principais.
- **Cc** (cópia): os demais veem esses destinatários.
- **Cco** (cópia oculta): os demais **não** veem quem está em Cco.
- **Responder a todos**: inclui remetente e destinatários do Para e do Cc (não os do Cco). **Encaminhar** mantém os anexos; responder, em regra, não.

#### Resumo

- SMTP envia; POP3 baixa; IMAP mantém no servidor e sincroniza.
- Cco esconde os destinatários.

## Redes de computadores

### Redes: conceitos, tipos e equipamentos
questoes: pf-2021-agente#79, pf-2021-agente#82, prf-2019-policial#31

#### Tipos de rede por abrangência

| Sigla | Abrangência | Exemplo |
|---|---|---|
| **PAN** | Pessoal, poucos metros | Fone Bluetooth |
| **LAN** | Local: casa, escritório, prédio | Rede da delegacia |
| **MAN** | Metropolitana: cidade | Rede que liga órgãos de um município |
| **WAN** | Longa distância: países e continentes | A própria Internet |

> A LAN **não** fornece, por si só, acesso à Internet: isso depende de um provedor e de equipamentos de borda (item 82 da PF 2021).

#### Equipamentos

| Equipamento | Camada OSI | Função |
|---|---|---|
| **Hub** | 1 (física) | Repete o sinal para **todas** as portas |
| **Switch** | 2 (enlace) | Encaminha o quadro só para a porta de destino, pelo **endereço MAC** |
| **Roteador** | **3 (rede)** | Interliga redes diferentes e escolhe rotas pelo **endereço IP** |
| **Access point** | 2 | Ponto de acesso sem fio (Wi-Fi) |
| **Modem** | 1 | Modula e demodula o sinal (ex.: linha telefônica ou cabo) |

#### Endereços

- **IP**: identifica o dispositivo na rede. **IPv4** tem **32 bits** (ex.: 192.168.0.1); **IPv6**, **128 bits**, em hexadecimal.
- **MAC**: endereço físico da placa de rede, com 48 bits.
- **DHCP**: atribui IP automaticamente aos dispositivos.
- **DNS**: traduz nomes de domínio (www.gov.br) em endereços IP.

#### Topologias

**Estrela** (todos ligados a um ponto central, a mais comum em LANs), **barramento** (cabo único compartilhado), **anel** e **malha** (vários caminhos redundantes).

#### Resumo

- LAN (local) < MAN (cidade) < WAN (longa distância).
- Hub (camada 1), switch (camada 2, MAC), roteador (camada 3, IP).
- DNS traduz nomes; DHCP distribui IPs.

### Modelos OSI e TCP/IP
questoes: pf-2021-agente#66, pf-2021-agente#67, pf-2021-agente#80, pf-2021-agente#81

#### Modelo OSI (7 camadas, da 7 para a 1)

| Nº | Camada | Função | Exemplos | Unidade |
|---|---|---|---|---|
| 7 | **Aplicação** | Serviços ao usuário | HTTP, HTTPS, SMTP, FTP, DNS | Dados |
| 6 | **Apresentação** | Formato, criptografia, compressão | TLS (em parte), JPEG | Dados |
| 5 | **Sessão** | Estabelece e controla sessões | — | Dados |
| 4 | **Transporte** | Comunicação fim a fim, controle de fluxo | **TCP, UDP** | **Segmento** |
| 3 | **Rede** | Endereçamento lógico e roteamento | **IP**, ICMP | **Pacote** |
| 2 | **Enlace** | Comunicação no mesmo meio, endereço MAC | Ethernet, Wi-Fi | **Quadro** |
| 1 | **Física** | Transmissão dos bits pelo meio | Cabos, sinais | **Bit** |

Mnemônico de baixo para cima: **F**ísica, **E**nlace, **R**ede, **T**ransporte, **S**essão, **A**presentação, **A**plicação.

> Os bits são agrupados em **quadros** na camada de **enlace**, e não na de transporte (item 81 da PF 2021).

#### TCP/IP

O modelo TCP/IP original tem 4 camadas (aplicação, transporte, internet e acesso à rede). Muitos livros usam o **modelo híbrido de 5 camadas**: **física, enlace, rede, transporte e aplicação**, todas também presentes no OSI. O TCP/IP **não tem** as camadas de sessão e apresentação: as funções delas ficam na aplicação.

#### TCP × UDP

| | TCP | UDP |
|---|---|---|
| Conexão | **Orientado à conexão** (handshake em 3 vias) | Sem conexão |
| Confiabilidade | Garante entrega, ordem e retransmissão | Não garante |
| Velocidade | Mais lento | Mais rápido |
| Usos | Web, e-mail, transferência de arquivos | Streaming, VoIP, jogos, DNS |

O **IP** define o **formato dos pacotes** (datagramas) e o endereçamento que roteadores e hospedeiros usam (item 66 da PF 2021).

#### Portas que mais caem

HTTP **80**, HTTPS **443**, FTP **20/21**, SSH **22**, Telnet **23**, SMTP **25**, DNS **53**, POP3 **110**, IMAP **143**.

#### Resumo

- OSI: 7 camadas; TCP/IP híbrido: 5 (sem sessão e apresentação).
- Transporte: TCP (confiável) e UDP (rápido); rede: IP; enlace: quadros.

## Segurança da informação

### Princípios e ameaças (malware)
questoes: pf-2021-agente#70, prf-2021-policial#37, inss-2022-tecnico#44, prf-2019-policial#32, prf-2019-policial#33, bb-2023-escriturario#46

#### Princípios: **CIDA**

- **C**onfidencialidade: só pessoas autorizadas acessam.
- **I**ntegridade: a informação não é alterada indevidamente.
- **D**isponibilidade: a informação está acessível quando necessário.
- **A**utenticidade: garante a identidade de quem enviou ou criou.
- Também se cobra o **não repúdio** (irretratabilidade): o autor não pode negar a autoria.

#### Principais malwares

| Malware | Característica |
|---|---|
| **Vírus** | Insere cópias de si em arquivos e programas; precisa ser **executado** para agir |
| **Worm** | Propaga-se **sozinho** pela rede, explorando vulnerabilidades, sem precisar de hospedeiro |
| **Cavalo de troia (trojan)** | Parece um programa útil, mas executa funções maliciosas escondidas |
| **Ransomware** | **Criptografa os dados** e exige **resgate** para liberá-los |
| **Spyware** | Espiona e envia informações do usuário; o **keylogger** captura o que é digitado e o **screenlogger**, a tela |
| **Backdoor** | Abre uma "porta dos fundos" para o invasor **voltar** ao sistema |
| **Rootkit** | Esconde a presença do invasor e de outros malwares |
| **Bot/botnet** | Computador controlado remotamente (zumbi); a rede de bots é usada em DDoS e spam |
| **Adware** | Exibe propaganda indesejada |

> **PF 2021:** dados criptografados com exigência de resgate é **ransomware**, e não backdoor.

#### Golpes e ataques

- **Phishing**: mensagem falsa que imita instituições para roubar dados.
- **Pharming**: corrompe o DNS para levar o usuário a um site falso, mesmo digitando o endereço certo.
- **Engenharia social**: explora a confiança e a ingenuidade das pessoas.
- **DoS/DDoS**: sobrecarrega um serviço para torná-lo indisponível (ataca a **disponibilidade**).

#### Resumo

- CIDA: confidencialidade, integridade, disponibilidade e autenticidade (e não repúdio).
- Worm se propaga sozinho; vírus precisa de hospedeiro e execução.
- Ransomware sequestra dados; backdoor permite o retorno do invasor.

### Ferramentas de proteção e backup
questoes: pf-2021-agente#69, prf-2021-policial#39, inss-2022-tecnico#45, bb-2023-escriturario#44, bb-2023-escriturario#52

#### Ferramentas

| Ferramenta | Função | Não faz |
|---|---|---|
| **Antivírus/antimalware** | Detecta, bloqueia e **remove** malware de arquivos | — |
| **Firewall** | **Filtra o tráfego** de rede segundo regras, bloqueando acessos não autorizados | Não remove vírus de arquivos |
| **IDS** (sistema de detecção de intrusão) | **Monitora** a rede ou o host e **alerta** sobre atividades suspeitas | Não limpa arquivos; não bloqueia por si só |
| **IPS** (sistema de prevenção de intrusão) | Detecta e **bloqueia** ataques em tempo real | — |
| **VPN** | Cria um túnel **criptografado** por uma rede pública | — |

> **PF 2021:** para limpar arquivos com trojan na máquina, usa-se o **antivírus**, e não o IDS.

#### Criptografia

- **Simétrica**: a **mesma chave** cifra e decifra. É rápida, mas exige compartilhar a chave com segurança.
- **Assimétrica** (chave pública e chave privada):
  - **Confidencialidade**: cifra-se com a chave **pública do destinatário**, e só ele decifra com a própria chave privada.
  - **Assinatura digital**: o remetente assina com a **sua chave privada**, e qualquer um confere com a chave pública dele. Garante **autenticidade, integridade e não repúdio**, mas **não** confidencialidade.
- **Certificado digital**: documento eletrônico, emitido por uma autoridade certificadora, que vincula a chave pública a uma pessoa ou site.

#### Backup

| Tipo | Copia | Marca o arquivo como copiado? |
|---|---|---|
| **Completo (normal)** | Todos os arquivos selecionados | Sim |
| **Incremental** | O que mudou desde o **último backup de qualquer tipo** | Sim |
| **Diferencial** | O que mudou desde o **último backup completo** | Não |

Na restauração: completo + **todos** os incrementais, ou completo + **o último** diferencial.

#### Resumo

- Antivírus limpa; firewall filtra tráfego; IDS detecta e alerta; IPS bloqueia.
- Assinatura digital: chave privada do remetente; sem confidencialidade.
- Incremental: desde o último backup; diferencial: desde o último completo.

### Computação em nuvem
questoes: pf-2021-agente#71, pf-2021-agente#72, prf-2021-policial#38, prf-2019-policial#34, bb-2023-escriturario#42, bb-2023-escriturario#50

Computação em nuvem é o fornecimento de recursos de TI (servidores, armazenamento, plataformas e programas) **pela Internet, sob demanda**, com pagamento pelo uso.

#### Características essenciais (NIST)

- **Autoatendimento sob demanda**.
- **Amplo acesso pela rede**.
- **Agrupamento de recursos** (multilocação).
- **Elasticidade rápida**: recursos aumentam ou diminuem conforme a necessidade. Por isso, na PF 2021, era **errado** dizer que a nuvem é inflexível no provisionamento.
- **Serviço medido**: paga-se pelo que se usa.

#### Modelos de serviço

| Modelo | O provedor entrega | O cliente gerencia | Exemplos |
|---|---|---|---|
| **IaaS** (infraestrutura) | Servidores virtuais, rede e armazenamento: os **componentes básicos** | Sistema operacional, aplicações e dados; é o modelo de **maior controle e flexibilidade** | AWS EC2, Azure VMs |
| **PaaS** (plataforma) | Ambiente pronto para **desenvolver e implantar** aplicações | Aplicações e dados | Google App Engine, Heroku |
| **SaaS** (software) | Aplicação **pronta** para usar pelo navegador | Só o uso e os dados | Gmail, Microsoft 365, Google Drive |

> **PF 2021:** quem contém os componentes básicos e dá o maior controle é a **IaaS**, e não a PaaS.

#### Modelos de implantação

- **Pública**: compartilhada, oferecida a qualquer cliente.
- **Privada**: exclusiva de uma organização.
- **Comunitária**: compartilhada por organizações com interesses comuns.
- **Híbrida**: combina duas ou mais das anteriores.

#### Resumo

- Elasticidade é característica essencial da nuvem.
- IaaS (infraestrutura, maior controle), PaaS (plataforma de desenvolvimento), SaaS (software pronto).

## Sistemas e aplicativos

### Sistemas operacionais: Windows e Linux
questoes: pf-2021-agente#64, prf-2021-policial#34, bb-2023-escriturario#47

#### Comandos Linux que mais caem

| Comando | Função |
|---|---|
| `pwd` | Mostra o **diretório atual** (print working directory) |
| `ls` | Lista arquivos (`ls -l` detalhado; `ls -a` inclui ocultos) |
| `cd` | Muda de diretório |
| `mkdir` / `rmdir` | Cria / remove diretório vazio |
| `cp` / `mv` / `rm` | Copia / move ou renomeia / remove |
| `cat` | Mostra o conteúdo de arquivo |
| `chmod` | Altera **permissões** |
| `chown` | Altera o **dono** |
| `passwd` | **Troca de senha** |
| `sudo` / `su` | Executa como superusuário / troca de usuário |
| `ps` / `kill` | Lista / encerra processos |
| `grep` | Procura texto em arquivos |

> **PF 2021:** `pwd` não troca senha. Quem troca é o `passwd`: qualquer usuário altera a própria senha, e só o **root** altera a de outros.

#### Permissões no Linux

São três grupos (**dono, grupo e outros**), cada um com **r** (leitura = 4), **w** (escrita = 2) e **x** (execução = 1). Em `chmod 754 arquivo`: dono 7 (rwx), grupo 5 (r-x) e outros 4 (r--).

#### Windows: atalhos clássicos

| Atalho | Função |
|---|---|
| Win+E | Explorador de Arquivos |
| Win+D | Mostrar a área de trabalho |
| Win+L | Bloquear |
| Win+V | Histórico da área de transferência |
| Ctrl+Shift+Esc | Gerenciador de Tarefas |
| Alt+Tab | Alternar janelas |
| Shift+Delete | Excluir **sem** passar pela Lixeira |
| F2 | Renomear |

#### Resumo

- `pwd` mostra o diretório; `passwd` troca a senha; `chmod`, permissões; `chown`, dono.
- Permissões: r = 4, w = 2, x = 1, para dono, grupo e outros.

### Planilhas: Excel e Calc
questoes: pf-2021-agente#65, inss-2022-tecnico#43, bb-2023-escriturario#41

#### Referências

- **Relativa** (A1): ajusta-se ao copiar a fórmula.
- **Absoluta** ($A$1): não muda.
- **Mista** ($A1 ou A$1): trava só a coluna ou só a linha.

> Exemplo: `=$A1+B$1` copiada de C1 para D2 vira `=$A2+C$1`.

#### Funções mais cobradas

| Função | Uso |
|---|---|
| `SOMA`, `MÉDIA`, `MÁXIMO`, `MÍNIMO` | Básicas; MÉDIA ignora células vazias e com texto |
| `CONT.NÚM` / `CONT.VALORES` / `CONTAR.VAZIO` | Conta números / células não vazias / vazias |
| `SE(teste; se_verdadeiro; se_falso)` | Condição |
| `SOMASE` / `CONT.SE` | Soma ou conta com um critério |
| `PROCV(valor; tabela; coluna; FALSO)` | Busca na primeira coluna e retorna outra coluna da mesma linha |
| `CONCATENAR` ou `&` | Une textos |

#### Erros comuns

`#DIV/0!` (divisão por zero), `#NOME?` (função escrita errado), `#REF!` (referência inválida), `#VALOR!` (tipo de dado errado), `#N/D` (valor não encontrado, comum no PROCV).

#### Preenchimento Relâmpago (Flash Fill)

Na guia **Dados** (atalho **Ctrl+E**), o Excel reconhece um **padrão** a partir de um exemplo digitado e preenche o resto da coluna. Ex.: digitar "Acre - AC" ao lado de "Acre" e "AC" e acionar o recurso preenche "Alagoas - AL" e as demais linhas. Foi o tema do item 65 da PF 2021.

#### Resumo

- $ trava linha e/ou coluna ao copiar.
- PROCV busca na primeira coluna; SE testa condições; SOMASE e CONT.SE usam critério.
- Preenchimento Relâmpago: guia Dados, Ctrl+E.

## Dados e programação

### Banco de dados e SQL
questoes: pf-2021-agente#89, pf-2021-agente#90, pf-2021-agente#91, pf-2021-agente#93, pf-2021-agente#94, pf-2021-agente#95

#### Conceitos do modelo relacional

| Termo | Significado |
|---|---|
| **Tabela (relação)** | Conjunto de dados organizados em linhas e colunas |
| **Atributo (campo)** | **Coluna** da tabela |
| **Tupla (registro)** | **Linha** da tabela |
| **Chave primária** | Identifica cada linha de forma única; não admite nulo nem repetição |
| **Chave estrangeira** | Coluna que referencia a chave primária de outra tabela (integridade referencial) |
| **Superchave** | Qualquer conjunto de atributos que identifica unicamente uma tupla |
| **Chave candidata** | Superchave mínima |

> Número de atributos (colunas) não tem relação com o de registros (linhas), item 89 da PF 2021. "Hiperchave" não é conceito do modelo relacional (item 93).

#### Modelo entidade-relacionamento (ER)

- **Entidade**: objeto do mundo real, concreto ou abstrato (pessoa, inquérito).
- **Atributo**: característica da entidade.
- **Relacionamento**: associação entre entidades, com cardinalidade 1:1, 1:N ou N:N.

#### Propriedades ACID das transações

**A**tomicidade (tudo ou nada), **C**onsistência, **I**solamento e **D**urabilidade. A atomicidade se refere à **transação**: ou ela é executada por inteiro, ou não é executada. O item 92 da PF 2021 foi anulado porque o definia como "dados indivisíveis".

#### Subconjuntos do SQL

| Sigla | Função | Comandos |
|---|---|---|
| **DDL** (definição) | Estrutura | CREATE, ALTER, DROP, TRUNCATE |
| **DML** (manipulação) | Dados | INSERT, UPDATE, DELETE (SELECT às vezes é chamado de **DQL**) |
| **DCL** (controle) | Permissões | GRANT, REVOKE |
| **DTL/TCL** (transação) | Transações | BEGIN, COMMIT, ROLLBACK, SAVEPOINT |

#### Dados estruturados × não estruturados

- **Estruturados**: formato rígido, cabem em tabelas relacionais (cadastros).
- **Semiestruturados**: têm marcações, mas são flexíveis (JSON, XML).
- **Não estruturados**: sem formato predefinido (textos livres, imagens, vídeos).

#### Resumo

- Atributo = coluna; tupla = linha; chave primária identifica a linha.
- ACID: atomicidade é da transação (tudo ou nada).
- DDL (estrutura), DML (dados), DCL (permissões), DTL (transações).

### Ciência de dados: dados, informação, big data e mineração
questoes: pf-2021-agente#77, pf-2021-agente#78, pf-2021-agente#86, pf-2021-agente#87, pf-2021-agente#88, prf-2021-policial#36, bb-2023-escriturario#49, bb-2023-escriturario#53

#### Pirâmide do conhecimento

1. **Dado**: registro bruto, sem contexto. "1.789".
2. **Informação**: dado organizado e com significado. "1.789 traficantes presos no período".
3. **Conhecimento**: informação interpretada com experiência, que permite entender. "A maioria dos presos é jovem."
4. **Inteligência** (ou sabedoria): uso do conhecimento para decidir e agir. "Vamos priorizar ações de prevenção com jovens."

> Na PF 2021, o número sozinho era **dado**, e o gráfico era **informação**, não inteligência.

#### Big data: os "Vs"

**Volume**, **Velocidade**, **Variedade** (inclusive dados não estruturados), **Veracidade** e **Valor**. Big data **não** se limita a grande volume nem a tabelas relacionais (item 88).

#### Mineração de dados e aprendizado de máquina

- **Aprendizado supervisionado**: aprende com exemplos rotulados. Tarefas: **classificação** (categoria, ex.: fraude ou não) e **regressão** (valor numérico).
- **Aprendizado não supervisionado**: dados sem rótulo. Tarefas: **agrupamento (clustering)**, que forma grupos de objetos **semelhantes entre si** e diferentes dos outros grupos (item 86), e **regras de associação** ("quem compra A também compra B").
- **Entropia**: mede a **incerteza** ou impureza de um conjunto de dados; é usada em árvores de decisão. Não confundir com o nível de confiança de um intervalo (item 87).
- Processo **KDD**: seleção, pré-processamento, transformação, mineração e interpretação.

#### Resumo

- Dado (bruto) → informação (contexto) → conhecimento (interpretação) → inteligência (decisão).
- Big data: volume, velocidade, variedade, veracidade e valor.
- Clustering é não supervisionado; classificação é supervisionada.

### Noções de programação: Python e R
questoes: pf-2021-agente#84, pf-2021-agente#85

#### Python: valores verdadeiros e falsos

Em Python, qualquer valor pode ser testado com `bool()`:

| Falso (`False`) | Verdadeiro (`True`) |
|---|---|
| `0`, `0.0` | Qualquer número diferente de zero (inclusive negativos: `bool(-3)` é `True`) |
| `""` (string vazia) | Qualquer string **não vazia**, até `"False"` e `"0"` |
| `[]`, `{}`, `()`, `None` | Listas, dicionários e tuplas com itens |

Outros pontos:
- `True` vale 1 e `False` vale 0 em contas: `"ab" * True` resulta em `"ab"`.
- `and` e `or` fazem avaliação de curto-circuito.
- `print(True)` exibe **True**, o valor booleano, e não a string `"True"`. Essa diferença derrubou o item 84 da PF 2021 (a banca considerou errado dizer que o resultado era `"True"`, entre aspas).

#### R: escopo léxico

No R, uma função **enxerga as variáveis do ambiente onde foi definida**, e não de onde foi chamada.

```r
z <- 10
f <- function(x) {
  g <- function(y) y + z   # g foi definida dentro de f
  z <- 4                   # este é o z que g enxerga
  x + g(x)
}
f(4)  # 4 + (4 + 4) = 12
```

O resultado é o número 12 (impresso como `[1] 12`), e não o texto `"12"` (item 85 da PF 2021).

#### Estruturas comuns

- **Python**: listas `[1, 2, 3]` (índice começa em 0), dicionários `{"chave": valor}`, `for item in lista:`, `if/elif/else`, indentação define os blocos.
- **R**: vetores `c(1, 2, 3)` (índice começa em **1**), atribuição com `<-`, data frames para tabelas.

#### Resumo

- Python: zero, vazio e None são falsos; strings não vazias são verdadeiras.
- R: escopo léxico (vale o ambiente da definição); índices começam em 1.
- Valor (True, 12) é diferente de texto ("True", "12").

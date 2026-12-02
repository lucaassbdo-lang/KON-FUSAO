# Kon//Fusão · Rodada 4 · Zine Shinobi

O zine usa tinta quente, papel creme, carimbo e ouro. Os recortes usam CSS e SVG próprios. A ficha conserva o retrato, o pergaminho e as nove abas. O guia do mestre mostra componentes e exemplos da ordem de ataque.

## Arena e posição do mapa

Medições em pixels CSS no cenário Treino na Ponte. A altura da área útil exclui a faixa da iniciativa e as ferramentas do mapa.

| Resolução | Início da área da arena | Área útil do mapa | Barra de ações do mestre |
|---|---:|---:|---:|
| 390×844 | 80 | 471 (55,8%) | y=675 |
| 768×1024 | 70 | 691 (67,4%) | y=825 |
| 1440×900 | 60 | 600 (66,7%) | y=725 |

O cenário verifica os IDs da ordem calculada, a posição do ativo, a marca de caído com 0% de vida, a centralização por teclado, a rotação de itens e a ausência de animação com Modo calmo ou movimento reduzido. A tira usa o mesmo estado salvo da luta e filtra combatentes ocultos na visão de jogador. O teste de regressão preserva o envio de d20 em três toques.

## Contraste e desempenho

| Par | Contraste WCAG |
|---|---:|
| Papel #fff0d4 em tinta #151114 | 16,63:1 |
| Papel #fff0d4 em carimbo #a71e35 | 6,48:1 |
| Ouro #ffda75 em tinta #151114 | 13,85:1 |
| Texto secundário #d2bdba em painel #231a1c | 9,49:1 |

O index.html cresceu de 669.726 B para 684.136 B (+2,2%). A rodada não acrescentou imagens pesadas nem dependências de runtime. No Chromium a 390 px, com redução sintética de CPU de 4×, a amostra final da troca de turno registrou p95 de 49,9 ms em 27 quadros. A fila limita o cálculo de diferenças aos primeiros oito retratos. Os recortes mais caros ficaram fora das listas extensas de atributos, jutsus e perks. Essa amostra representa o navegador de teste, sem medição em celular de gama baixa físico.

## Simplificações e pendências

- A barra lê a ordem do motor. A reordenação opcional pelo mestre ficou fora para preservar as regras de iniciativa.
- A tira usa um único indicador de condição com contador e descrição acessível. Os efeitos flutuantes mantêm os números do motor e usam contorno tipográfico, com os selos mais elaborados reservados ao turno ativo.
- O tema foi aplicado às telas principais. Mesa Livre e Palco conservam o acabamento anterior e os controles próprios. A verificação de contraste cobre os pares centrais do zine.
- As provas de desempenho, movimento reduzido e área do teclado foram produzidas em Chromium. O teste em aparelho físico permanece pendente.

---

# Kon//Fusão · Rodada 3

## Auditoria e proporções

A referência é o ZIP anexado com a pasta `KON-FUSAO-main/`. A auditoria carregou o mesmo personagem de treino nas duas versões e registrou menu, fichas, abas e demais telas em 390×844, 768×1024 e 1440×900. O original calculava alguns atributos de outra forma. Os números de jogo seguem o motor atual.

| Medida da ficha | Original 390 | Antes da rodada 390 | Rodada 3 · 390 | Original 1440 | Antes da rodada 1440 | Rodada 3 · 1440 |
|---|---:|---:|---:|---:|---:|---:|
| Retrato | 88×117 | 45×45 | 100×133 | 150×200 | 68×68 | 150×200 |
| Altura da placa | 70 | 35 | 70 | 104 | 41 | 104 |
| Espessura das barras | 12 | 7 | 12 | 14 | 14 | 14 |
| Fonte das abas | 17 | 12,5 | 17 | 18 | 18,9 | 18 |

A placa original a 390 px media 262 px e ultrapassava a coluna ao lado do retrato. A nova ocupa toda a coluna de 226 px. O teste compara a altura e a ocupação da coluna nessa resolução. Para os controles do topo no celular, a altura de referência é 44 px porque o texto original quebrava a linha e elevava o botão a 59 px. Em 1440 px as nove abas atuais cabem em uma linha.

Cabeçalhos ajustados no bloco de atributos, nas seções de jutsus, perks, histórico de pontos, inventário, Além do limite, Cartão Ninja, Cofre, Crônica, configurações, detalhes de combate e modais. A borda inferior vincula o título ao painel. Permanecem estilos próprios na arte do menu, do pergaminho, dos marcadores e do tabuleiro.

## Arena e acessibilidade

| Resolução | Perfil | Início do tabuleiro | Altura | Início da barra de ações |
|---|---|---:|---:|---:|
| 390×844 | Mestre | 80 px | 506 px (60%) | 594 px |
| 390×844 | Jogador | 76 px | 506 px (60%) | 590 px |
| 1440×900 | Mestre | 60 px | 621 px (69%) | 689 px |
| 1440×900 | Jogador | 58 px | 621 px (69%) | 687 px |

O fluxo principal usa o tabuleiro e uma bandeja. Atacar escolhe corpo a corpo por padrão. A região de alvo oferece o alvo mais próximo, e a segunda etapa foca automaticamente o d20. O mestre pode informar o d20 de defesa e aplicar ou registrar erro. O jogador envia a intenção para o mestre. O teste conta os três eventos de ponteiro após mover a peça e verifica que o d20 manual aparece no registro. A opção de rolagem automática usa o valor real, com destaque de borda para 1 e 20.

A varredura verifica larguras, alturas de controles, cortes e sobreposições entre irmãos e controles fixos. A bandeja responde à altura do viewport visual. Um teste reduz a área visível para 430 px com o campo focado. Modais têm foco inicial, Escape, devolução de foco e gestos em alça no modo móvel. A preferência de movimento do dispositivo prevalece sobre a opção Efeitos.

O Cartão Ninja passou pelo download PNG em 1080×1350. A leitura foi exercitada por teclado e os testes de escala incluíram 844×390.

Amostra de contraste medida no tema padrão pelo método de luminância WCAG:

- Creme #efe5cf sobre tinta #141218, 14,86:1.
- Amarelo #ffdf79 sobre painel #1d1a22, 13,15:1.
- Texto secundário #b3abbe sobre tinta #141218, 8,40:1.
- Laranja claro #ffb072 sobre tinta #141218, 10,36:1.

## Segurança e compatibilidade

Os testes de HTTP exercitam as Functions reais com armazenamento em memória. Uma prova inválida retorna 403 ao mover na arena e ao enviar fichas em Dados. O Feed retorna 401 para o d20 sem identidade válida. O teste verifica o prazo de 24 horas, a recusa depois da expiração, o consumo do código após vincular e o 429 depois de dez tentativas na janela. Os testes anteriores de reconciliação da arena e gravação de fichas também passam. A rodada preserva a estrutura dos dados persistidos.

## Performance

| Arquivo | Build anterior | Rodada 3 |
|---|---:|---:|
| `index.html` gerado | 655.751 B | 669.726 B (+2,1%) |
| `hist-h.mp4` | 2.423.437 B | 2.047.647 B (−15,5%) |
| `hist-v.mp4` | 2.116.381 B | 1.819.789 B (−14,0%) |
| `bgm-menu.mp3` | 2.413.340 B | 2.413.340 B |

Os vídeos mantêm resolução, duração e 25 fps. SSIM foi de 0,9878 e 0,9887, respectivamente. O vídeo do menu usa `preload=none` e recebe URL quando o menu é aberto com efeitos ativos. A música mantém os arquivos originais e só é carregada quando a reprodução está habilitada após a interação de entrada. O ZIP de referência e as evidências ficam fora do build.

## Diferenças deliberadas e limites

- Em 390 px, a faixa de abas aceita rolagem local e a de ações da ficha usa grade compacta. A placa acompanha a largura disponível; o retrato segue o alvo de cerca de 100×133 px. Foi priorizada a medição do ZIP para a placa de desktop, que varia com o nome e é maior que 275 px na ficha de treino.
- A arena preserva o tabuleiro maior e usa bandeja com alvo no mapa. O original usava os formulários de combate e uma calculadora de expressões. A galeria compara a bandeja nova com a calculadora disponível no ZIP.
- A interface atual reaproveita o índice de sessões da Crônica. O Cofre agrupa as notas pelo campo de data de sessão já salvo. O mapa agrupa marcadores próximos no zoom atual.
- A revisão padronizou os componentes centrais e incluiu ícones SVG em pontos específicos. A substituição de todos os emojis, a remoção de todos os estilos específicos, o tratamento ilustrado de todos os estados vazios e a verificação de contraste em todos os temas e mapas ainda estão pendentes.
- O teste de teclado virtual simula a redução da área visível em Chromium. O comportamento em dispositivo físico e a sincronização entre aparelhos no Netlify de produção ficaram sem validação. A demonstração publicada é estática.

---

# Kon Fusão · Arena e escala da interface

## Medições no Chromium

Posições em pixels CSS, com a arena aberta e sem rolar. A altura inclui as ferramentas da área do tabuleiro. As capturas usam o cenário local Treino na Ponte.

| Tela | Perfil | Início antes → depois | Altura antes → depois | Barra de ações antes → depois |
|---|---|---:|---:|---:|
| 390 × 844 | Mestre | 553 → 80 | 540 → 506 | 1550 → 594 |
| 390 × 844 | Jogador | 486 → 83 | 540 → 506 | 1418 → 597 |
| 768 × 1024 | Mestre | 303 → 70 | 655 → 707 | 1205 → 784 |
| 768 × 1024 | Jogador | 303 → 67 | 655 → 707 | 1172 → 781 |
| 1440 × 900 | Mestre | 292 → 60 | 576 → 621 | 868 → 689 |
| 1440 × 900 | Jogador | 292 → 58 | 576 → 621 | 868 → 687 |

A auditoria encontrou controles pequenos no Palco e na Crônica, nomes de peças cortados, excesso de botões no cabeçalho da ficha e campos que excediam a largura do diálogo de peças. O teste de escala mede o conteúdo visível em cinco larguras (360, 390, 768, 1440 e 1920). Verifica rolagem horizontal, altura dos controles, texto cortado e interseções de irmãos no fluxo de layouts flex e grid. Elementos decorativos marcados com aria-hidden ficam fora da medição de irmãos. As capturas comparam 26 estados por resolução, incluindo nove abas da ficha de treino. Outras combinações de ficha e janelas contextuais podem ter resultados diferentes.

O teste de turno move a peça do jogador, abre Atacar, toca no alvo, digita 13 no campo já focado e confirma. Registra três eventos de ponteiro após o movimento e verifica o registro da jogada. A confirmação do jogador encaminha o dado à mesa. A aplicação do resultado fica com o mestre. A digitação usa teclado no Chromium e não simula a abertura do teclado virtual de um aparelho físico.

## Primeiro vínculo de um perfil antigo

Em Configurações, o mestre escolhe **Liberar vínculo de jogador**, seleciona a ficha e gera um código. Ele entrega o código ao dono em particular. O servidor guarda o hash, confere a validade de 24 horas e consome o código ao associar a credencial. Isso permite aprovar o dono mesmo quando mestre e jogador entram em horários diferentes. As rotas foram exercitadas com armazenamento de teste. A publicação da demonstração é estática. A autenticação, o convite e o movimento entre aparelhos no Netlify de produção dependem de Functions e Blobs.

## Reproduzir

Na raiz, execute `npm install`. Em `fonte/`, execute `npm install` e `python3 build.py`. De volta à raiz, execute `npm test`. Para os testes visuais, com Chromium instalado, execute `python3 testes/ui/previa.py`. Em outro terminal, na raiz:

```sh
export KON_PREVIA=http://127.0.0.1:4319
node testes/ui/arena.mjs
KON_LARGURAS=360,390,768,1440,1920 KON_FOTOS=/tmp/kon-fotos node testes/ui/telas.mjs
```

Use a variável CHROMIUM para indicar um executável diferente de /usr/bin/chromium. O servidor de teste gera uma cópia temporária da aplicação com dados locais.

---

# Kon Fusão · revisão de combate

## Resultado da revisão

A ficha, o seletor de comandos e o painel Passivas usam as 92 perks do catálogo. A calculadora mostra os graus adquiridos em sequência para preservar o contexto de descrições como “+2” e “2x por luta”. Há 31 perks com alguma regra específica na ficha ou no motor. As demais passam pela resolução do mestre. Alguns efeitos de perks automáticas também precisam de uma decisão de cena.

No treino do mestre, escolha dois combatentes, um golpe e o d20. As duas prévias usam cópias da luta. Para comparar efeitos incorporados aos atributos, use um atacante vinculado à ficha. O treino usa as regras Kon Fusão, sem defesa declarada, e mostra dano antes do escudo. Perks de suporte, defesa e interpretação podem produzir o mesmo resultado nos dois lados dessa comparação.

Sobrecarga paga 10% da vida máxima, arredondado para cima, e exige que o usuário sobreviva ao pagamento. Ela prepara +30%, +50% ou +100% no próximo jutsu de dano. A preparação dura até esse jutsu e é consumida inclusive quando o mestre confirma um erro. Um comando inválido preserva o bônus. O sacrifício não alimenta Fúria da Juventude. Inquebrável limita cada acerto depois do escudo. Corpo Endurecido calcula o retorno sobre a vida efetivamente perdida.

O botão Errou preserva o d20 lançado. Bônus do próximo dado são consumidos uma vez por rolagem mesmo que ela atinja vários alvos. As duas contas exibem o d20 e seus modificadores. O Baransu recebe +1 de Adaptação no ataque e na defesa contra o inimigo que lhe tirou vida, além de 5%, 10% ou 15% de dano. O bônus da classe e a Adaptação aparecem em linhas de origem distintas.

## Testes executados

- 24 testes ou arquivos de teste aprovados pelo executor Node. Algumas suítes também executam verificações internas.
- 276 combinações individuais de perk e nível. Cada caso verifica leitura do grau, prévia sem efeitos colaterais e paridade com o soco resolvido.
- 18.000 rolagens de soco com o catálogo completo equipado, percorrendo d20 de 1 a 20, classes, clãs e afinidades. Nenhuma divergência entre dano previsto e aplicado.
- 1.800 combinações de criação passaram com dois jutsus obrigatórios e um terceiro disponível. Oito entradas, incluindo Sem clã, começam com opções gerais ou elementais sem técnica inicial exclusiva. As 16 trilhas, 39 nós e referências aos jutsus foram verificadas no catálogo.
- No Chromium, uma ficha com 92 perks no grau III rolou o dado da mesa e manteve o valor no histórico e na resolução. Também foram verificados o treino, a preparação da Sobrecarga, o limite de uso contextual e o Baransu nos dois modos (375 → 435 de dano no cenário de teste).
- A regressão em janela larga e celular cobriu chat entre duas abas, canais, mapa, biografia e equipamento de assinatura. O ambiente da prévia usa dados locais. Partidas longas entre aparelhos em um servidor de campanha real e o equilíbrio estatístico entre classes ficam fora destes resultados.

## Cobertura por perk

| Perk | Como a mesa resolve |
| --- | --- |
| Punho de Aço | Dano de soco e técnica física. Ignora resistência nos níveis 2 e 3. |
| Quebra-Guarda | Bloqueio do alvo. No nível 3, o motor Kon também aplica −2 no próximo dado. |
| Terremoto | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Arremesso Brutal | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Fúria da Juventude | Dano físico, dado e imunidade conforme a vida perdida para inimigos. |
| Golpe Executor | Bônus de dano contra alvo com vida baixa. No nível 3, o mestre resolve o teste de queda. |
| Agarrão | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Retaliação | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Pesos de Treino | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Mão de Gigante | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Pele de Ferro | Resistência física, com bônus em área no nível 3. |
| Fôlego de Fornalha | Recuperação de vida por turno. No nível 3 remove a condição mais antiga. |
| Teimosia | O motor soma +2 ou +4 ao teste de queda. Benefícios por sessão ficam com o mestre. |
| Muralha Viva | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Sangue Grosso | A arena encurta condições temporárias prejudiciais a partir do nível II. No III bloqueia veneno e sangramento. O mestre classifica venenos comuns no nível I. |
| Coração de Mamute | Vida máxima. |
| Inquebrável | Cada acerto tira no máximo 50%, 40% ou 30% da vida máxima após o escudo. No III, atingir o limite concede +1 nos dados do próximo turno. |
| Estômago de Pedra | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Corpo Endurecido | Reflete 5%, 10% ou 15% da vida perdida em golpe inimigo corpo a corpo como dano verdadeiro. |
| Postura de Montanha | Resistência ao defender e imunidade a Derrubado. O mestre arbitra empurrões. |
| Passo Fantasma | Esquiva e 20 natural no nível 3. |
| Saque Relâmpago | Primeira ação e penalidade de sequência. |
| Chuva de Aço | Cada acerto extra do arremesso usa metade da base e passa pela defesa. |
| Mira de Agulha | Dano ao selecionar Arremesso, a partir do nível 2. |
| Dança das Lâminas | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Reflexo de Gato | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Shunshin | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Fio de Aço | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Pés Leves | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Velocidade Cegante | Aplica a penalidade de esquiva quando a agilidade do alvo é metade da sua ou menor. |
| Afinidade Primordial | Dano base de Ninjutsu. |
| Sobrecarga | Preparar custa 10% da vida máxima. O próximo jutsu ofensivo consome o bônus mesmo se errar. |
| Eco de Jutsu | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Explosão em Área | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Jutsu Prolongado | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Ruptura | Ignora resistência em Ninjutsu. |
| Selo de Domínio | Na resolução Kon, as condições de jutsu duram um turno extra. Nos níveis II e III, o alvo sofre −1 ou −3 para negar o jutsu. |
| Clones Sólidos | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Jutsu Supremo | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Natureza Moldada | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Reserva Profunda | Chakra máximo. |
| Controle Refinado | Custo em chakra. |
| Andar em Superfícies | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Respiração de Chakra | Recuperação de chakra por turno. |
| Sensor | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Kai | Na defesa contra genjutsu pela opção Negar, soma +2 a partir do nível II. O mestre arbitra reforçar a mente e a quebra livre. |
| Transferência | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Supressão | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Explosão de Chakra | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Além da Reserva | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Ilusão Sutil | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Genjutsu pelo Som | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Prisão Duradoura | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Dor Fantasma | O alvo perde 5%, 8% ou 12% de vida por turno enquanto a condição de genjutsu do usuário durar. |
| Reflexo da Ilusão | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Medo Implantado | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Ilusão de Ambiente | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Falsa Imagem | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Genjutsu Instantâneo | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Ferida na Mente | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Olho Analítico | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Mente Estrategista | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Memória Fotográfica | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Previsão Calculada | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Anatomia Shinobi | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Mente Fortaleza | Na defesa Negar contra genjutsu soma +2 ou +4. No nível III, genjutsus D e C não causam dano nem ilusão. |
| Gênio Inventivo | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Voz de Comando | Selecione um aliado. Concede bônus no próximo dado ou uma ação no nível III. |
| Presença Esmagadora | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Palavra Doce | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Furtivo | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Faro de Caçador | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Investigador | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Medicina de Campo | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Armadilheiro | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Selamento | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Conhecimento Shinobi | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Sobrevivente | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Atleta | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Disfarce | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Vigília | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Ambidestro | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Pergaminho de Armazenamento | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Ferreiro Shinobi | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Rede de Contatos | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Provocação | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Coração do Grupo | Cura os aliados ativos, remove medo e atordoamento a partir do nível II e concede +1 por dois turnos no III. |
| Treino Incansável | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Moeda Viciada | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Sorte do Diabo | O mestre confirma os requisitos e registra o efeito da cena. Ajustes numéricos e duração podem ser informados na calculadora. |
| Gato Preto | Selecione um inimigo. A penalidade vale no próximo dado. O mestre arbitra a consequência de um 1 natural no nível III. |
| Fio da Navalha | Faixa de crítico. |

## Histórico das revisões

# Kon Fusão · Mesa integrada e fichas

## Baransu · Adaptação

O golpe de um adversário precisa tirar vida do Baransu para ativar a passiva contra ele. Com a marca ativa, o bônus nos testes de ataque e defesa é +1 antes do teto de modificadores. O dano contra aquele alvo aumenta em 5%, 10% ou 15% conforme a maestria. A marca dura até o fim da luta e golpes repetidos não a acumulam.

Na regressão do motor foram conferidos os três níveis, dano próprio, aliado, absorção completa pelo escudo e golpes inimigos pelos dois modos de cálculo. No Chromium, um soco de base 400 contra resistência 25 passou de 375 para 435 após ativar a maestria máxima. Ambos os modos exibiram esses valores. Esta revisão verificou o funcionamento da regra. O equilíbrio entre as classes ainda depende de partidas de campanha.


## Punho de Aço e técnicas associadas aos clãs

A regra vigente soma 3 de dano por ponto de Taijutsu em qualquer nível comprado. Sem a perk, o bônus é zero. A penetração de resistência é de 0%, 10% e 20% nos níveis I, II e III. A variável bonus_punho da calculadora indica o valor já incluído no soco.

Com 40 de Taijutsu, a compra elevou a base de 400 para 520. Contra 25 de resistência no modo Kon Fusão, o nível II mostrou e aplicou 498. Ao voltar ao nível I, a base continuou em 520 e o dano previsto ficou em 495. A fórmula de Baransu conserva a contribuição de Ninjutsu na base. O multiplicador da perk incide sobre Taijutsu.

Os guias da ficha reúnem 53 nomes distintos entre clãs e treino geral. 14 usam uma ação cujo efeito de cena o mestre resolve. A lista de cada ficha mostra descrição, rank, maestria e custo em chakra. O motor valida a frequência e o chakra de Shunshin. O mestre posiciona a peça. Suirō imobiliza o alvo e o usuário por um turno no acerto. Bunshin e Henge anunciam o efeito de cena. As regressões verificam Punho de Aço, Suirō e Shunshin.

## Histórico das revisões anteriores


## Revisão geral de navegação e regras

| Área | Erro encontrado e verificação |
| --- | --- |
| Mapa | Ao criar um marcador “A mesa está aqui”, o código removia o ponto antigo e adicionava o novo a uma lista descartada. No Chromium, movi o marcador do mapa-múndi para Suna, abri os detalhes por clique e recarreguei a página. Só Suna manteve o marcador. Um gesto cancelado também passou a encerrar a interação sem abrir o editor. |
| Pontos e fichas antigas | Níveis e atributos salvos como texto podiam ser concatenados. Verifiquei uma ficha de nível 26 e Constituição 5 com vida máxima de 3.550. O atalho +10 elevou Taijutsu de 40 para 50. O histórico agora informa o valor efetivamente distribuído. |
| Jutsus iniciais | Jūjin Bunshin, Bubun Baika, Mushi Yose e Shindenshin passaram ao grupo de apoio. Criação e servidor usam a mesma classificação. |
| Calculadora | A potência passou a ter precedência sobre o sinal. O teste confere −2² = −4, (−2)² = 4, expoente negativo e potência encadeada. Percentuais entre parênteses ou precedidos de sinal preservam o comportamento da soma percentual. |
| Navegação | Abri Configurações, Crônica, Fichas e todas as abas do Guia Shinobi no Chromium. A busca anuncia o nome atual do guia aos leitores de tela. |
| Regressões | Passaram os testes de criação, linhagem, combate, mapa, chat entre abas, modo mestre, cofre, importação offline, cálculo dos perks e cabeçalho no celular. A suíte do ZIP inclui as novas regressões de expressão e classificação de técnicas. |

A revisão usou navegadores locais, a prévia e armazenamento simulado para as funções de servidor. Uma sessão Netlify entre aparelhos físicos continua pendente.


## Arena, perks e técnicas de clã

| Verificação | Resultado |
| --- | --- |
| Comprar Punho de Aço durante uma luta | Com 40 de Taijutsu, o soco passou de 400 para 520 ao comprar o nível II. Contra 25 de resistência, a prévia mostrou 498 e o registro confirmou 498. Ao voltar ao nível I, a base caiu para 480 e a prévia para 455. |
| Fúria da Juventude | O motor contabilizou o dano inimigo que atingiu a vida. Golpes próprios, aliados, dano sem origem e dano integralmente absorvido pelo escudo deixaram o contador intacto. Foram verificados os limites de 50% e 75%, o bônus do dado, a imunidade a Atordoado e a cura. Lutas antigas começam a contar a partir do primeiro dano identificado. |
| Chuva de Aço III e Mira de Agulha II | Uma arma de base 400 com 40 de Agilidade lançou quatro acertos contra resistência 100. O primeiro causou 420 e os outros três causaram 160 cada. O motor aplicou os 900 previstos à vida. |
| Mapa, Arena e chat | Em Chromium a 1440 e 390 px, o mapa abriu sem chat. A Arena ofereceu chat recolhível. Em duas abas, uma mensagem apareceu na outra e os canais mantiveram suas conversas separadas. Encerrar a luta ocultou Arena e chat. Somente o mestre teve o comando de reabertura. |
| Cabeçalho da ficha | Na rolagem da ficha de teste a 1440 px, o cabeçalho com as abas ocupou 144 px e permaneceu no topo, dentro da margem da cena. Em 390 px de largura, o cabeçalho de Ryuu passou de 317 para 212 px de altura, ficou na mesma posição em duas alturas de rolagem e a ficha coube na largura da tela. |
| Catálogo | 121 técnicas com nomes únicos, incluindo 22 acréscimos. Os 17 grupos de clã e a opção Sem clã apontam para técnicas existentes. Foram exercitados controle de sombras, bônus físico do clã Akimichi, exigência de ninken e restrições de linhagem e afinidade. |

**Como repetir.** Execute `node --test testes/*.mjs` na raiz com as dependências instaladas. O arquivo `testes/arena-perks.mjs` cobre os seis grupos de regressão novos. A conta original da calculadora API também foi repetida e somou 79.225.

**Interpretação das regras.** A cura desconta a perda de vida inimiga acumulada. Fôlego de Fornalha III remove a condição mais antiga. Chuva de Aço calcula a resistência em cada impacto. A ficha exibe todos os perks comprados. Os que exigem informação da ficção, como Sensor, ficam descritos para decisão do mestre. O treino da prévia já abre com uma luta de exemplo. A comunicação entre aparelhos depende das funções Netlify do pacote. Esta revisão verificou a interface em duas abas e o servidor com armazenamento simulado.

**Referências de técnicas.** [Hiraishin](https://naruto-official.com/en/news/01_1709) · [Kage Nui](https://naruto.fandom.com/wiki/Shadow_Sewing_Technique) · [Shindenshin](https://naruto.fandom.com/wiki/Mind_Body_Transmission_Technique) · [Shuriken Kage Bunshin](https://naruto.fandom.com/wiki/Shuriken_Shadow_Clone_Technique). Custos de chakra, recargas e multiplicadores são regras da mesa.

## Histórico da versão anterior


## Correções desta versão

| Área | Resultado |
| --- | --- |
| Erro do vídeo | A ficha de Ryuu Hyūga mostrava trilhas de outros clãs no modo mestre. Agora mostra seu Byakugan e a progressão associada. A visão já despertada conta como etapa concedida, sem cobrança repetida. Personagens sem trilha ou olho ativo têm as abas correspondentes ocultas. |
| Menu e Mesa | Campanha usa o mesmo tamanho de texto dos outros itens. Mesa reúne o chat, Arena e Mapa. Em tela larga, o chat fica à esquerda, os aliados e inimigos ladeiam o tabuleiro e a calculadora fica abaixo. Em tela estreita, o chat pode ser recolhido. |
| Chat | Geral, Em cena e Avisos separam as conversas. Só o mestre publica em Avisos. O Cofre publica ali o trecho conferido pelo mestre. |
| Clãs | As 18 apresentações descrevem fatos do anime. As passivas ganham identificação própria nas telas de regras. |
| Ficha | Biografia editável, Cartão Ninja em PNG para jogadores e Bingo Book restrito ao mestre na interface e nas respostas públicas da nuvem. |
| Assinaturas | Uma arma para Kenjutsu e uma marionete para Kugutsu, com nome, modelo, material, alcance e propriedade. Foram adotadas duas propriedades de jogo, Precisa (+1 no dado) e Perfurante (ignora 10% da resistência). A arena usa a propriedade ao selecionar o ataque correspondente. |

## Testes desta versão

- **Chromium a 1440 e 390 px**. Conferidos menu, ordem dos painéis, acesso ao mapa e ao chat no celular, sincronização entre duas abas, separação por canal, histórico de dados do mestre, permissões de jogador, biografia salva, download PNG e seleção dos dois equipamentos na calculadora.
- **Node**. Passaram as suítes de criação, mesa e as 16 regressões de combate, catálogo, Cofre e build. Os novos casos cobrem os estágios concedidos, propriedades no cálculo e na resolução, limite de acesso aos dados do Bingo Book e persistência de biografia e assinatura pelo dono.
- **Retestes**. A criação de uma ficha Kenjutsu conferiu a exigência de nome e a gravação da propriedade selecionada. Publicação do Cofre em Avisos, rolagem do kanji, conta de 79.225, importação offline, concorrência da arena e escudo passaram.
- **Ambiente**. A prévia estática troca mensagens entre abas do mesmo navegador. As funções Netlify do ZIP foram exercitadas com armazenamento simulado. A partida entre aparelhos em um deploy Netlify segue pendente.

## Revisão anterior da mesa e da progressão

| Área | Mudança verificada |
| --- | --- |
| Pontos | Campos editáveis e atalhos +1 e +10. A linha identifica atributos fora da classe. A edição respeita saldo e trava. |
| Criação | Kit com uma técnica ofensiva e uma de apoio e uma terceira opcional da ênfase escolhida. A validação do servidor segue a mesma lista. |
| Linhagem | Compras por nível, saldo, etapas anteriores e marcos confirmados pelo mestre. Hyōton, Jiton, Byakugan, Sharingan, Mangekyō, Rinnegan e outras linhagens e formas que aparecem no anime. |
| Arena | Aliados à esquerda e inimigos à direita no layout largo. O jogador pode mover e rolar na sua vez. O servidor reserva a gravação geral da luta ao mestre e aceita do jogador somente o movimento permitido. |
| Rolagens | Dado do kanji e calculadora usam o mesmo d20 por ação. O mestre vê o histórico com autor e resultado. |
| Cofre e chat | Aba do mestre com edição e exportação Markdown. O envio ao chat leva o trecho revisado pelo mestre. Chat online com atualização automática. |
| Guia Shinobi | Nome atualizado e acessos reunidos em Campanha. As passivas revisadas distinguem efeitos aplicados pela ficha e regras dependentes da cena. O Passo Fantasma III passou a aplicar a ação extra no turno seguinte. |

**Balanceamento** · Os custos, níveis e pré-requisitos numéricos da árvore são decisões do RPG. Técnicas oculares ou de linhagem com resolução narrativa são anunciadas no registro. O motor aplica os efeitos dos jutsus já automatizados e dos estágios disponíveis. [Rinnegan](https://naruto.fandom.com/wiki/Rinnegan) · [Satetsu Kaihō](https://naruto.fandom.com/wiki/Iron_Sand_World_Method)

**Notion** · A página indicada abriu sem disponibilizar o conteúdo de campanha. A revisão usou as regras já no projeto e as referências do anime registradas neste relatório.

**Verificação** · Passaram os testes de compras, jutsus, papéis, movimentos, publicação e rolagens usando armazenamento simulado do Netlify. No DOM simulado foram exercitados os pontos em lote, a criação, o Cofre filtrado por papel, o chat e a rolagem compartilhada. As 16 regressões anteriores também passaram. A conversa demo fica no mesmo navegador. A comunicação entre aparelhos é suportada pelas funções Netlify do pacote e foi testada com armazenamento simulado. A inspeção visual em navegador e uma partida entre aparelhos em produção ficaram pendentes.

## Revisão do criador de fichas

| Área | Resultado |
| --- | --- |
| Legendas dos clãs | Nome, status de clã único, atributos, afinidades e passivas ganharam espaços próprios. A seleção é um botão acessível pelo teclado. |
| Yuki | Suiton e Fūton são garantidos. A herança Hyōton aparece separadamente, inclusive em fichas antigas. Sensatsu Suishō aparece como Suiton e Makyō Hyōshō como Hyōton. |
| Outras linhagens | Katon segue garantido para Uchiha e Sarutobi, Suiton para Hoshigaki. O Senju mantém a natureza herdada ao sortear novamente e recebe o jutsu inicial correspondente. O Jiton da linhagem Kazekage aparece como herança do RPG. |
| Jutsus | O criador, o seletor de aprendizado e a validação de fichas consultam as regras de clã e natureza. O criador também verifica rank, vagas e duplicatas. O catálogo aceita buscas sem acentos. |

- **Fontes de Naruto** · Hyōton combina água e vento. Sensatsu Suishō é uma técnica de água de Haku. Makyō Hyōshō aparece no episódio 13 e Gōen no Jutsu é uma técnica secreta Sarutobi. [Hyōton](https://naruto.fandom.com/wiki/Ice_Release) · [Agulhas de Água](https://naruto.fandom.com/wiki/Thousand_Flying_Water_Needles_of_Death) · [Episódio oficial](https://naruto-official.com/en/anime/naruto1/list/01_237) · [Grande Chama](https://naruto.fandom.com/wiki/Fire_Release%3A_Great_Flame_Technique)
- **Escolhas do RPG** · As garantias, os limites de afinidades, os ranks e a lista inicial são regras da mesa. Mokuton permanece uma exceção ligada a Hashirama. A origem de Jiton pela combinação de vento e terra é sugerida pela referência. [Mokuton](https://naruto.fandom.com/wiki/Wood_Release) · [Jiton](https://naruto.fandom.com/wiki/Magnet_Release)
- **Testes** · `node testes/criacao.mjs` cobre as combinações de clã e classe, as garantias, a rerrolagem, a seleção de quatro naturezas, as fichas legadas e a paridade navegador/servidor. O DOM simulado também percorreu a criação de uma Yuki até a ficha salva e conferiu as quatro naturezas de um personagem sem clã. O teste anterior de arena e as demais regressões passaram novamente.

## Mudanças

| Área | Entrega |
| --- | --- |
| Menu | Lista vertical original com ícones e kunai. A ordem original foi recuperada. Cofre e Buscar na mesa continuam acessíveis. Slogan “Entre a sombra e o fogo, cada escolha deixa uma marca.” |
| Arena | A calculadora aparece na arena principal junto do mapa e dos combatentes. Mirar em um cartão ou no mapa seleciona o alvo do cálculo. Passar a vez e Registro ficam acessíveis durante a luta. Comandos avançados concentram múltiplos alvos, defesas individuais e ajustes. |
| Catálogo | 99 técnicas de Naruto e Naruto Shippūden. As entradas inventadas identificadas foram retiradas do compêndio e da seleção ativa. Fichas salvas continuam exportáveis. Nomes antigos com equivalentes identificados são exibidos pelo nome do anime. |
| Ficha de teste | Ryuu Hyūga, nível 36, usa Hakke Kūshō, Raijū Tsuiga, Suijinheki, Saikan Chūshutsu e Transferência de Chakra, além de técnicas que já estavam na ficha, como Shōsen. |
| Cofre e Crônica | Arauto removido. As páginas reveladas ficam acessíveis no Cofre. A Crônica mantém as sessões e a linha do tempo. |

## Referências de Naruto

Os efeitos numéricos da arena pertencem ao sistema do Kon Fusão. As técnicas abaixo foram conferidas no anime ou em referências com registro da aparição.

- **Hakke Kūshō** · Naruto Shippūden, episódio 13. [Palma de Vácuo dos Oito Trigramas](https://naruto.fandom.com/wiki/Eight_Trigrams_Vacuum_Palm)
- **Raijū Tsuiga** · Kakashi contra Pain, Naruto Shippūden, episódio 159. [Episódio no site oficial de Naruto](https://naruto-official.com/anime/naruto2/list/01_603) · [Ficha da técnica](https://naruto.fandom.com/wiki/Lightning_Release%3A_Lightning_Beast_Tracking_Fang)
- **Mizurappa e Reppūshō** · Naruto Shippūden, episódio 128. [Onda de Água Selvagem](https://naruto.fandom.com/wiki/Water_Release%3A_Wild_Water_Wave) · [Palma de Vendaval](https://naruto.fandom.com/wiki/Wind_Release%3A_Gale_Palm)
- **Saikan Chūshutsu** · Sakura extrai o veneno de Kankurō em Naruto Shippūden, episódio 11. [Técnica de Extração](https://naruto.fandom.com/wiki/Delicate_Illness_Extraction_Technique)
- **Suijinheki, Doryūheki e Transferência de Chakra** · Apoios usados na arena. [Parede de Água](https://naruto.fandom.com/wiki/Water_Release%3A_Water_Formation_Wall) · [Parede de Terra](https://naruto.fandom.com/wiki/Earth_Release%3A_Earth-Style_Wall) · [Transferência](https://naruto.fandom.com/wiki/Chakra_Transfer_Technique)

## Testes e retestes

- **16 regressões automatizadas** · Catálogo sem nomes duplicados, jutsus iniciais válidos, aliases antigos, recarga, escudo, redução, extração de veneno, transferência, alvo inválido, prazos dos efeitos, luta antiga, iniciativa, Cofre e build. Comando `node testes/revisao.mjs`.
- **Interface em DOM simulado** · Exercitou o menu clássico e o slogan, a entrada na arena, a mira nos cartões e no seletor, o salto da calculadora, a transferência de chakra, o escudo, a troca de turno, os comandos avançados, a ficha de teste, a busca de jutsus e a Crônica sem Arauto.
- **Regressões anteriores** · Calculadora API com resultado de 79.225, defesa, crítico, erro e aplicação ao alvo. Suítes de Lore, importação, fila offline e concorrência da arena também passaram.
- **Build** · Site, Mesa Livre e Palco compilados. Sintaxe do JavaScript gerado e assets referenciados diretamente verificados. O relay de prévia local não disponibilizou o navegador. Inspeção visual e multiplayer em produção permanecem pendentes.

## Jogar na prévia

1. Abra **Mesa** no menu clássico e selecione **Arena**.
2. Clique no inimigo ou selecione a **Escolta de Konoha** no painel.
3. Use **Suijinheki** na escolta e confira o escudo em **Registro**. Use **Transferência de Chakra** para testar o outro apoio.
4. Abra **Comandos avançados** para simular uma ação em área ou escolher a defesa de cada alvo.

## Ficha, arena e rede · revisão de interface

O painel absoluto de Mais da ficha avançava sobre a ficha. Ele agora ocupa espaço no fluxo da página. No Chromium, em 360, 768 e 1440 px, abrimos Status, Além do limite, Estilo e cartão, Inventário e Pontos. Confirmamos nove abas e medimos a borda inferior do menu aberto contra o início do cabeçalho, sem sobreposição. Os ajustes de títulos abrangem blocos da ficha, colunas da calculadora, listas laterais e caixas de diálogo. Mesa livre e Palco não passaram por inspeção visual individual nesta revisão.

A suíte testa fusão de posições, conflito na mesma peça, ausência de combatentes, preservação da iniciativa e prova divergente depois do primeiro vínculo. Na simulação de concorrência, três comandos de movimento válidos no mesmo turno (titular e peças vinculadas) são aceitos junto de uma gravação do mestre. É um teste com armazenamento em memória. Um turno real continua autorizando apenas o jogador da vez e seus parceiros.

Na versão anterior, o primeiro vínculo de um perfil antigo era feito por confiança no primeiro uso. O servidor só aceita a prova vinculada depois disso. O protocolo legado de apelido e PIN continua sujeito à adivinhação offline. A autenticação não ganhou um fluxo novo de recuperação de conta nesta versão.

### Verificação complementar

A suíte de rede abre um servidor HTTP em loopback com as Functions de perfil, arena e feed e um armazenamento isolado em memória. Verifica login recorrente, migração do identificador antigo, limite de dez tentativas, recusa de credencial incorreta, abertura da luta pelo mestre, movimento pelo jogador, d20 manual e leitura posterior. O serviço Netlify Blobs em produção requer uma instalação Netlify conectada.

A revisão em Chromium inclui Mesa Livre e Palco em 360, 768 e 1440 px, abrindo a criação de peça e alternando a visualização do Palco.

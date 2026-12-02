# KON//FUSÃO

RPG de Naruto (clãs, classes, Chaos) mesclado com a escala do API//CULTURA. Site de uma página só, com ficha, arena, mesa tática e o Palco (arena cinematográfica).

## Páginas
- `index.html`: o site principal (já minificado, é o que o Netlify serve)
- `mesa-livre.html`: Mesa Tática avulsa (serve pra outros RPGs)
- `palco.html`: protótipo do Palco, a arena em cenas ligadas por distância
- `assets/`: imagens, músicas, vídeos e sons
- `netlify/functions/`: `arena.mjs` e `dados.mjs` (sincronização online via Netlify Blobs)

## Deploy no Netlify
Conecte este repositório no Netlify. Não precisa de comando de build: o `netlify.toml` já publica a raiz (`publish = "."`) e as functions.

## Mesa e ficha

- **Distribuição**. A etapa Pontos e a ficha mostram os atributos elegíveis da classe. Digite o valor total ou use +1 e +10. O teto do banco e a trava de pontos da ficha são respeitados.
- **Kit inicial**. Fichas novas escolhem uma técnica ofensiva e uma de apoio, mais uma terceira opcional da ênfase escolhida. Ninjutsu começa com ênfase ofensiva. Clã e afinidades filtram as opções de rank D ou C. Kawarimi continua nas defesas da arena.
- **Linhagem e Dōjutsu**. A ficha mostra suas próprias trilhas e os estágios oculares já despertados. Nas trilhas disponíveis, abra **Próximas etapas** para consultar as compras acessíveis. A ficha começa com 1 ponto e ganha mais 1 a cada 10 níveis. O mestre concede estágios e confirma marcos em **Mais da ficha → Gerenciar heranças**.
- **Mesa e chat.** Abra o Mapa a qualquer momento. O mestre abre a Arena em **Campanha → Mapa → Abrir arena**. Durante a luta, use **Ocultar chat** para ampliar o tabuleiro. Ao encerrar, a mesa volta ao mapa. O jogador liberado pode mover sua peça e rolar dados na sua vez. O mestre confirma ações e consulta **Mais da luta → Rolagens**.
- **Calculadora.** Em **Ficha → Calculadora**, os valores usam os níveis de perk comprados. Na Arena, **Calculadora de combate → Passivas → Perks da ficha** mostra os efeitos do combatente. **Ver a conta** detalha o golpe. Na defesa manual, informe a origem do dano para contar a perda de vida inimiga na Fúria da Juventude.
- **Técnicas de clã.** A aba **Jutsus** lista técnicas associadas ao clã, com o estado de aprendizagem. Algumas exigem afinidade, uma etapa da linhagem ou um parceiro ativo. Custos e efeitos numéricos seguem o balanceamento do Kon Fusão.
- **Campanha**. Reúne o Guia Shinobi, a Crônica e o Cofre. O Cofre aparece para o mestre. Em **Enviar à mesa**, revise o trecho antes de publicar em **Avisos**. Os canais **Geral** e **Em cena** aceitam mensagens de jogadores.
- **Ficha pessoal**. Use o botão junto ao nome ou **Status → Sobre o personagem** para idade, gênero, pronomes, altura, peso, origem e história. **Estilo e cartão** oferece o Cartão Ninja em PNG. A página do Bingo Book fica com o mestre.
- **Equipamento de assinatura**. Kenjutsu define uma arma e Kugutsu define uma marionete na criação. Nas fichas existentes, use **Equipamento**. A propriedade **Precisa** soma +1 no dado da assinatura e **Perfurante** ignora 10% da resistência. Escolha o ataque pelo nome do equipamento. O mestre coloca a marionete na Arena pelo menu **+ Lutador**.
- **Online**. O chat compartilhado, a rolagem do servidor e o movimento por vez usam as funções Netlify deste ZIP. Quem já tinha um perfil salvo pode entrar novamente com seu apelido e PIN para ativar a mesa. A prévia estática usa a demonstração local do mesmo navegador.

## Editar o site
O código-fonte fica em `fonte/`. Depois de mexer:

```
cd fonte
npm install
python3 build.py
```

Isso regenera `index.html`, `mesa-livre.html` e `palco.html` na raiz. Faça o commit dos arquivos gerados também, porque o Netlify serve o que está na raiz.

## Cofre

No Cofre, escolha uma pasta da mesa e marque **Oculto dos jogadores** para proteger o arquivo inteiro. Use **Segredo** para esconder só um trecho de um arquivo visível. No site online, entre pela porta do mestre para editar. A função do Netlify entrega aos jogadores apenas os arquivos públicos e remove os trechos privados da resposta. **Meu caderno** permanece no navegador em que foi criado.

Se o Cofre for atualizado por outro aparelho durante uma edição, o servidor pede que você confira a versão mais recente. Copie as suas alterações antes de recarregar.

## Notas ligadas do Cofre

Abra **Cofre → Notas ligadas**. Com um aparelho cadastrado na porta do mestre, você pode criar, editar e apagar páginas. O Lore guarda tipo, nome único, texto, tags e até quatro imagens de 250 KB por página. Use **Só o mestre** para manter a página privada, **Todos** para publicar ou **Revelado à mesa** para identificar o que foi revelado durante a campanha. O servidor só entrega páginas privadas a aparelhos autorizados.

A coleção `konfusao-lore` é criada no Netlify Blobs na primeira gravação. Os registros do Cofre existente continuam em **Arquivos**. O Lore começa vazio. O botão Enviar à mesa publica um trecho independente no chat.

### Usar o Lore e os atalhos

O **Cofre → Notas ligadas** aceita títulos (`##`), listas, negrito, itálico, código e ligações `[[Nome]]`. Filtre por tipo, use `tag:ponte` ou `tag:"treino em grupo"` na busca e abra várias páginas em abas. Siga links `[[Destino|rótulo]]` ou navegue por **Conexões** e pelo **Grafo**. Em **Mapa**, uma página de local, personagem ou inimigo aparece na região indicada. Preencha a data para incluir páginas na **Crônica**. O log da sessão resolve os nomes com `[[Nome]]`. Páginas reveladas ficam visíveis à mesa no Cofre. O texto do bloco **Só o mestre** e as versões anteriores só são enviados a um aparelho autorizado.

**Ctrl+K** (ou **⌘K**) abre a busca por fichas, jutsus, inimigos, notas e telas. O atalho **＋ Nota** aparece para um aparelho autorizado. Escolha um modelo, cole imagens ou continue um rascunho. O Lore guarda até oito versões por página, conforme o espaço disponível. Rascunhos e edições na fila permanecem no navegador do mestre. A fila tenta sincronizar ao reconectar. Em caso de conflito, copie o conteúdo da fila para um rascunho antes de revisar a página atual. A Arena guarda pendências online na aba em que foram feitas.

Na calculadora, use `meuDano = jut × rb` e pressione Enter para salvar a variável. **Fixar nesta ficha** guarda uma expressão com a ficha selecionada neste navegador. O painel da Arena permite aplicar o valor como dano ou cura com acesso de mestre. A ficha oferece notas pessoais, descanso, ajustes que podem ser desfeitos e imagem PNG. Na lista de fichas há busca, filtros, favoritos, duplicação e comparação. Ajuste tema e tamanho do texto em **Configurações → Aparência**.

### Levar a campanha para outro lugar

- **Exportar Obsidian** baixa um ZIP com Markdown, referências `[[Nome]]` e imagens. Extraia o ZIP em uma pasta e abra como vault no Obsidian. A exportação do mestre inclui o conteúdo privado.
- **Importar** aceita arquivos Markdown selecionados em lote e JSON com uma lista de entidades, um objeto com coleções como `entidades`/`entities` ou um arquivo com `slots`/`campanhas`. O importador prioriza, na seleção, o slot chamado **API//CULTURA**. Os dados são lidos e adicionados apenas ao Lore do Kon Fusão. As páginas entram privadas e nomes que já existem são ignorados. A importação Markdown lê títulos, links locais e propriedades simples. Anexos externos ficam fora da importação.
- **Backup completo** nas Configurações inclui o estado local, as páginas a que o aparelho tem acesso e os rascunhos deste aparelho. A restauração repõe as seções locais e oferece uma mesclagem explícita de páginas do Lore pelo mestre.

### Calculadora de combate

Em **Arena → Ações do turno**, a calculadora fica abaixo dos combatentes. O botão **Calculadora** no cabeçalho leva até o painel. Mirar em um cartão ou token da mesa seleciona o mesmo alvo no cálculo. Abra **Comandos avançados** para selecionar múltiplos alvos e defesas individuais. Use **Alvo livre** para simular.

- **Kon Fusão:** usa os atributos, jutsus, defesa, chakra, escudo e regras da arena. **Acertou · aplicar** e **Errou** registram o resultado informado, sem uma segunda rolagem.
- **API//CULTURA:** calcula cada acerto separadamente, com bônus somados, crítico, Ímpeto, Executor, redução percentual e resistência. Os parâmetros específicos desse sistema são configurados no painel. O mestre pode aplicar o total à luta. Chakra, ações e escudo continuam usando os dados da mesa do Kon Fusão.
- **Defesa e vida:** mostra o que chega ao escudo e à vida. Aplique dano recebido, cura, escudo ou bônus de dado na própria luta. O mestre aplica os ajustes de cura, escudo e vida.

A calculadora de expressões continua disponível na Arena e na ficha.

### Ficha de teste

Em **Continuar → Ficha de teste**, abra **Ryuu Hyūga**, Chunin nível 36 de Ninjutsu, com afinidades Raiton e Suiton, Byakugan, perks, jutsus e inventário. Ryuu começa com Punho de Aço II, que soma 108 ao soco de base 360 e ignora 10% da resistência. O personagem fica neste navegador. Na prévia, ele já participa da luta **Treino na Ponte**. Use **Raijū Tsuiga** para testar ataque e paralisia, **Shōsen** para curar a escolta e **Suijinheki** para protegê-la.

### Clãs e afinidades na criação

- **Yuki** começa com Suiton, Fūton e a herança Hyōton. A herança aparece separada das naturezas básicas. Mizu Bunshin e Sensatsu Suishō são os jutsus iniciais da mesa. Os espelhos de Haku, **Makyō Hyōshō**, estão no catálogo de aprendizado do clã.
- **Uchiha e Sarutobi** recebem Katon. **Hoshigaki** recebe Suiton. São as garantias de criação deste RPG. O Sarutobi também tem a Grande Chama, **Gōen no Jutsu**, no catálogo de aprendizado do clã.
- **Senju** sorteia Suiton ou Doton como natureza do clã. Sua natureza de clã fica fixa em um novo sorteio. Se tiver Doton, recebe **Doryūheki**. Se tiver apenas Suiton entre os dois, recebe **Mizu Bunshin**. Ambos começam com **Shōsen**.
- **Linhagem Kazekage** mantém o Jiton como herança de personagem do RPG. Seu jutsu inicial de clã é **Satetsu Shigure**.
- **Sem clã** escolhe uma das naturezas, inclusive se chegar a quatro. A classe Ninjutsu concede uma natureza básica adicional, contando até o limite de quatro.

A seleção de jutsus iniciais e o servidor usam a mesma regra de afinidade, clã, rank e duplicatas. As fichas salvas são lidas com as afinidades garantidas e com as naturezas adicionais já registradas.

### Jutsus do anime

O Guia Shinobi reúne 121 técnicas de Naruto ou Naruto Shippūden. Substituições de nomes antigos são interpretadas durante a exibição. Os registros salvos continuam disponíveis para exportação. Os ranks e efeitos abaixo pertencem às regras de mesa do Kon Fusão.

| Técnica | Rank | Efeito na arena |
| --- | --- | --- |
| Hakke Kūshō | B | Derruba e ignora 25% da resistência. Recarga de 1 turno. |
| Raijū Tsuiga | C | Ataque Raiton que pode aplicar paralisia. |
| Suijinheki | B | Escudo de 15% da vida máxima por 2 turnos. Recarga de 2 turnos. |
| Doryūheki | C | Reduz em 20% o dano recebido pelo protegido por 2 turnos. Recarga de 2 turnos. |
| Saikan Chūshutsu | B | Extrai veneno. Recarga de 2 turnos. |
| Transferência de Chakra | C | Entrega a outro aliado até o chakra pago pelo usuário. Recarga de 2 turnos. |

A conta API conserva suas entradas manuais de bônus e redução. Use a conta Kon Fusão para calcular os apoios táticos automaticamente.

### Testar

Rode `node --test testes/*.mjs` a partir da raiz do projeto. O [relatório de testes](relatorio-de-testes.md) registra as verificações desta revisão e os limites da prévia.

## Instalação e testes

Execute `npm install` na raiz e em `fonte/`. Em `fonte/`, execute `python3 build.py`. Na raiz, execute `npm test`.
Na arena, use Dado do Discord para registrar o d20 no turno liberado. O mestre pode resolver ataque e defesa com dados externos na conta Kon Fusão.
A fusão mantém movimentos de peças diferentes. Quando os dois lados alteram a mesma peça, prevalece a edição local do mestre na reconciliação. Para associar um perfil antigo, o mestre gera um código de uso único em Configurações → Liberar vínculo de jogador. O código expira em 24 horas.

### Login no Netlify

A Function /api/perfil recebe apelido e PIN via HTTPS e entrega uma credencial específica desta instalação. Um segredo aleatório persiste no Blobs. Perfis antigos com fichas mantêm o identificador ao entrar novamente. A prova antiga registrada deixa de valer depois da migração. Cada endereço de rede pode fazer dez tentativas por minuto, inclusive tentativas bem-sucedidas. No arquivo offline e na demonstração privada o login é local.

Os testes de interface e as medidas desta rodada estão no [relatório](relatorio-de-testes.md).

## Rodada 3 · referência visual e testes

O ZIP em `referencia-original/KON-FUSAO-main.zip` é a referência visual. O build usa os arquivos em `fonte/`. As três páginas HTML na raiz são geradas e devem acompanhar a alteração de fonte no commit.

Após instalar as dependências na raiz e em `fonte/`, compile com `cd fonte && python3 build.py`. Na raiz, rode `npm test`.

Para repetir as capturas da referência, execute `python3 testes/ui/original.py` em um terminal e `node testes/ui/original.mjs` em outro. O primeiro comando extrai o ZIP em uma pasta temporária e carrega a ficha de treino. O segundo salva as capturas e a referência geométrica em `testes/ui/base/`.

Para verificar o build, execute `python3 testes/ui/previa.py` e mantenha o servidor aberto. Em outro terminal:

```sh
export KON_PREVIA=http://127.0.0.1:4319
node testes/ui/ficha.mjs
node testes/ui/arena.mjs
KON_FOTOS=/tmp/kon-comparativo KON_LARGURAS=390,768,1440,360,1920,844 node testes/ui/telas.mjs
KON_FOTOS=/tmp/kon-combate node testes/ui/combate-visual.mjs
```

O teste usa `/usr/bin/chromium` por padrão. Use `CHROMIUM` para indicar o executável instalado em outro caminho. A largura 844 usa altura 390 para percorrer o layout em paisagem. Os cenários usam armazenamento local e dados de treino.

## Rodada 4 · Zine Shinobi

O zine usa tintas e recortes CSS, shuriken de quatro pontas e selos SVG desenhados para o Kon//Fusão. O mestre encontra o guia de estilo em **Configurações → Aparência do zine**. **Efeitos** controla o movimento. **Modo calmo** remove também a retícula. A preferência de movimento do sistema é respeitada.

A ordem de ataque usa a iniciativa salva pelo motor. A tira vira coluna ou faixa conforme a largura da tela. O botão da rodada leva ao início da fila. Selecionar um retrato centra a peça no mapa.

Anton, Rajdhani, Shippori Mincho e Yuji Syuku mantêm a base tipográfica da aplicação. Archivo Black e Bricolage Grotesque completam os recortes curtos com Anton. Todas as famílias são distribuídas sob SIL Open Font License e carregadas pelo Google Fonts. [Licenças e fontes](https://github.com/google/fonts/tree/main/ofl)

Execute `KON_TESTE_TURNOS=1 python3 testes/ui/previa.py` para preparar o cenário local. Em outro terminal, execute `KON_PREVIA=http://127.0.0.1:4319 KON_FOTOS=/tmp/kon-turnos node testes/ui/turnos.mjs`. A variável KON_TESTE_TURNOS habilita ações de teste apenas na cópia temporária. Continue usando os comandos da rodada anterior para a ficha, arena e escala.

### Teste de queda

Com 0 HP, o combatente fica incapacitado e o painel **Testes de queda** aparece abaixo das ações da arena. O mestre define a DT da cena, entre 1 e 20. O dono da peça ou o mestre pode rolar o d20. A arena sincronizada mostra o resultado da rolagem aos participantes conectados.

Igualar ou superar a DT estabiliza o combatente, que permanece fora da iniciativa. Abaixo da DT, a mesa tem três passagens de turno para realizar o resgate. Ao vencer o prazo, a peça fica fora da luta e aguarda resgate. O botão **Resgatar**, reservado ao mestre, estabiliza a peça sem restaurar HP. A vantagem de Teimosia soma ao d20.

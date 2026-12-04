# Depois da Comporta · Homologação

A expansão do RPG acrescenta cinco regiões, 14 rotas, 13 peças de bancada e quatro Origens até o nível 80. O cliente padrão fica em `/jogo/`. A prévia avulsa usa perfis fictícios e guarda o progresso no navegador.

## Como jogar

1. No nível 60, veja o chamado **Reabrir a Oficina** no Bipe e aceite-o com Bashar no abrigo.
2. No **Mapa de Operações**, selecione a região, a rota e a dificuldade. Uma vitória acompanhada é necessária para a ronda daquela combinação. Para desbloquear o Cerco, vença a Incursão na rota. Para o Colapso, vença o Cerco.
3. Junte seis lonas do **Galpão de Encerados** e fabrique a primeira mochila na bancada do Wolf. Use **Fixar receita** e **Onde encontrar** para acompanhar os materiais.
4. Vença **Última Transmissão** no nível 80 para liberar o esquema permanente do Arnês de Retorno.

## Corte de XP e banco

A migração 0002 cria o arquivo do XP excedente. Na primeira leitura da ficha pelo Worker atualizado, uma transação arquiva o XP acima de **421.095** acumulado na campanha anterior e dá início à barra do 61 com zero progresso. Fichas de nível inferior preservam XP e nível. O corte não concede nível, equipamento, crédito, inventário ou conquista. Personagens novos começam no nível 1. Repetir a migração ou abrir a conta em duas abas não descarta XP da campanha nova.

As rotas anteriores concedem XP até o nível 60. A Comporta é a fonte de XP de combate e contratos para os níveis 61–80. Uma expedição anterior à versão 10 continua pagando o saque, os créditos e o desgaste calculados quando começou. Seu XP pode completar a barra até o 60.

## Testes locais

Execute `node --test tests/*.test.mjs` com Node 24. Para abrir o jogo com a API local, execute `node tools/previa-expansao.mjs`. Para gerar a prévia que abre como arquivo local, use `node tools/empacotar-previa-comporta.mjs Previa.html`. A aba **Perfis** dessa prévia permite ver uma ficha abaixo de 60, um veterano no 60, uma ronda v9 pendente e as fichas de fim de jogo.

O [caderno de balanceamento](balanco-comporta.md) mostra o resultado por dificuldade e os tempos de fabricação. Os ensaios locais usam dados sintéticos.

# Depois da Comporta · Caderno de balanceamento

Execute `node tools/simular-comporta.mjs` para reproduzir este relatório. A opção `--json` detalha cada rota, dificuldade, equipamento e Origem, incluindo receitas, materiais e retornos.

## Tempo de fabricação

A partir de estoque vazio, com nível, esquema e rotas já liberados, o personagem prioriza o ingrediente que exige mais horas e busca a melhor taxa de aquisição observada. A primeira mochila usa o kit inicial em Incursão. As outras peças usam Brigadista e um conjunto da faixa anterior. Cada amostra inclui todas as saídas necessárias, inclusive derrotas e retornos precoces.

| Nível | Peça | Mediana (h) | P90 (h) | Saídas medianas |
| --- | --- | --- | --- | --- |
| 60 | Mochila de lona encerada | 0,45 | 0,65 | 7 |
| 61 | Alavanca de prensa | 0,96 | 1,20 | 7 |
| 63 | Colete de chapa curva | 0,96 | 1,87 | 13 |
| 66 | Capuz de drenagem | 1,00 | 1,27 | 8 |
| 67 | Gancho de válvula | 0,90 | 1,16 | 6 |
| 69 | Bolsa estanque | 1,44 | 2,57 | 13 |
| 70 | Bornal do desvio | 0,94 | 1,20 | 6 |
| 72 | Bastão contrapesado | 1,19 | 2,30 | 12 |
| 74 | Peitoral dos trilhos | 0,92 | 1,19 | 7 |
| 75 | Colete de malha aterrada | 1,34 | 2,24 | 16 |
| 77 | Haste seccionadora | 0,88 | 1,12 | 7 |
| 78 | Bolsa porta-isoladores | 1,34 | 1,98 | 18 |
| 80 | Arnês de retorno | 8,84 | 28,07 | 166 |

Cada receita teve 10.000 sequências de rondas reamostradas com reposição. Os resultados de cada saída foram mantidos juntos para preservar a relação entre duração, perdas e materiais. Cada dificuldade da Sala de Retorno foi simulada 10.000 vezes para estimar o tempo do arnês. Metas de mediana: 45–90 minutos para a primeira mochila, 2–6 horas para peças intermediárias e 15–35 horas para o arnês, com P90 de até 70 horas.

## Dificuldades e rendimento

Conjunto da faixa, com o mesmo peso para as nove Origens. “1ª” mede vitória saindo descansado. “Voltas” inclui todas as tentativas. “10/10” exige dez vitórias na mesma saída. Créditos líquidos deduzem kits, reparos e curativos após derrota. Os materiais são guardados.

| Rota | Dificuldade | 1ª | Voltas | 10/10 | Min/saída | Base/h | Raro/h | Excep./h | XP/h | Créd./h |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Galpão de Encerados | incursao | 90,0% | 90,4% | 19,5% | 8,4 | 18,82 | 1,04 | — | 58.874 | 4.087 |
| Galpão de Encerados | cerco | 66,4% | 67,6% | 1,9% | 5,1 | 15,82 | 1,36 | — | 48.527 | 2.608 |
| Galpão de Encerados | colapso | 51,7% | 48,9% | 0,0% | 2,8 | 11,81 | 1,56 | — | 47.168 | 1.287 |
| Pátio das Prensas | incursao | 90,0% | 90,4% | 19,5% | 8,4 | 18,82 | 1,04 | — | 58.874 | 4.087 |
| Pátio das Prensas | cerco | 66,4% | 67,6% | 1,9% | 5,1 | 15,82 | 1,36 | — | 48.527 | 2.608 |
| Pátio das Prensas | colapso | 51,7% | 48,9% | 0,0% | 2,8 | 11,81 | 1,56 | — | 47.168 | 1.287 |
| Casa dos Filtros | incursao | 82,9% | 82,5% | 14,4% | 7,7 | 17,08 | 0,96 | — | 61.398 | 4.006 |
| Casa dos Filtros | cerco | 67,2% | 68,3% | 0,0% | 4,3 | 15,71 | 1,43 | — | 58.198 | 2.842 |
| Casa dos Filtros | colapso | 53,6% | 42,6% | 0,0% | 2,6 | 10,10 | 1,12 | — | 54.856 | 1.237 |
| Passarela de Serviço | incursao | 82,9% | 82,5% | 14,4% | 7,7 | 17,08 | 0,96 | — | 61.398 | 4.006 |
| Passarela de Serviço | cerco | 67,2% | 68,3% | 0,0% | 4,3 | 15,71 | 1,43 | — | 58.198 | 2.842 |
| Passarela de Serviço | colapso | 53,6% | 42,6% | 0,0% | 2,6 | 10,10 | 1,12 | — | 54.856 | 1.237 |
| Oficina de Bogies | incursao | 83,4% | 82,7% | 14,6% | 7,8 | 17,32 | 0,87 | — | 72.383 | 4.164 |
| Oficina de Bogies | cerco | 67,3% | 68,4% | 0,4% | 4,8 | 15,89 | 1,34 | — | 67.872 | 2.995 |
| Oficina de Bogies | colapso | 53,9% | 45,8% | 0,0% | 2,7 | 11,07 | 1,21 | — | 63.099 | 1.452 |
| Desvio de Carga | incursao | 83,4% | 82,7% | 14,6% | 7,8 | 17,32 | 0,87 | — | 72.383 | 4.164 |
| Desvio de Carga | cerco | 67,3% | 68,4% | 0,4% | 4,8 | 15,89 | 1,34 | — | 67.872 | 2.995 |
| Desvio de Carga | colapso | 53,9% | 45,8% | 0,0% | 2,7 | 11,07 | 1,21 | — | 63.099 | 1.452 |
| Casa dos Isoladores | incursao | 82,7% | 82,6% | 12,0% | 7,5 | 17,00 | 0,99 | — | 82.525 | 4.240 |
| Casa dos Isoladores | cerco | 65,5% | 65,3% | 0,0% | 3,7 | 14,44 | 1,32 | — | 74.068 | 2.755 |
| Casa dos Isoladores | colapso | 51,7% | 44,0% | 0,0% | 2,5 | 10,22 | 1,53 | — | 68.269 | 1.287 |
| Galeria de Serviço | incursao | 82,7% | 82,6% | 12,0% | 7,5 | 17,00 | 0,99 | — | 82.525 | 4.240 |
| Galeria de Serviço | cerco | 65,5% | 65,3% | 0,0% | 3,7 | 14,44 | 1,32 | — | 74.068 | 2.755 |
| Galeria de Serviço | colapso | 51,7% | 44,0% | 0,0% | 2,5 | 10,22 | 1,53 | — | 68.269 | 1.287 |
| Sala de Retorno | incursao | 90,6% | 89,5% | 19,4% | 8,6 | 18,05 | 0,90 | 0,04 | 0 | 4.756 |
| Sala de Retorno | cerco | 66,5% | 67,8% | 1,4% | 5,1 | 15,38 | 1,36 | 0,05 | 0 | 3.152 |
| Sala de Retorno | colapso | 52,9% | 52,8% | 0,0% | 3,1 | 13,02 | 1,65 | 0,06 | 0 | 1.993 |

## Origens e conjuntos

Chance de vencer a primeira volta nas rotas de materiais. Entrada usa o kit inicial. Faixa seleciona a peça de maior nível de uma faixa anterior em cada espaço, com peças de Knox onde faltam substituições. Otimizado inclui peças até o nível da rota, limitado a 79 para testar o chefe final.

| Origem | Conjunto | incursao | cerco | colapso |
| --- | --- | --- | --- | --- |
| caldeireiro | entrada | 49,6% | 16,9% | 0,2% |
| caldeireiro | faixa | 85,1% | 66,5% | 52,7% |
| caldeireiro | otimizado | 85,6% | 66,5% | 52,8% |
| eletricista | entrada | 53,5% | 16,9% | 0,2% |
| eletricista | faixa | 85,4% | 66,6% | 52,7% |
| eletricista | otimizado | 85,9% | 66,7% | 52,8% |
| ferroviario | entrada | 49,6% | 18,6% | 0,2% |
| ferroviario | faixa | 86,1% | 66,7% | 52,7% |
| ferroviario | otimizado | 86,4% | 66,7% | 52,8% |
| almoxarife | entrada | 49,6% | 16,9% | 0,2% |
| almoxarife | faixa | 85,1% | 66,5% | 52,7% |
| almoxarife | otimizado | 85,6% | 66,5% | 52,8% |
| brigadista | entrada | 50,7% | 17,8% | 0,2% |
| brigadista | faixa | 85,4% | 66,5% | 52,7% |
| brigadista | otimizado | 85,8% | 66,5% | 52,8% |
| mecanico | entrada | 49,6% | 16,9% | 0,2% |
| mecanico | faixa | 85,1% | 66,5% | 52,7% |
| mecanico | otimizado | 85,6% | 66,5% | 52,8% |
| batedor | entrada | 51,4% | 19,3% | 0,3% |
| batedor | faixa | 86,0% | 67,2% | 53,1% |
| batedor | otimizado | 86,4% | 67,2% | 53,1% |
| socorrista | entrada | 50,5% | 17,2% | 0,2% |
| socorrista | faixa | 85,3% | 66,5% | 52,7% |
| socorrista | otimizado | 85,8% | 66,5% | 52,8% |
| trabalhador | entrada | 49,6% | 16,9% | 0,2% |
| trabalhador | faixa | 85,1% | 66,5% | 52,7% |
| trabalhador | otimizado | 85,6% | 66,5% | 52,8% |

## Chefes e avanço

| Confronto | Nível | incursao | cerco | colapso | Origens com vitória em Incursão |
| --- | --- | --- | --- | --- | --- |
| O Prensador | 64 | 85,8% | 69,2% | 12,8% | 9/9 |
| O Encharcado | 69 | 87,2% | 66,2% | 10,7% | 9/9 |
| O Sinaleiro | 74 | 79,7% | 64,7% | 14,4% | 9/9 |
| O Operador | 79 | 77,5% | 55,3% | 11,1% | 9/9 |
| Última Transmissão | 80 | 66,7% | 40,2% | 4,9% | 9/9 |

## Por que as rondas terminaram

| Dificuldade | Motivo no recibo | Saídas | Fração |
| --- | --- | --- | --- |
| incursao | derrota | 59.623 | 73,6% |
| incursao | ciclos | 12.643 | 15,6% |
| incursao | vida | 8.734 | 10,8% |
| cerco | derrota | 69.552 | 85,9% |
| cerco | vida | 10.894 | 13,4% |
| cerco | ciclos | 554 | 0,7% |
| colapso | derrota | 61.564 | 76,0% |
| colapso | vida | 19.436 | 24,0% |

## Comparação com a campanha anterior

Comparação pareada com equipamento, personagem e sementes idênticos. A versão-base é `3d245b22dee73ddb998a60c0970e2a19fb122d38`.

| Rota | Revisão | Min/saída | Voltas vencidas | XP/h | Créd./h |
| --- | --- | --- | --- | --- | --- |
| Manutenção da Rede | v9 | 6,7 | 100,0% | 59.011 | 38.178 |
| Manutenção da Rede | branch | 6,7 | 100,0% | 59.011 | 38.178 |
| Arquivo de Frequências | v9 | 7,1 | 100,0% | 85.682 | 75.324 |
| Arquivo de Frequências | branch | 7,1 | 100,0% | 85.682 | 75.324 |
| Vigília das Comportas | v9 | 7,0 | 100,0% | 126.172 | 131.679 |
| Vigília das Comportas | branch | 7,0 | 100,0% | 0 | 131.679 |

## Condições da medição

A matriz contém 1.134.000 saídas e 1.000 sementes por configuração. As rondas pedem dez voltas, com 20 kits, 100 de condição e limite de vida de 50%. Chefes são acompanhados. Ferimentos são tratados imediatamente com curativo pago. O tempo abrange expedição e retorno ao abrigo. As taxas de progressão consideram o XP no recibo. A homologação de servidor e navegador é uma etapa distinta.

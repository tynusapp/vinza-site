# Catálogo Maissa na VPS

Fonte versionada dos arquivos públicos servidos em https://catalogo.maissamansano.fst.br/.
O diretório `catalogo/` deste repositório mantém o redirecionamento do endereço antigo.

## Black Friday

A campanha oferece **20% de desconto à vista nas peças à pronta entrega**. Os preços
de tabela permanecem na API. A interface calcula o desconto em centavos, arredondando
para o centavo mais próximo, e exibe preços promocionais por peça e por variação.
O parcelamento continua em até 3x no cartão pelo preço de tabela. A condição aparece
no banner, nos selos e no texto preenchido do WhatsApp; nenhuma mensagem é enviada automaticamente.
As encomendas Verão 2027 continuam sob consulta, fora da campanha de pronta entrega.

Para encerrar a campanha, altere os arquivos neste diretório e publique um novo commit.
Não há data de término automática, pois não foi definida uma duração para a oferta.

## Publicação

Publique o commit no GitHub antes de distribuir estes arquivos. Na VPS, os três
arquivos ficam em `/opt/vinza/catalogo/app/public`. O Node lê os arquivos a cada
requisição: não é necessário reiniciar o serviço. Estoque, fotos enviadas, preços
de tabela, credenciais e os demais arquivos não são substituídos por esta publicação.
O script `deploy.sh COMMIT` envia somente os três arquivos do commit indicado,
faz backup dos anteriores e verifica que o destino pertence ao catálogo esperado.

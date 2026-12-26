<div align="center">

# Leitor de notas

**Lê notas fiscais em PDF ou imagem, confere os dados e gera a planilha para o financeiro.**

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue?style=flat-square)](LICENSE)

🇧🇷 Português · [🇺🇸 English](README.en.md)

</div>

![Revisão de uma nota: o documento à esquerda e os campos preenchidos à direita, com um alerta na soma dos itens](docs/revisao.webp)

> Demonstração com dados fictícios. Nenhum documento real é armazenado.

**[Abrir a demonstração](https://any.bittracos.workers.dev/demos/leitor-notas/)**

## O problema

Digitar notas fiscais à mão toma tempo e deixa passar erros: um total que não bate com os itens, um CNPJ trocado, a mesma nota lançada duas vezes.

## A solução

O sistema lê a nota, preenche os campos e mostra o nível de confiança de cada um. Depois confere o CNPJ, a soma, a data e a duplicidade. A pessoa corrige o que for preciso, aprova e exporta um CSV pronto para o Excel. Os arquivos são lidos no próprio navegador e não são enviados a nenhum servidor.

## Tecnologias

- **HTML, CSS e JavaScript** puros, sem instalação e sem etapa de build.
- **Tesseract.js** para ler imagens e **PDF.js** para ler PDFs.
- Testes com o executor do próprio Node.js.

## Resultado

- Fluxo completo, do envio ao CSV, demonstrado em cinco minutos com notas fictícias.
- **9 testes** das regras de extração, das validações e do CSV.

## Como abrir

Abra `index.html` com dois cliques, no Chrome ou no Edge. Não há instalação nem servidor.

- **Internet:** o leitor de imagens (Tesseract.js) e o de PDF (PDF.js) vêm de um CDN. Abra a página um minuto antes da apresentação e espere a mensagem "Leitor de imagens pronto".
- **Sem internet:** o botão de exemplos continua funcionando, com o texto pronto das notas e tempo simulado, e a tela avisa isso. Para outros arquivos, cole o texto em "Texto lido do documento", na revisão.
- **Firefox:** pode separar os dados de cada página aberta direto do disco, e o histórico ficaria vazio. Prefira Chrome ou Edge.

## Roteiro de demonstração (5 minutos)

Antes de começar: em **Histórico e exportação**, clique em **Limpar dados da demonstração**. Deixe a pasta `exemplos` aberta ao lado do navegador.

| Tempo | O que fazer | O que mostrar |
| --- | --- | --- |
| 0:00 | Arraste `exemplos/nota-correta.png` para a tela | A situação muda de "Lendo" para "Lido" em poucos segundos |
| 0:45 | Clique no arquivo | Documento à esquerda, campos preenchidos à direita, com o nível de confiança. Clique em **Aprovar nota** |
| 1:30 | Arraste `exemplos/nota-com-alerta.png` e abra | O aviso mostra a diferença de R$ 40,00 e aponta o item 3: 4 × R$ 35,00 não dá R$ 100,00 |
| 2:15 | No item 3, troque o valor total para `140,00` | O aviso some e o campo fica marcado como "Corrigido". Clique em **Aprovar nota** |
| 3:00 | Arraste `nota-correta.png` de novo e abra | Nota duplicada: aprovação bloqueada, com o registro anterior na tela |
| 3:45 | Abra **Histórico e exportação** | Painel com os números e as duas notas aprovadas. Filtre por fornecedor |
| 4:15 | Limpe o filtro, escolha **Uma linha por item** e clique em **Exportar CSV** | Abra o arquivo no Excel: colunas separadas, acentos e valores corretos |

Se sobrar tempo, **Carregar 6 notas de exemplo** mostra todos os tipos de alerta de uma vez, e `nota-em-pdf.pdf` mostra a leitura direta de PDF.

## Como adicionar notas de teste

Em `exemplos/notas.js`, copie um bloco e altere os dados:

- Em `NOTAS_EXEMPLO`, a nota entra no botão de exemplos. O texto do botão cita 6 notas: ajuste-o em `index.html` se mudar a quantidade.
- Em `NOTAS_ARQUIVO`, a nota aparece em `exemplos/gerador.html`, que a desenha em canvas e oferece o PNG para baixar.

`diasAtras` define a idade da nota em relação a hoje. As imagens prontas têm data fixa de dezembro de 2026: **a partir de dezembro de 2027 elas recebem alerta de nota antiga**. Basta baixar outras no gerador. O PDF pronto também tem data fixa, e o gerador só oferece a versão em imagem.

Para calcular os dígitos de um CNPJ de teste, abra o console do navegador (F12) e use `Extrator.digitosCnpj('112223339008')`.

## Como ajustar as validações

As regras ficam no início de `extrator.js`, no bloco `REGRAS`:

| Regra | O que controla |
| --- | --- |
| `idadeMaximaMeses` | Idade a partir da qual a nota recebe alerta |
| `toleranciaSomaCentavos` | Diferença aceita entre a soma dos itens e o total |
| `camposObrigatorios` e `camposObrigatoriosItem` | Campos que bloqueiam a aprovação e a exportação quando vazios |
| `confiancaOcrMinima` | Qualidade do OCR abaixo da qual a confiança dos campos cai um nível |
| `formasPagamento` | Formas de pagamento reconhecidas e sugeridas |

O comportamento de cada validação:

1. **CNPJ:** alerta se o formato ou os dígitos verificadores estiverem errados. Aceita também o CNPJ alfanumérico.
2. **Soma dos itens:** alerta com a diferença exata.
3. **Data:** alerta se for futura ou mais antiga que o limite.
4. **Duplicidade:** bloqueia a aprovação se o CNPJ e o número já existirem entre as aprovadas ou entre os documentos enviados antes.
5. **Campo obrigatório vazio:** bloqueia a aprovação. A exportação confere de novo.

Os alertas 1 a 3 não impedem a aprovação: o botão passa a dizer "Aprovar com 1 alerta" e isso fica registrado no histórico. Para que um deles bloqueie, troque `bloqueia: false` por `true` na função `validar`.

Os rótulos procurados no texto ("Valor total", "Data de emissão" e outros) ficam em `ROTULOS`, no mesmo arquivo.

## O CSV

Ponto e vírgula, vírgula decimal, datas em dd/mm/aaaa e UTF-8 com BOM. No formato por item, os dados da nota se repetem em cada linha: para somar, use "Valor total do item", não "Valor total da nota".

As colunas ficam em `exportador.js`. Para um cliente real, ajuste os nomes e a ordem ao layout do sistema dele.

## Como trocar o OCR

A função `reconhecer(canvas)`, em `leitor.js`, é o único ponto que conhece o Tesseract. Outro leitor só precisa devolver `{ texto, confianca }`, com a confiança de 0 a 100. O restante recebe apenas texto, por `Extrator.extrair(texto, { confiancaOcr })`.

## O que é simulado

- O nível de confiança de cada campo vem de regras fixas (rótulo encontrado, formato válido, qualidade geral do OCR), não de um modelo estatístico.
- O tempo de leitura é medido de verdade. Só é simulado nos exemplos lidos sem internet, e o painel informa quando isso acontece.

## Testes

Com o Node instalado: `node --test testes/validacoes.test.js`

## Estrutura

```
index.html          envio e revisão
historico.html      painel, filtros e exportação
extrator.js         regras de extração e validação
exportador.js       geração do CSV
leitor.js           OCR e leitura de PDF
armazenamento.js    dados guardados no navegador
app.js              comportamento de index.html
historico.js        comportamento de historico.html
estilo.css          visual das telas
exemplos/           notas fictícias, imagens, PDF e gerador
fontes/             fonte Public Sans e licença
testes/             testes das regras e do CSV
```

Notas aprovadas e números do painel ficam no `localStorage`. A lista de documentos e as prévias ficam no `sessionStorage` e somem ao fechar a aba.

## Licença

[MIT](LICENSE). A fonte tem licença própria, em `fontes/`.

---

Feito por **Roberto Belchior** · [Bit & Traço](https://any.bittracos.workers.dev)

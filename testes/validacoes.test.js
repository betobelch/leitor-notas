/* Testes das regras e do CSV. Rode com: node --test testes/validacoes.test.js */
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('../extrator.js');
const { gerarCsv } = require('../exportador.js');

const HOJE = '2026-12-25';
const base = (mudancas) => ({ fornecedor: 'Papelaria Exemplo Ltda', cnpj: '11.222.333/9001-74', numero: '1042',
  dataEmissao: '2026-12-10', valorTotal: 30.3, impostos: 3, formaPagamento: 'Pix',
  itens: [{ descricao: 'Caneta', quantidade: 1, valorUnitario: 10.1, valorTotal: 10.1 },
    { descricao: 'Pasta', quantidade: 2, valorUnitario: 10.1, valorTotal: 20.2 }], ...mudancas });
const codigos = (nota, registros) => E.validar(nota, { hoje: HOJE, registros }).problemas.map((p) => p.codigo);

test('nota correta não gera problema', () => assert.deepEqual(codigos(base()), []));

test('1. CNPJ: formato e dígitos verificadores', () => {
  for (const bom of ['11.222.333/0001-81', '11222333000181', '12.ABC.345/01DE-35']) assert.equal(E.problemaCnpj(bom), '', bom);
  for (const ruim of ['11.222.333/0001-82', '11.222.333/0001', '00.000.000/0000-00', '11-222-333/0001.81', 'abc']) {
    assert.deepEqual(codigos(base({ cnpj: ruim })), ['cnpj'], ruim);
  }
});

test('2. soma: aponta a diferença exata e não erra por ponto flutuante', () => {
  const r = E.validar(base({ valorTotal: 70.3 }), { hoje: HOJE });
  assert.equal(r.problemas[0].codigo, 'soma');
  assert.equal(r.problemas[0].diferenca, 40);
  assert.equal(r.podeAprovar, true);
  assert.deepEqual(codigos(base({ valorTotal: 30.31 })), ['soma']);
});

test('3. data: futura, antiga e os limites', () => {
  assert.deepEqual(codigos(base({ dataEmissao: '2026-12-26' })), ['data']);
  assert.deepEqual(codigos(base({ dataEmissao: '2026-12-25' })), []);
  assert.deepEqual(codigos(base({ dataEmissao: '2025-12-25' })), []);
  assert.deepEqual(codigos(base({ dataEmissao: '2025-12-24' })), ['data']);
  assert.equal(E.subtrairMeses('2028-02-29', 12), '2027-02-28');
});

test('4. duplicidade: bloqueia e devolve o registro anterior', () => {
  const anterior = { nota: base({ numero: '000.001.042', cnpj: '11222333900174' }) };
  const r = E.validar(base(), { hoje: HOJE, registros: [anterior] });
  assert.equal(r.problemas[0].codigo, 'duplicidade');
  assert.equal(r.problemas[0].anterior, anterior);
  assert.equal(r.podeAprovar, false);
  assert.deepEqual(codigos(base({ numero: '1043' }), [anterior]), []);
});

test('5. obrigatório vazio: bloqueia aprovação e exportação', () => {
  for (const campo of E.REGRAS.camposObrigatorios) {
    const nota = base({ [campo]: campo === 'valorTotal' ? null : ' ' });
    const r = E.validar(nota, { hoje: HOJE });
    assert.deepEqual(r.problemas.find((p) => p.codigo === 'obrigatorio').campos, [campo]);
    assert.equal(r.podeAprovar, false);
    assert.throws(() => gerarCsv([nota], 'notas'), /vazios/);
  }
  assert.throws(() => gerarCsv([base({ itens: [] })], 'itens'), /vazios/);
  assert.deepEqual(codigos(base({ impostos: null })), []);
});

test('extração: DANFE com rótulo em uma linha e valor na outra', () => {
  const { nota } = E.extrair(['RAZÃO SOCIAL', 'Mercantil Exemplo Ltda', 'CNPJ 11.222.333/0001-81', 'NF-e Nº 000.012.345',
    'DATA DA EMISSÃO', '05/11/2026', 'Parafuso A4 500 peças 10 un 1.028,90 10.289,00',
    'VALOR TOTAL DA NOTA R$ 10.289,00', 'Pagamento via boleto bancário'].join('\n'));
  assert.deepEqual(nota, { fornecedor: 'Mercantil Exemplo Ltda', cnpj: '11.222.333/0001-81', numero: '000012345',
    dataEmissao: '2026-11-05', valorTotal: 10289, impostos: null, formaPagamento: 'Boleto bancário',
    itens: [{ descricao: 'Parafuso A4 500 peças', quantidade: 10, valorUnitario: 1028.9, valorTotal: 10289 }] });
});

test('números e datas', () => {
  assert.deepEqual(['1.234,56', 'R$ 10', '1234.5', '1.000', 'x', ''].map(E.lerNumero), [1234.56, 10, 1234.5, 1000, null, null]);
  assert.equal(E.lerData('31/02/2026'), '');
});

test('CSV: por item, por nota, separador, aspas e fórmulas', () => {
  const nota = base({ fornecedor: 'Loja "A"; Exemplo', formaPagamento: '=1+1' });
  const itens = gerarCsv([nota], 'itens');
  assert.equal(itens[0], '\uFEFF');
  const linhas = itens.slice(1).trimEnd().split('\r\n');
  assert.equal(linhas.length, 3);
  assert.equal(linhas[0], 'Número da nota;Fornecedor;CNPJ;Data de emissão;Forma de pagamento;Impostos;Valor total da nota;Item;Descrição;Quantidade;Valor unitário;Valor total do item');
  assert.equal(linhas[2], '1042;"Loja ""A""; Exemplo";11.222.333/9001-74;10/12/2026;\'=1+1;3,00;30,30;2;Pasta;2;10,10;20,20');
  const porNota = gerarCsv([nota, base({ numero: '7' })], 'notas').trimEnd().split('\r\n');
  assert.equal(porNota.length, 3);
  assert.match(porNota[2], /;2;1 x Caneta \| 2 x Pasta$/);
});

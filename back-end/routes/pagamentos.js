const express = require('express');
const router = express.Router();
const { pool } = require('../db');

router.get('/', async (req, res) => {
  try {
    const [pagamentos] = await pool.query('SELECT * FROM pagamentos ORDER BY data_pagamento DESC');
    res.json(pagamentos);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao listar pagamentos.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { idPedido, formaPagamento, valor } = req.body;
    if (!idPedido || !formaPagamento || !valor) {
      return res.status(400).json({ mensagem: 'Informe pedido, forma de pagamento e valor.' });
    }

    const [resultado] = await pool.query(
      'INSERT INTO pagamentos (id_pedido, forma_pagamento, valor, status) VALUES (?, ?, ?, ?)',
      [idPedido, formaPagamento, valor, 'APROVADO']
    );

    res.status(201).json({ mensagem: 'Pagamento registrado.', idPagamento: resultado.insertId });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao registrar pagamento.' });
  }
});

module.exports = router;

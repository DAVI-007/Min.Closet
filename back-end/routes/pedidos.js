const express = require('express');
const router = express.Router();
const { pool } = require('../db');

router.post('/', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    const { idUsuario, formaPagamento } = req.body;
    if (!idUsuario || !formaPagamento) {
      return res.status(400).json({ mensagem: 'Informe usuário e forma de pagamento.' });
    }

    await connection.beginTransaction();

    const [items] = await connection.query(
      `SELECT ci.id_produto, ci.quantidade, p.preco
       FROM carrinho_itens ci
       INNER JOIN produtos p ON p.id_produto = ci.id_produto
       WHERE ci.id_usuario = ?`,
      [idUsuario]
    );

    if (items.length === 0) {
      await connection.rollback();
      return res.status(400).json({ mensagem: 'Carrinho vazio.' });
    }

    const total = items.reduce((soma, item) => soma + Number(item.preco) * item.quantidade, 0);
    const [pedidoResultado] = await connection.query(
      'INSERT INTO pedidos (id_usuario, total, forma_pagamento, status) VALUES (?, ?, ?, ?)',
      [idUsuario, total, formaPagamento, 'CONFIRMADO']
    );

    const idPedido = pedidoResultado.insertId;

    for (const item of items) {
      await connection.query(
        'INSERT INTO pedido_itens (id_pedido, id_produto, quantidade, preco_unitario) VALUES (?, ?, ?, ?)',
        [idPedido, item.id_produto, item.quantidade, item.preco]
      );
    }

    await connection.query(
      'INSERT INTO pagamentos (id_pedido, forma_pagamento, valor, status) VALUES (?, ?, ?, ?)',
      [idPedido, formaPagamento, total, 'APROVADO']
    );

    await connection.query('DELETE FROM carrinho_itens WHERE id_usuario = ?', [idUsuario]);
    await connection.commit();

    res.status(201).json({ mensagem: 'Pedido confirmado com sucesso.', idPedido, total });
  } catch (erro) {
    await connection.rollback();
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao criar pedido.' });
  } finally {
    connection.release();
  }
});

router.get('/:idUsuario', async (req, res) => {
  try {
    const [pedidos] = await pool.query(
      `SELECT p.id_pedido, p.total, p.forma_pagamento, p.status, p.data_pedido,
              u.nome AS cliente
       FROM pedidos p
       INNER JOIN usuarios u ON u.id_usuario = p.id_usuario
       WHERE p.id_usuario = ?
       ORDER BY p.data_pedido DESC`,
      [req.params.idUsuario]
    );

    const pedidosComItens = [];
    for (const pedido of pedidos) {
      const [itens] = await pool.query(
        `SELECT pi.quantidade, pi.preco_unitario, pr.nome_produto
         FROM pedido_itens pi
         INNER JOIN produtos pr ON pr.id_produto = pi.id_produto
         WHERE pi.id_pedido = ?`,
        [pedido.id_pedido]
      );

      pedidosComItens.push({
        idPedido: pedido.id_pedido,
        cliente: pedido.cliente,
        total: Number(pedido.total),
        formaPagamento: pedido.forma_pagamento,
        status: pedido.status,
        dataPedido: pedido.data_pedido,
        itens: itens.map((item) => ({
          nome: item.nome_produto,
          quantidade: item.quantidade,
          preco: Number(item.preco_unitario),
        })),
      });
    }

    res.json(pedidosComItens);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao listar pedidos.' });
  }
});

module.exports = router;

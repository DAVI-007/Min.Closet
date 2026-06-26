const express = require('express');
const router = express.Router();
const { pool } = require('../db');

function mapItem(item) {
  return {
    idItem: item.id_item,
    id: item.id_produto,
    name: item.nome_produto,
    price: Number(item.preco),
    oldPrice: item.preco_antigo === null ? null : Number(item.preco_antigo),
    image: item.imagem,
    category: item.categoria,
    quantity: item.quantidade,
    subtotal: Number(item.subtotal),
  };
}

async function listarCarrinho(idUsuario) {
  const [items] = await pool.query(
    `SELECT ci.id_item, ci.id_produto, ci.quantidade, p.nome_produto, p.preco, p.preco_antigo, p.imagem,
            LOWER(REPLACE(REPLACE(c.nome_categoria, 'ç', 'c'), 'á', 'a')) AS categoria,
            (ci.quantidade * p.preco) AS subtotal
     FROM carrinho_itens ci
     INNER JOIN produtos p ON p.id_produto = ci.id_produto
     LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
     WHERE ci.id_usuario = ?
     ORDER BY ci.data_adicionado DESC`,
    [idUsuario]
  );

  const carrinho = items.map(mapItem);
  const total = carrinho.reduce((soma, item) => soma + item.subtotal, 0);
  return { items: carrinho, total };
}

router.get('/:idUsuario', async (req, res) => {
  try {
    res.json(await listarCarrinho(req.params.idUsuario));
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao buscar carrinho.' });
  }
});

router.post('/adicionar', async (req, res) => {
  try {
    const { idUsuario, idProduto, quantidade = 1 } = req.body;
    if (!idUsuario || !idProduto) {
      return res.status(400).json({ mensagem: 'Informe usuário e produto.' });
    }

    await pool.query(
      `INSERT INTO carrinho_itens (id_usuario, id_produto, quantidade)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantidade = quantidade + VALUES(quantidade)`,
      [idUsuario, idProduto, quantidade]
    );

    res.status(201).json({ mensagem: 'Produto adicionado ao carrinho.', ...(await listarCarrinho(idUsuario)) });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao adicionar produto.' });
  }
});

router.put('/atualizar', async (req, res) => {
  try {
    const { idItem, quantidade } = req.body;
    if (!idItem || quantidade < 1) {
      return res.status(400).json({ mensagem: 'Informe item e quantidade válida.' });
    }
    await pool.query('UPDATE carrinho_itens SET quantidade = ? WHERE id_item = ?', [quantidade, idItem]);
    res.json({ mensagem: 'Quantidade atualizada.' });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao atualizar carrinho.' });
  }
});

router.delete('/remover/:idItem', async (req, res) => {
  try {
    await pool.query('DELETE FROM carrinho_itens WHERE id_item = ?', [req.params.idItem]);
    res.json({ mensagem: 'Item removido.' });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao remover item.' });
  }
});

module.exports = router;

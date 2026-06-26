const express = require('express');
const router = express.Router();
const { pool } = require('../db');

function mapProduto(produto) {
  const categoria = String(produto.nome_categoria || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return {
    id: produto.id_produto,
    name: produto.nome_produto,
    description: produto.descricao,
    price: Number(produto.preco),
    oldPrice: produto.preco_antigo === null ? null : Number(produto.preco_antigo),
    estoque: produto.estoque,
    image: produto.imagem,
    category: categoria,
    idCategoria: produto.id_categoria,
  };
}

const baseSelect = `
  SELECT p.*, c.nome_categoria
  FROM produtos p
  LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
`;

router.get('/', async (req, res) => {
  try {
    const [produtos] = await pool.query(`${baseSelect} ORDER BY p.id_categoria, p.nome_produto`);
    res.json(produtos.map(mapProduto));
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao listar produtos.' });
  }
});

router.get('/promocoes/listar', async (req, res) => {
  try {
    const [produtos] = await pool.query(`${baseSelect} WHERE p.preco_antigo IS NOT NULL ORDER BY p.nome_produto`);
    res.json(produtos.map(mapProduto));
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao listar promoções.' });
  }
});

router.get('/categoria/:idCategoria', async (req, res) => {
  try {
    const [produtos] = await pool.query(`${baseSelect} WHERE p.id_categoria = ? ORDER BY p.nome_produto`, [req.params.idCategoria]);
    res.json(produtos.map(mapProduto));
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao listar produtos da categoria.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [produtos] = await pool.query(`${baseSelect} WHERE p.id_produto = ?`, [req.params.id]);
    if (produtos.length === 0) {
      return res.status(404).json({ mensagem: 'Produto não encontrado.' });
    }
    res.json(mapProduto(produtos[0]));
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao buscar produto.' });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { pool } = require('../db');

router.get('/:idUsuario', async (req, res) => {
  try {
    const [enderecos] = await pool.query('SELECT * FROM enderecos WHERE id_usuario = ? ORDER BY data_cadastro DESC', [req.params.idUsuario]);
    res.json(enderecos);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao listar endereços.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { idUsuario, apelido, rua, numero, complemento, bairro, cidade, estado, cep } = req.body;
    if (!idUsuario || !apelido || !rua || !numero || !bairro || !cidade || !estado || !cep) {
      return res.status(400).json({ mensagem: 'Preencha os dados obrigatórios do endereço.' });
    }

    const [resultado] = await pool.query(
      `INSERT INTO enderecos (id_usuario, apelido, rua, numero, complemento, bairro, cidade, estado, cep)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [idUsuario, apelido, rua, numero, complemento || '', bairro, cidade, String(estado).toUpperCase(), cep]
    );

    res.status(201).json({ mensagem: 'Endereço cadastrado.', idEndereco: resultado.insertId });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao cadastrar endereço.' });
  }
});

router.delete('/:idEndereco', async (req, res) => {
  try {
    await pool.query('DELETE FROM enderecos WHERE id_endereco = ?', [req.params.idEndereco]);
    res.json({ mensagem: 'Endereço removido.' });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao remover endereço.' });
  }
});

module.exports = router;

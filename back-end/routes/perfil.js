const express = require('express');
const router = express.Router();
const { pool } = require('../db');

router.get('/:idUsuario', async (req, res) => {
  try {
    const [usuarios] = await pool.query('SELECT id_usuario, nome, email FROM usuarios WHERE id_usuario = ?', [req.params.idUsuario]);
    if (usuarios.length === 0) {
      return res.status(404).json({ mensagem: 'Usuário não encontrado.' });
    }

    const [enderecos] = await pool.query('SELECT * FROM enderecos WHERE id_usuario = ? ORDER BY data_cadastro DESC', [req.params.idUsuario]);

    res.json({
      id: usuarios[0].id_usuario,
      nome: usuarios[0].nome,
      email: usuarios[0].email,
      enderecos,
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao buscar perfil.' });
  }
});

router.put('/:idUsuario', async (req, res) => {
  try {
    const { nome, email } = req.body;
    if (!nome && !email) {
      return res.status(400).json({ mensagem: 'Informe nome ou e-mail para atualizar.' });
    }

    const campos = [];
    const valores = [];
    if (nome) { campos.push('nome = ?'); valores.push(nome.trim()); }
    if (email) { campos.push('email = ?'); valores.push(email.trim().toLowerCase()); }
    valores.push(req.params.idUsuario);

    await pool.query(`UPDATE usuarios SET ${campos.join(', ')} WHERE id_usuario = ?`, valores);
    res.json({ mensagem: 'Perfil atualizado.' });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao atualizar perfil.' });
  }
});

module.exports = router;

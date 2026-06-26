const express = require('express');
const router = express.Router();
const { pool } = require('../db');

router.get('/:idUsuario', async (req, res) => {
  try {
    const [mensagens] = await pool.query(
      'SELECT id_mensagem, remetente, mensagem, data_mensagem FROM chat_mensagens WHERE id_usuario = ? ORDER BY data_mensagem ASC, id_mensagem ASC',
      [req.params.idUsuario]
    );

    if (mensagens.length === 0) {
      return res.json([
        { id_mensagem: 0, remetente: 'loja', mensagem: 'Olá! Como podemos ajudar?', data_mensagem: new Date() },
      ]);
    }

    res.json(mensagens);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao carregar chat.' });
  }
});

router.post('/enviar', async (req, res) => {
  try {
    const { idUsuario, mensagem } = req.body;
    if (!idUsuario || !mensagem) {
      return res.status(400).json({ mensagem: 'Informe usuário e mensagem.' });
    }

    await pool.query('INSERT INTO chat_mensagens (id_usuario, remetente, mensagem) VALUES (?, ?, ?)', [idUsuario, 'usuario', mensagem]);
    await pool.query(
      'INSERT INTO chat_mensagens (id_usuario, remetente, mensagem) VALUES (?, ?, ?)',
      [idUsuario, 'loja', 'Recebemos sua mensagem! Em breve nossa equipe responde.']
    );

    const [mensagens] = await pool.query(
      'SELECT id_mensagem, remetente, mensagem, data_mensagem FROM chat_mensagens WHERE id_usuario = ? ORDER BY data_mensagem ASC, id_mensagem ASC',
      [idUsuario]
    );

    res.status(201).json({ mensagem: 'Mensagem enviada.', mensagens });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao enviar mensagem.' });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const { pool } = require('../db');

function limparUsuario(usuario) {
  if (!usuario) return null;
  return {
    id: usuario.id_usuario,
    nome: usuario.nome,
    email: usuario.email,
  };
}

router.post('/cadastro', async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ mensagem: 'Preencha nome, e-mail e senha.' });
    }

    const [existentes] = await pool.query('SELECT id_usuario FROM usuarios WHERE email = ?', [email]);
    if (existentes.length > 0) {
      return res.status(409).json({ mensagem: 'Esse e-mail já está cadastrado.' });
    }

    await pool.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', [nome.trim(), email.trim().toLowerCase(), senha]);

    res.status(201).json({ mensagem: 'Usuário cadastrado com sucesso.' });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao cadastrar usuário.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ mensagem: 'Digite e-mail e senha.' });
    }

    const [usuarios] = await pool.query('SELECT * FROM usuarios WHERE email = ? AND senha = ?', [email.trim().toLowerCase(), senha]);

    if (usuarios.length === 0) {
      return res.status(401).json({ mensagem: 'E-mail ou senha incorretos.' });
    }

    res.json({ mensagem: 'Login realizado com sucesso.', usuario: limparUsuario(usuarios[0]) });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao fazer login.' });
  }
});

router.post('/recuperar', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ mensagem: 'Informe o e-mail.' });
    }

    const [usuarios] = await pool.query('SELECT id_usuario FROM usuarios WHERE email = ?', [email.trim().toLowerCase()]);
    if (usuarios.length === 0) {
      return res.status(404).json({ mensagem: 'E-mail não encontrado.' });
    }

    const codigo = String(Math.floor(100000 + Math.random() * 900000));
    await pool.query('UPDATE usuarios SET reset_codigo = ?, reset_expira = DATE_ADD(NOW(), INTERVAL 15 MINUTE) WHERE email = ?', [codigo, email.trim().toLowerCase()]);

    res.json({
      mensagem: 'Código de recuperação gerado com sucesso.',
      codigo,
      observacao: 'Em um app real esse código seria enviado por e-mail. Para o projeto, ele aparece na resposta da API.',
    });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao gerar código.' });
  }
});

router.post('/verificar-codigo', async (req, res) => {
  try {
    const { email, codigo } = req.body;
    if (!email || !codigo) {
      return res.status(400).json({ mensagem: 'Informe e-mail e código.' });
    }

    const [usuarios] = await pool.query(
      'SELECT id_usuario FROM usuarios WHERE email = ? AND reset_codigo = ? AND reset_expira > NOW()',
      [email.trim().toLowerCase(), codigo]
    );

    if (usuarios.length === 0) {
      return res.status(400).json({ mensagem: 'Código inválido ou expirado.' });
    }

    res.json({ mensagem: 'Código confirmado.' });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao verificar código.' });
  }
});

router.post('/redefinir-senha', async (req, res) => {
  try {
    const { email, codigo, novaSenha } = req.body;
    if (!email || !codigo || !novaSenha) {
      return res.status(400).json({ mensagem: 'Informe e-mail, código e nova senha.' });
    }

    const [resultado] = await pool.query(
      'UPDATE usuarios SET senha = ?, reset_codigo = NULL, reset_expira = NULL WHERE email = ? AND reset_codigo = ? AND reset_expira > NOW()',
      [novaSenha, email.trim().toLowerCase(), codigo]
    );

    if (resultado.affectedRows === 0) {
      return res.status(400).json({ mensagem: 'Não foi possível redefinir. Código inválido ou expirado.' });
    }

    res.json({ mensagem: 'Senha redefinida com sucesso.' });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao redefinir senha.' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [usuarios] = await pool.query('SELECT id_usuario, nome, email FROM usuarios WHERE id_usuario = ?', [req.params.id]);
    if (usuarios.length === 0) {
      return res.status(404).json({ mensagem: 'Usuário não encontrado.' });
    }
    res.json(limparUsuario(usuarios[0]));
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao buscar usuário.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    const campos = [];
    const valores = [];

    if (nome) { campos.push('nome = ?'); valores.push(nome.trim()); }
    if (email) { campos.push('email = ?'); valores.push(email.trim().toLowerCase()); }
    if (senha) { campos.push('senha = ?'); valores.push(senha); }

    if (campos.length === 0) {
      return res.status(400).json({ mensagem: 'Nenhum dado para atualizar.' });
    }

    valores.push(req.params.id);
    await pool.query(`UPDATE usuarios SET ${campos.join(', ')} WHERE id_usuario = ?`, valores);

    const [usuarios] = await pool.query('SELECT id_usuario, nome, email FROM usuarios WHERE id_usuario = ?', [req.params.id]);
    res.json({ mensagem: 'Perfil atualizado com sucesso.', usuario: limparUsuario(usuarios[0]) });
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ mensagem: 'Erro ao atualizar usuário.' });
  }
});

module.exports = router;

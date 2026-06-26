const express = require('express');
const cors = require('cors');
const { initDatabase } = require('./db');

const usuariosRoutes = require('./routes/usuarios');
const produtosRoutes = require('./routes/produtos');
const carrinhoRoutes = require('./routes/carrinho');
const pedidosRoutes = require('./routes/pedidos');
const chatRoutes = require('./routes/chat');
const pagamentosRoutes = require('./routes/pagamentos');
const perfilRoutes = require('./routes/perfil');
const enderecosRoutes = require('./routes/enderecos');

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensagem: 'API MC Closet funcionando' });
});

app.use('/usuarios', usuariosRoutes);
app.use('/produtos', produtosRoutes);
app.use('/carrinho', carrinhoRoutes);
app.use('/pedidos', pedidosRoutes);
app.use('/chat', chatRoutes);
app.use('/pagamentos', pagamentosRoutes);
app.use('/perfil', perfilRoutes);
app.use('/enderecos', enderecosRoutes);

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
      console.log('Banco conectado e tabelas verificadas!');
    });
  })
  .catch((erro) => {
    console.error('Erro ao iniciar API:', erro);
    process.exit(1);
  });

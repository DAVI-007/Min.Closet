const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root@12345',
  database: process.env.DB_NAME || 'min_closet',
};

const pool = mysql.createPool({
  ...dbConfig,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});


async function ensureColumn(table, column, definition) {
  const [rows] = await pool.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [dbConfig.database, table, column]
  );

  if (rows.length === 0) {
    await pool.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

async function initDatabase() {
  const admin = await mysql.createConnection({
    host: dbConfig.host,
    user: dbConfig.user,
    password: dbConfig.password,
    multipleStatements: true,
  });

  await admin.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await admin.end();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id_usuario INT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(100) NOT NULL,
      email VARCHAR(100) NOT NULL UNIQUE,
      senha VARCHAR(255) NOT NULL,
      reset_codigo VARCHAR(6),
      reset_expira DATETIME,
      data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS categorias (
      id_categoria INT AUTO_INCREMENT PRIMARY KEY,
      nome_categoria VARCHAR(50) NOT NULL UNIQUE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS produtos (
      id_produto INT AUTO_INCREMENT PRIMARY KEY,
      nome_produto VARCHAR(100) NOT NULL,
      descricao TEXT,
      preco DECIMAL(10,2) NOT NULL,
      preco_antigo DECIMAL(10,2),
      estoque INT DEFAULT 0,
      imagem VARCHAR(255),
      id_categoria INT,
      FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS carrinho_itens (
      id_item INT AUTO_INCREMENT PRIMARY KEY,
      id_usuario INT NOT NULL,
      id_produto INT NOT NULL,
      quantidade INT NOT NULL DEFAULT 1,
      data_adicionado DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY unico_usuario_produto (id_usuario, id_produto),
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
      FOREIGN KEY (id_produto) REFERENCES produtos(id_produto) ON DELETE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS pedidos (
      id_pedido INT AUTO_INCREMENT PRIMARY KEY,
      id_usuario INT NOT NULL,
      total DECIMAL(10,2) NOT NULL DEFAULT 0,
      forma_pagamento VARCHAR(50) NOT NULL,
      status VARCHAR(50) NOT NULL DEFAULT 'CONFIRMADO',
      data_pedido DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS pedido_itens (
      id_item INT AUTO_INCREMENT PRIMARY KEY,
      id_pedido INT NOT NULL,
      id_produto INT NOT NULL,
      quantidade INT NOT NULL,
      preco_unitario DECIMAL(10,2) NOT NULL,
      FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
      FOREIGN KEY (id_produto) REFERENCES produtos(id_produto) ON DELETE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS pagamentos (
      id_pagamento INT AUTO_INCREMENT PRIMARY KEY,
      id_pedido INT NOT NULL,
      forma_pagamento VARCHAR(50) NOT NULL,
      valor DECIMAL(10,2) NOT NULL,
      status VARCHAR(50) NOT NULL DEFAULT 'APROVADO',
      data_pagamento DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido) ON DELETE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS enderecos (
      id_endereco INT AUTO_INCREMENT PRIMARY KEY,
      id_usuario INT NOT NULL,
      apelido VARCHAR(50) NOT NULL,
      rua VARCHAR(120) NOT NULL,
      numero VARCHAR(20) NOT NULL,
      complemento VARCHAR(120),
      bairro VARCHAR(80) NOT NULL,
      cidade VARCHAR(80) NOT NULL,
      estado VARCHAR(2) NOT NULL,
      cep VARCHAR(12) NOT NULL,
      data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS chat_mensagens (
      id_mensagem INT AUTO_INCREMENT PRIMARY KEY,
      id_usuario INT NOT NULL,
      remetente ENUM('usuario', 'loja') NOT NULL,
      mensagem TEXT NOT NULL,
      data_mensagem DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
    )
  `);

  await ensureColumn('usuarios', 'reset_codigo', 'VARCHAR(6)');
  await ensureColumn('usuarios', 'reset_expira', 'DATETIME');
  await ensureColumn('produtos', 'preco_antigo', 'DECIMAL(10,2) NULL AFTER preco');

  await seedDatabase();
}

async function seedDatabase() {
  await pool.query(`
    INSERT IGNORE INTO categorias (id_categoria, nome_categoria) VALUES
    (1, 'Blusas'),
    (2, 'Vestidos'),
    (3, 'Calças')
  `);

  const produtos = [
    ['Blusa Florida', 'Blusa leve com estampa florida.', 120.00, null, 12, 'blusa_florida.png', 1],
    ['Blusa Rosa Encanto', 'Blusa rosa/lilás confortável para o dia a dia.', 135.00, null, 10, 'blusa_lilas.png', 1],
    ['Vestido Florido', 'Vestido leve e confortável.', 90.00, 150.00, 10, 'vestido_florido.png', 2],
    ['Vestido Lilás', 'Vestido elegante para eventos.', 105.00, 180.00, 8, 'vestido_lilas.png', 2],
    ['Calça Jeans Skinny', 'Calça jeans skinny moderna.', 70.00, null, 15, 'calca_jeans_shinny.png', 3],
    ['Calça Jeans Destroyed', 'Calça jeans destroyed estilosa.', 90.00, null, 11, 'calca_jeans_destroyed.png', 3],
  ];

  for (const produto of produtos) {
    const [nome, descricao, preco, precoAntigo, estoque, imagem, idCategoria] = produto;
    const [existentes] = await pool.query('SELECT id_produto FROM produtos WHERE nome_produto = ? LIMIT 1', [nome]);

    if (existentes.length === 0) {
      await pool.query(
        `INSERT INTO produtos (nome_produto, descricao, preco, preco_antigo, estoque, imagem, id_categoria)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [nome, descricao, preco, precoAntigo, estoque, imagem, idCategoria]
      );
    } else {
      await pool.query(
        `UPDATE produtos
         SET descricao = ?, preco = ?, preco_antigo = ?, estoque = ?, imagem = ?, id_categoria = ?
         WHERE id_produto = ?`,
        [descricao, preco, precoAntigo, estoque, imagem, idCategoria, existentes[0].id_produto]
      );
    }
  }
}

module.exports = { pool, initDatabase };

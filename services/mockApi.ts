import type { CartItem } from '@/constants/cart';
import type { Product } from '@/constants/products';
import type { Usuario } from '@/services/session';

type ApiOptions = Omit<RequestInit, 'body'> & {
  body?: BodyInit | object | null;
};

type LocalUser = Usuario & { senha: string };

type LocalAddress = {
  id_endereco: number;
  id_usuario: number;
  apelido: string;
  rua: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
};

type LocalMessage = {
  id_mensagem: number;
  id_usuario: number;
  remetente: 'usuario' | 'loja';
  mensagem: string;
};

type LocalCartItem = CartItem & { idUsuario: number };

type LocalOrder = {
  idPedido: number;
  idUsuario: number;
  cliente: string;
  total: number;
  formaPagamento: string;
  status: string;
  itens: { nome: string; quantidade: number; preco: number }[];
};

const produtosLocais: Product[] = [
  { id: 1, name: 'Blusa Florida', description: 'Blusa leve com estampa florida.', price: 120, oldPrice: null, estoque: 12, image: 'blusa_florida.png', category: 'blusas', idCategoria: 1 },
  { id: 2, name: 'Blusa Rosa Encanto', description: 'Blusa rosa/lilás confortável para o dia a dia.', price: 135, oldPrice: null, estoque: 10, image: 'blusa_lilas.png', category: 'blusas', idCategoria: 1 },
  { id: 3, name: 'Vestido Florido', description: 'Vestido leve e confortável.', price: 90, oldPrice: 150, estoque: 10, image: 'vestido_florido.png', category: 'vestidos', idCategoria: 2 },
  { id: 4, name: 'Vestido Lilás', description: 'Vestido elegante para eventos.', price: 105, oldPrice: 180, estoque: 8, image: 'vestido_lilas.png', category: 'vestidos', idCategoria: 2 },
  { id: 5, name: 'Calça Jeans Skinny', description: 'Calça jeans skinny moderna.', price: 70, oldPrice: null, estoque: 15, image: 'calca_jeans_shinny.png', category: 'calcas', idCategoria: 3 },
  { id: 6, name: 'Calça Jeans Destroyed', description: 'Calça jeans destroyed estilosa.', price: 90, oldPrice: null, estoque: 11, image: 'calca_jeans_destroyed.png', category: 'calcas', idCategoria: 3 },
];

const usuariosLocais: LocalUser[] = [
  { id: 1, nome: 'Usuário Teste', email: 'teste@mincloset.com', senha: '123456' },
];

let nextUserId = 2;
let nextCartItemId = 1;
let nextAddressId = 1;
let nextMessageId = 1;
let nextOrderId = 1;

const carrinhoLocal: LocalCartItem[] = [];
const enderecosLocais: LocalAddress[] = [];
const mensagensLocais: LocalMessage[] = [];
const pedidosLocais: LocalOrder[] = [];
const codigosRecuperacao: Record<string, string> = {};

function pause() {
  return new Promise((resolve) => setTimeout(resolve, 250));
}

function getMethod(options: ApiOptions) {
  return String(options.method || 'GET').toUpperCase();
}

function getBody(options: ApiOptions) {
  const body = options.body;
  if (!body) return {} as Record<string, any>;

  if (typeof body === 'string') {
    try {
      return JSON.parse(body) as Record<string, any>;
    } catch {
      return {} as Record<string, any>;
    }
  }

  if (typeof body === 'object' && !(typeof FormData !== 'undefined' && body instanceof FormData)) {
    return body as Record<string, any>;
  }

  return {} as Record<string, any>;
}

function usuarioPublico(usuario: LocalUser): Usuario {
  return { id: usuario.id, nome: usuario.nome, email: usuario.email };
}

function calcularCarrinho(idUsuario: number) {
  const items = carrinhoLocal.filter((item) => item.idUsuario === idUsuario);
  const total = items.reduce((soma, item) => soma + item.subtotal, 0);
  return { items: items.map(({ idUsuario, ...item }) => item), total };
}

function normalizarFormaPagamento(forma: string) {
  const nomes: Record<string, string> = {
    pix: 'Pix',
    cartao: 'Cartão de crédito / débito',
    carteira: 'Carteira digital',
  };

  return nomes[forma] || forma;
}

function erroLocal(mensagem: string): never {
  throw new Error(mensagem);
}

export async function mockApiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  await pause();

  const method = getMethod(options);
  const body = getBody(options);

  if (path === '/usuarios/cadastro' && method === 'POST') {
    const nome = String(body.nome || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const senha = String(body.senha || '');

    if (!nome || !email || !senha) erroLocal('Preencha nome, e-mail e senha.');

    const existente = usuariosLocais.find((usuario) => usuario.email === email);
    if (!existente) {
      usuariosLocais.push({ id: nextUserId++, nome, email, senha });
    }

    return { mensagem: 'Usuário cadastrado no modo local.' } as T;
  }

  if (path === '/usuarios/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const senha = String(body.senha || '');

    if (!email || !senha) erroLocal('Digite e-mail e senha.');

    let usuario = usuariosLocais.find((item) => item.email === email && item.senha === senha);

    if (!usuario) {
      usuario = { id: nextUserId++, nome: email.split('@')[0] || 'Cliente Min Closet', email, senha };
      usuariosLocais.push(usuario);
    }

    return { mensagem: 'Login realizado no modo local.', usuario: usuarioPublico(usuario) } as T;
  }

  if (path === '/usuarios/recuperar' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    if (!email) erroLocal('Informe o e-mail.');
    codigosRecuperacao[email] = '123456';
    return { mensagem: 'Código gerado no modo local.', codigo: '123456' } as T;
  }

  if (path === '/usuarios/verificar-codigo' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const codigo = String(body.codigo || '').trim();
    if (!email || !codigo) erroLocal('Informe e-mail e código.');
    if ((codigosRecuperacao[email] || '123456') !== codigo) erroLocal('Código inválido. Use 123456 no modo local.');
    return { mensagem: 'Código confirmado.' } as T;
  }

  if (path === '/usuarios/redefinir-senha' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const codigo = String(body.codigo || '').trim();
    const novaSenha = String(body.novaSenha || '');
    if (!email || !codigo || !novaSenha) erroLocal('Informe e-mail, código e nova senha.');
    if ((codigosRecuperacao[email] || '123456') !== codigo) erroLocal('Código inválido.');

    let usuario = usuariosLocais.find((item) => item.email === email);
    if (!usuario) {
      usuario = { id: nextUserId++, nome: email.split('@')[0] || 'Cliente Min Closet', email, senha: novaSenha };
      usuariosLocais.push(usuario);
    } else {
      usuario.senha = novaSenha;
    }

    delete codigosRecuperacao[email];
    return { mensagem: 'Senha redefinida no modo local.' } as T;
  }

  if (path === '/produtos' && method === 'GET') {
    return produtosLocais as T;
  }

  if (path === '/produtos/promocoes/listar' && method === 'GET') {
    return produtosLocais.filter((produto) => produto.oldPrice) as T;
  }

  const categoriaMatch = path.match(/^\/produtos\/categoria\/(\d+)$/);
  if (categoriaMatch && method === 'GET') {
    const idCategoria = Number(categoriaMatch[1]);
    return produtosLocais.filter((produto) => produto.idCategoria === idCategoria) as T;
  }

  const produtoMatch = path.match(/^\/produtos\/(\d+)$/);
  if (produtoMatch && method === 'GET') {
    const produto = produtosLocais.find((item) => item.id === Number(produtoMatch[1]));
    if (!produto) erroLocal('Produto não encontrado.');
    return produto as T;
  }

  const carrinhoMatch = path.match(/^\/carrinho\/(\d+)$/);
  if (carrinhoMatch && method === 'GET') {
    return calcularCarrinho(Number(carrinhoMatch[1])) as T;
  }

  if (path === '/carrinho/adicionar' && method === 'POST') {
    const idUsuario = Number(body.idUsuario);
    const idProduto = Number(body.idProduto);
    const quantidade = Number(body.quantidade || 1);
    const produto = produtosLocais.find((item) => item.id === idProduto);

    if (!idUsuario || !produto) erroLocal('Informe usuário e produto.');

    const existente = carrinhoLocal.find((item) => item.idUsuario === idUsuario && item.id === idProduto);
    if (existente) {
      existente.quantity += quantidade;
      existente.subtotal = existente.price * existente.quantity;
    } else {
      carrinhoLocal.push({
        ...produto,
        idUsuario,
        idItem: nextCartItemId++,
        quantity: quantidade,
        subtotal: produto.price * quantidade,
      } as LocalCartItem);
    }

    return { mensagem: 'Produto adicionado ao carrinho.', ...calcularCarrinho(idUsuario) } as T;
  }

  const removerCarrinhoMatch = path.match(/^\/carrinho\/remover\/(\d+)$/);
  if (removerCarrinhoMatch && method === 'DELETE') {
    const index = carrinhoLocal.findIndex((item) => item.idItem === Number(removerCarrinhoMatch[1]));
    if (index >= 0) carrinhoLocal.splice(index, 1);
    return { mensagem: 'Item removido.' } as T;
  }

  if (path === '/pedidos' && method === 'POST') {
    const idUsuario = Number(body.idUsuario);
    const formaPagamento = String(body.formaPagamento || 'pix');
    const usuario = usuariosLocais.find((item) => item.id === idUsuario);
    const carrinho = calcularCarrinho(idUsuario);

    if (!idUsuario) erroLocal('Informe usuário e forma de pagamento.');
    if (carrinho.items.length === 0) erroLocal('Carrinho vazio.');

    const pedido: LocalOrder = {
      idPedido: nextOrderId++,
      idUsuario,
      cliente: usuario?.nome || 'Cliente',
      total: carrinho.total,
      formaPagamento: normalizarFormaPagamento(formaPagamento),
      status: 'CONFIRMADO',
      itens: carrinho.items.map((item) => ({ nome: item.name, quantidade: item.quantity, preco: item.price })),
    };

    pedidosLocais.unshift(pedido);

    for (let index = carrinhoLocal.length - 1; index >= 0; index -= 1) {
      if (carrinhoLocal[index].idUsuario === idUsuario) {
        carrinhoLocal.splice(index, 1);
      }
    }

    return { mensagem: 'Pedido confirmado com sucesso.', idPedido: pedido.idPedido, total: pedido.total } as T;
  }

  const pedidosMatch = path.match(/^\/pedidos\/(\d+)$/);
  if (pedidosMatch && method === 'GET') {
    const idUsuario = Number(pedidosMatch[1]);
    return pedidosLocais.filter((pedido) => pedido.idUsuario === idUsuario) as T;
  }

  const perfilMatch = path.match(/^\/perfil\/(\d+)$/);
  if (perfilMatch && method === 'GET') {
    const usuario = usuariosLocais.find((item) => item.id === Number(perfilMatch[1]));
    if (!usuario) erroLocal('Usuário não encontrado.');
    return usuarioPublico(usuario) as T;
  }

  const enderecosMatch = path.match(/^\/enderecos\/(\d+)$/);
  if (enderecosMatch && method === 'GET') {
    const idUsuario = Number(enderecosMatch[1]);
    return enderecosLocais.filter((endereco) => endereco.id_usuario === idUsuario) as T;
  }

  if (path === '/enderecos' && method === 'POST') {
    const idUsuario = Number(body.idUsuario);
    const endereco: LocalAddress = {
      id_endereco: nextAddressId++,
      id_usuario: idUsuario,
      apelido: String(body.apelido || 'Casa'),
      rua: String(body.rua || ''),
      numero: String(body.numero || ''),
      complemento: String(body.complemento || ''),
      bairro: String(body.bairro || ''),
      cidade: String(body.cidade || ''),
      estado: String(body.estado || '').toUpperCase(),
      cep: String(body.cep || ''),
    };

    if (!idUsuario || !endereco.rua || !endereco.numero || !endereco.bairro || !endereco.cidade || !endereco.estado || !endereco.cep) {
      erroLocal('Preencha os dados obrigatórios do endereço.');
    }

    enderecosLocais.unshift(endereco);
    return { mensagem: 'Endereço cadastrado.', idEndereco: endereco.id_endereco } as T;
  }

  const removerEnderecoMatch = path.match(/^\/enderecos\/(\d+)$/);
  if (removerEnderecoMatch && method === 'DELETE') {
    const index = enderecosLocais.findIndex((endereco) => endereco.id_endereco === Number(removerEnderecoMatch[1]));
    if (index >= 0) enderecosLocais.splice(index, 1);
    return { mensagem: 'Endereço removido.' } as T;
  }

  const chatMatch = path.match(/^\/chat\/(\d+)$/);
  if (chatMatch && method === 'GET') {
    const idUsuario = Number(chatMatch[1]);
    const mensagens = mensagensLocais.filter((mensagem) => mensagem.id_usuario === idUsuario);
    if (mensagens.length === 0) {
      return [{ id_mensagem: 0, remetente: 'loja', mensagem: 'Olá! Como podemos ajudar?' }] as T;
    }
    return mensagens as T;
  }

  if (path === '/chat/enviar' && method === 'POST') {
    const idUsuario = Number(body.idUsuario);
    const mensagem = String(body.mensagem || '').trim();
    if (!idUsuario || !mensagem) erroLocal('Informe usuário e mensagem.');

    mensagensLocais.push({ id_mensagem: nextMessageId++, id_usuario: idUsuario, remetente: 'usuario', mensagem });
    mensagensLocais.push({ id_mensagem: nextMessageId++, id_usuario: idUsuario, remetente: 'loja', mensagem: 'Recebemos sua mensagem! Em breve nossa equipe responde.' });

    return {
      mensagem: 'Mensagem enviada.',
      mensagens: mensagensLocais.filter((item) => item.id_usuario === idUsuario),
    } as T;
  }

  return {} as T;
}

import type { CartItem } from '@/constants/cart';
import type { Product } from '@/constants/products';
import type { Usuario } from '@/services/session';

export type CartResponse = {
  items: CartItem[];
  total: number;
};

export type LocalOrder = {
  idPedido: number;
  idUsuario: number;
  cliente: string;
  total: number;
  formaPagamento: string;
  status: string;
  itens: { nome: string; quantidade: number; preco: number }[];
};

const carrinhosLocais: Record<number, CartItem[]> = {};
const pedidosLocais: Record<number, LocalOrder[]> = {};

let nextLocalCartItemId = -1;
let nextLocalOrderId = 9001;

function normalizarQuantidade(quantidade?: number) {
  const valor = Number(quantidade || 1);
  return Number.isFinite(valor) && valor > 0 ? valor : 1;
}

function clonarItem(item: CartItem): CartItem {
  return {
    ...item,
    price: Number(item.price || 0),
    oldPrice: item.oldPrice === undefined || item.oldPrice === null ? null : Number(item.oldPrice),
    quantity: normalizarQuantidade(item.quantity),
    subtotal: Number(item.subtotal || Number(item.price || 0) * normalizarQuantidade(item.quantity)),
  };
}

function calcularTotal(items: CartItem[]) {
  return items.reduce((soma, item) => soma + Number(item.subtotal || 0), 0);
}

export function getLocalCart(idUsuario?: number | null): CartResponse {
  if (!idUsuario) {
    return { items: [], total: 0 };
  }

  const items = (carrinhosLocais[idUsuario] || []).map(clonarItem);
  return { items, total: calcularTotal(items) };
}

export function addProductToLocalCart(idUsuario: number, product: Product, quantidade = 1): CartResponse {
  const qtd = normalizarQuantidade(quantidade);
  const carrinho = carrinhosLocais[idUsuario] || [];
  carrinhosLocais[idUsuario] = carrinho;

  const existente = carrinho.find((item) => item.id === product.id);

  if (existente) {
    existente.quantity += qtd;
    existente.subtotal = Number(existente.price || 0) * existente.quantity;
  } else {
    carrinho.unshift({
      ...product,
      idItem: nextLocalCartItemId--,
      quantity: qtd,
      subtotal: Number(product.price || 0) * qtd,
    });
  }

  return getLocalCart(idUsuario);
}

export function saveApiCartLocally(idUsuario: number, apiItems?: CartItem[]) {
  if (!idUsuario || !apiItems || apiItems.length === 0) {
    return getLocalCart(idUsuario);
  }

  carrinhosLocais[idUsuario] = apiItems.map(clonarItem);
  return getLocalCart(idUsuario);
}

export function mergeCartItems(apiItems: CartItem[] = [], localItems: CartItem[] = []): CartResponse {
  const mapa = new Map<number, CartItem>();

  for (const item of apiItems) {
    const normalizado = clonarItem(item);
    mapa.set(normalizado.id, normalizado);
  }

  for (const item of localItems) {
    const normalizado = clonarItem(item);
    const existente = mapa.get(normalizado.id);

    if (!existente) {
      mapa.set(normalizado.id, normalizado);
      continue;
    }

    const quantity = Math.max(existente.quantity, normalizado.quantity);
    mapa.set(normalizado.id, {
      ...existente,
      quantity,
      subtotal: Number(existente.price || normalizado.price || 0) * quantity,
    });
  }

  const items = Array.from(mapa.values());
  return { items, total: calcularTotal(items) };
}

export function removeProductFromLocalCart(idUsuario: number, idProduto: number) {
  const carrinho = carrinhosLocais[idUsuario] || [];
  carrinhosLocais[idUsuario] = carrinho.filter((item) => item.id !== idProduto);
  return getLocalCart(idUsuario);
}

export function clearLocalCart(idUsuario: number) {
  carrinhosLocais[idUsuario] = [];
  return getLocalCart(idUsuario);
}

function nomeFormaPagamento(formaPagamento: string) {
  const nomes: Record<string, string> = {
    pix: 'Pix',
    cartao: 'Cartão de crédito / débito',
    carteira: 'Carteira digital',
  };

  return nomes[formaPagamento] || formaPagamento;
}

export function createLocalOrderFromCart(usuario: Usuario, formaPagamento: string): LocalOrder {
  const carrinho = getLocalCart(usuario.id);

  if (carrinho.items.length === 0) {
    throw new Error('Carrinho vazio.');
  }

  const pedido: LocalOrder = {
    idPedido: nextLocalOrderId++,
    idUsuario: usuario.id,
    cliente: usuario.nome,
    total: carrinho.total,
    formaPagamento: nomeFormaPagamento(formaPagamento),
    status: 'CONFIRMADO',
    itens: carrinho.items.map((item) => ({
      nome: item.name,
      quantidade: item.quantity,
      preco: item.price,
    })),
  };

  pedidosLocais[usuario.id] = [pedido, ...(pedidosLocais[usuario.id] || [])];
  clearLocalCart(usuario.id);
  return pedido;
}

export function getLocalOrders(idUsuario?: number | null) {
  if (!idUsuario) {
    return [];
  }

  return [...(pedidosLocais[idUsuario] || [])];
}

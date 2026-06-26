import type { Product } from './products';

export type CartItem = Product & {
  idItem: number;
  quantity: number;
  subtotal: number;
};

export function money(value: number) {
  return Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export type Category = 'blusas' | 'vestidos' | 'calcas';

export type Product = {
  id: number;
  name: string;
  description?: string;
  price: number;
  oldPrice?: number | null;
  category: Category;
  idCategoria?: number;
  estoque?: number;
  image?: string | null;
};

export const CATEGORY_IDS: Record<Category, number> = {
  blusas: 1,
  vestidos: 2,
  calcas: 3,
};

const productImages: Record<string, number> = {
  'blusa_florida.png': require('../assets/images/produtos/blusa_florida.png'),
  'blusa_lilas.png': require('../assets/images/produtos/blusa_lilas.png'),
  'vestido_florido.png': require('../assets/images/produtos/vestido_florido.png'),
  'vestido_lilas.png': require('../assets/images/produtos/vestido_lilas.png'),
  'calca_jeans_shinny.png': require('../assets/images/produtos/calca_jeans_shinny.png'),
  'calca_jeans_destroyed.png': require('../assets/images/produtos/calca_jeans_destroyed.png'),
};

export function getProductImage(image?: string | null) {
  if (image && productImages[image]) {
    return productImages[image];
  }

  return require('../assets/images/logo.png');
}

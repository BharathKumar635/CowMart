import Medicine from '../models/Medicine.js';
import MilkProduct from '../models/MilkProduct.js';
import Product from '../models/Product.js';

export const CATALOG_CATEGORIES = ['medicine', 'product', 'milk-product'];

export function getCatalogModel(category) {
  if (category === 'medicine') return Medicine;
  if (category === 'product') return Product;
  if (category === 'milk-product') return MilkProduct;
  return null;
}

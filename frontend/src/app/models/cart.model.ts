import { Product } from './product.model';

/** Ítem almacenado en el carrito del navegador */
export interface CartItem {
  product: Product;
  quantity: number;
}

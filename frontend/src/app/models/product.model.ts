import { Category } from './category.model';

/** Payload enviado a POST /api/products y PUT /api/products/{id} */
export interface ProductRequest {
  name: string;
  price: number;
  image: string;
  alt: string;
  categoryId: number;
}

/** Respuesta recibida de GET /api/products, /search y CRUD */
export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  alt: string;
  category: Category;
}

/** Modelo de apoyo para agrupar productos por categoría en la página Carta */
export interface CategoryGroup {
  category: Category;
  anchorId: string;
  products: Product[];
}

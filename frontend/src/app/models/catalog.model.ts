export interface Category {
  id: number;
  title: string;
  iconClass: string;
  colorClass: string;
}

export interface CategoryPayload {
  title: string;
  iconClass: string;
  colorClass: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  alt: string;
  category: Category;
}

export interface ProductPayload {
  name: string;
  price: number;
  image: string;
  alt: string;
  categoryId: number;
}

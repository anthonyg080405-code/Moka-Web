import { Injectable, computed, signal } from '@angular/core';
import { CartItem, Product } from '../models';

const CART_KEY = 'moka_cart';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly itemsSignal = signal<CartItem[]>(this.loadCart());

  readonly items = this.itemsSignal.asReadonly();
  readonly totalItems = computed(() =>
    this.itemsSignal().reduce((acc, item) => acc + item.quantity, 0)
  );
  readonly totalAmount = computed(() =>
    this.itemsSignal().reduce((acc, item) => acc + item.product.price * item.quantity, 0)
  );

  addProduct(product: Product, quantity = 1): void {
    const qty = Math.max(1, Math.min(100, Math.floor(quantity)));
    const exists = this.itemsSignal().some(i => i.product.id === product.id);

    const updated = exists
      ? this.itemsSignal().map(i =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(100, i.quantity + qty) }
            : i
        )
      : [...this.itemsSignal(), { product, quantity: qty }];

    this.save(updated);
  }

  updateQuantity(productId: number, quantity: number): void {
    const qty = Math.floor(quantity);
    if (qty <= 0) {
      this.removeItem(productId);
      return;
    }

    const clamped = Math.min(100, qty);
    const updated = this.itemsSignal().map(i =>
      i.product.id === productId ? { ...i, quantity: clamped } : i
    );
    this.save(updated);
  }

  removeItem(productId: number): void {
    this.save(this.itemsSignal().filter(i => i.product.id !== productId));
  }

  clear(): void {
    this.save([]);
  }

  private save(items: CartItem[]): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    }
    this.itemsSignal.set(items);
  }

  private loadCart(): CartItem[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }
}

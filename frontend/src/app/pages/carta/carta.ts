import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Category, CategoryGroup, OrderRequest, Product } from '../../models';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { CategoryService } from '../../services/category.service';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { toCategoryAnchor } from '../../utils/anchor.util';
import { extractHttpErrorMessage } from '../../utils/http-error.util';
import { BackToTop } from '../../layout/back-to-top/back-to-top';

@Component({
  selector: 'app-carta',
  imports: [DecimalPipe, ReactiveFormsModule, BackToTop],
  templateUrl: './carta.html'
})
export class Carta implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly orderService = inject(OrderService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);

  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly selectedCategoryId = signal<number | null>(null);
  readonly quantities = signal<Record<number, number>>({});
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  readonly cartModalOpen = signal(false);
  readonly submittingOrder = signal(false);
  readonly cartError = signal<string | null>(null);
  readonly toastMessage = signal<string | null>(null);

  readonly searchControl = new FormControl('', { nonNullable: true });
  readonly notesControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.maxLength(255)]
  });

  readonly categoryGroups = computed<CategoryGroup[]>(() => {
    const grouped = new Map<number, CategoryGroup>();

    for (const product of this.products()) {
      const cat = product.category;
      let group = grouped.get(cat.id);
      if (!group) {
        group = {
          category: cat,
          anchorId: toCategoryAnchor(cat.title),
          products: []
        };
        grouped.set(cat.id, group);
      }
      group.products.push(product);
    }

    return Array.from(grouped.values());
  });

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.categoryService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => this.categories.set(data),
        error: () => this.categories.set([])
      });
  }

  loadProducts(categoryId?: number): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.productService
      .getAll(categoryId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => {
          this.products.set(data);
          this.loading.set(false);
          this.scrollToFragmentIfPresent();
        },
        error: err => {
          this.errorMessage.set(extractHttpErrorMessage(err, 'No se pudo cargar la carta.'));
          this.loading.set(false);
        }
      });
  }

  filterByCategory(categoryId: number | null): void {
    this.selectedCategoryId.set(categoryId);
    this.searchControl.setValue('');
    this.loadProducts(categoryId ?? undefined);
  }

  searchProducts(): void {
    const keyword = this.searchControl.value.trim();
    this.selectedCategoryId.set(null);

    if (!keyword) {
      this.loadProducts();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    this.productService
      .search(keyword)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => {
          this.products.set(data);
          this.loading.set(false);
        },
        error: err => {
          this.errorMessage.set(extractHttpErrorMessage(err, 'No se pudo ejecutar la búsqueda.'));
          this.loading.set(false);
        }
      });
  }

  clearSearch(): void {
    this.searchControl.setValue('');
    this.selectedCategoryId.set(null);
    this.loadProducts();
  }

  getQuantity(productId: number): number {
    return this.quantities()[productId] ?? 1;
  }

  changeQuantity(productId: number, delta: number): void {
    const nextQty = Math.max(1, Math.min(100, this.getQuantity(productId) + delta));
    this.quantities.update(prev => ({ ...prev, [productId]: nextQty }));
  }

  addToCart(product: Product): void {
    const qty = this.getQuantity(product.id);
    this.cart.addProduct(product, qty);
    this.quantities.update(prev => ({ ...prev, [product.id]: 1 }));
    this.showToast(`Se añadió ${qty} × ${product.name} al carrito.`);
  }

  openCartModal(): void {
    this.cartError.set(null);
    this.cartModalOpen.set(true);
  }

  closeCartModal(): void {
    this.cartModalOpen.set(false);
  }

  clearCart(): void {
    this.cart.clear();
    this.cartError.set(null);
  }

  confirmOrder(): void {
    if (this.cart.items().length === 0) {
      this.cartError.set('Tu carrito está vacío. Elige al menos un producto.');
      return;
    }

    if (this.notesControl.invalid) {
      this.notesControl.markAsTouched();
      return;
    }

    if (!this.auth.isAuthenticated() || !this.auth.getToken()) {
      this.closeCartModal();
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/carta' } });
      return;
    }

    const payload: OrderRequest = {
      items: this.cart.items().map(item => ({
        productId: item.product.id,
        quantity: item.quantity
      })),
      notes: this.notesControl.value.trim()
    };

    this.submittingOrder.set(true);
    this.cartError.set(null);

    this.orderService
      .createOrder(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: order => {
          this.submittingOrder.set(false);
          this.cart.clear();
          this.notesControl.setValue('');
          this.closeCartModal();
          this.router.navigate(['/pedido-confirmado', order.id]);
        },
        error: err => {
          this.submittingOrder.set(false);
          this.cartError.set(extractHttpErrorMessage(err, 'No se pudo registrar el pedido.'));
        }
      });
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (!img.src.endsWith('/images/Coffe.png')) {
      img.src = '/images/Coffe.png';
    }
  }

  private showToast(message: string): void {
    this.toastMessage.set(message);
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        if (this.toastMessage() === message) {
          this.toastMessage.set(null);
        }
      }, 2500);
    }
  }

  private scrollToFragmentIfPresent(): void {
    const fragment = this.route.snapshot.fragment;
    if (!fragment || typeof document === 'undefined') return;

    window.setTimeout(() => {
      const target = document.getElementById(fragment);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  }
}

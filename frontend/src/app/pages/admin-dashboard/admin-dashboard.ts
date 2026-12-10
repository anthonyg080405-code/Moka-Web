import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AlertMessage,
  Category,
  ORDER_STATUS_META,
  ORDER_STATUS_OPTIONS,
  OrderResponse,
  OrderStatus,
  Product
} from '../../models';
import { CategoryService } from '../../services/category.service';
import { OrderService } from '../../services/order.service';
import { ProductService } from '../../services/product.service';
import { extractHttpErrorMessage } from '../../utils/http-error.util';

type AdminTab = 'products' | 'categories' | 'orders';

@Component({
  selector: 'app-admin-dashboard',
  imports: [ReactiveFormsModule, DatePipe, DecimalPipe],
  templateUrl: './admin-dashboard.html'
})
export class AdminDashboard implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly orderService = inject(OrderService);
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);

  readonly activeTab = signal<AdminTab>('products');
  readonly alert = signal<AlertMessage | null>(null);

  readonly products = signal<Product[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly orders = signal<OrderResponse[]>([]);

  readonly loadingProducts = signal(false);
  readonly loadingCategories = signal(false);
  readonly loadingOrders = signal(false);

  readonly productModalOpen = signal(false);
  readonly editingProductId = signal<number | null>(null);
  readonly savingProduct = signal(false);

  readonly categoryModalOpen = signal(false);
  readonly editingCategoryId = signal<number | null>(null);
  readonly savingCategory = signal(false);

  readonly statusOptions = ORDER_STATUS_OPTIONS;
  readonly statusMeta = ORDER_STATUS_META;
  readonly colorClasses = [
    { value: 'icono-cafes', label: 'Café (icono-cafes)' },
    { value: 'icono-jugos', label: 'Naranja (icono-jugos)' },
    { value: 'icono-postres', label: 'Rojo (icono-postres)' },
    { value: 'icono-sandwiches', label: 'Ámbar (icono-sandwiches)' },
    { value: 'icono-sanguches', label: 'Ámbar 2 (icono-sanguches)' },
    { value: 'icono-extras', label: 'Verde (icono-extras)' }
  ];

  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly productForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    categoryId: [0, [Validators.required, Validators.min(1)]],
    image: ['/images/Coffe.png', [Validators.required, Validators.maxLength(255)]],
    alt: ['', [Validators.required, Validators.maxLength(150)]]
  });

  readonly categoryForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    iconClass: ['bi-cup-hot-fill', [Validators.required, Validators.maxLength(60)]],
    colorClass: ['icono-cafes', [Validators.required, Validators.maxLength(60)]]
  });

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
    this.loadOrders();
  }

  selectTab(tab: AdminTab): void {
    this.activeTab.set(tab);
    this.alert.set(null);
  }

  dismissAlert(): void {
    this.alert.set(null);
  }

  // ==================== PRODUCTOS ====================

  loadProducts(): void {
    this.loadingProducts.set(true);
    this.productService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => {
          this.products.set(data);
          this.loadingProducts.set(false);
        },
        error: err => {
          this.loadingProducts.set(false);
          this.showAlert('danger', extractHttpErrorMessage(err, 'Error al cargar los productos.'));
        }
      });
  }

  searchProducts(): void {
    const keyword = this.searchControl.value.trim();
    if (!keyword) {
      this.loadProducts();
      return;
    }

    this.loadingProducts.set(true);
    this.productService
      .search(keyword)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => {
          this.products.set(data);
          this.loadingProducts.set(false);
        },
        error: err => {
          this.loadingProducts.set(false);
          this.showAlert('danger', extractHttpErrorMessage(err, 'Error al buscar productos.'));
        }
      });
  }

  clearSearch(): void {
    this.searchControl.setValue('');
    this.loadProducts();
  }

  openNewProductModal(): void {
    this.editingProductId.set(null);
    const defaultCatId = this.categories()[0]?.id ?? 0;
    this.productForm.reset({
      name: '',
      price: 10,
      categoryId: defaultCatId,
      image: '/images/Coffe.png',
      alt: ''
    });
    this.productModalOpen.set(true);
  }

  openEditProductModal(product: Product): void {
    this.editingProductId.set(product.id);
    this.productForm.setValue({
      name: product.name,
      price: product.price,
      categoryId: product.category.id,
      image: product.image,
      alt: product.alt
    });
    this.productModalOpen.set(true);
  }

  closeProductModal(): void {
    this.productModalOpen.set(false);
  }

  saveProduct(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const raw = this.productForm.getRawValue();
    const payload = {
      name: (raw.name ?? '').trim(),
      price: Number(raw.price),
      categoryId: Number(raw.categoryId),
      image: (raw.image ?? '').trim(),
      alt: (raw.alt ?? '').trim()
    };

    const editingId = this.editingProductId();
    this.savingProduct.set(true);

    const req$ = editingId
      ? this.productService.update(editingId, payload)
      : this.productService.create(payload);

    req$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: saved => {
        this.savingProduct.set(false);
        this.closeProductModal();
        this.showAlert(
          'success',
          editingId
            ? `Producto "${saved.name}" actualizado correctamente.`
            : `Producto "${saved.name}" creado correctamente.`
        );
        this.loadProducts();
      },
      error: err => {
        this.savingProduct.set(false);
        this.showAlert('danger', extractHttpErrorMessage(err, 'No se pudo guardar el producto.'));
      }
    });
  }

  deleteProduct(product: Product): void {
    if (typeof window !== 'undefined' && !window.confirm(`¿Eliminar el producto "${product.name}"?`)) {
      return;
    }

    this.productService
      .delete(product.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.products.update(list => list.filter(p => p.id !== product.id));
          this.showAlert('success', `Producto "${product.name}" eliminado.`);
        },
        error: err => {
          this.showAlert('danger', extractHttpErrorMessage(err, 'No se pudo eliminar el producto.'));
        }
      });
  }

  // ==================== CATEGORÍAS ====================

  loadCategories(): void {
    this.loadingCategories.set(true);
    this.categoryService
      .getAll()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => {
          this.categories.set(data);
          this.loadingCategories.set(false);
        },
        error: err => {
          this.loadingCategories.set(false);
          this.showAlert('danger', extractHttpErrorMessage(err, 'Error al cargar categorías.'));
        }
      });
  }

  openNewCategoryModal(): void {
    this.editingCategoryId.set(null);
    this.categoryForm.reset({
      title: '',
      iconClass: 'bi-cup-hot-fill',
      colorClass: 'icono-cafes'
    });
    this.categoryModalOpen.set(true);
  }

  openEditCategoryModal(category: Category): void {
    this.editingCategoryId.set(category.id);
    this.categoryForm.setValue({
      title: category.title,
      iconClass: category.iconClass,
      colorClass: category.colorClass
    });
    this.categoryModalOpen.set(true);
  }

  closeCategoryModal(): void {
    this.categoryModalOpen.set(false);
  }

  saveCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const raw = this.categoryForm.getRawValue();
    const payload = {
      title: raw.title.trim(),
      iconClass: raw.iconClass.trim(),
      colorClass: raw.colorClass.trim()
    };

    const editingId = this.editingCategoryId();
    this.savingCategory.set(true);

    const req$ = editingId
      ? this.categoryService.update(editingId, payload)
      : this.categoryService.create(payload);

    req$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: saved => {
        this.savingCategory.set(false);
        this.closeCategoryModal();
        this.showAlert(
          'success',
          editingId
            ? `Categoría "${saved.title}" actualizada.`
            : `Categoría "${saved.title}" creada.`
        );
        this.loadCategories();
        this.loadProducts();
      },
      error: err => {
        this.savingCategory.set(false);
        this.showAlert('danger', extractHttpErrorMessage(err, 'No se pudo guardar la categoría.'));
      }
    });
  }

  deleteCategory(category: Category): void {
    if (typeof window !== 'undefined' && !window.confirm(`¿Eliminar la categoría "${category.title}"?`)) {
      return;
    }

    this.categoryService
      .delete(category.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.categories.update(list => list.filter(c => c.id !== category.id));
          this.showAlert('success', `Categoría "${category.title}" eliminada.`);
        },
        error: err => {
          this.showAlert('danger', extractHttpErrorMessage(err, 'No se pudo eliminar la categoría.'));
        }
      });
  }

  // ==================== PEDIDOS ====================

  loadOrders(): void {
    this.loadingOrders.set(true);
    this.orderService
      .getAllOrders()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => {
          this.orders.set(data);
          this.loadingOrders.set(false);
        },
        error: err => {
          this.loadingOrders.set(false);
          this.showAlert('danger', extractHttpErrorMessage(err, 'Error al cargar pedidos.'));
        }
      });
  }

  onOrderStatusChange(orderId: number, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const status = select.value as OrderStatus;

    this.orderService
      .updateStatus(orderId, status)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: updated => {
          this.orders.update(list => list.map(o => (o.id === orderId ? updated : o)));
          this.showAlert('success', `Estado del pedido #${orderId} actualizado a ${this.statusMeta[updated.status].label}.`);
        },
        error: err => {
          this.showAlert('danger', extractHttpErrorMessage(err, 'No se pudo actualizar el estado del pedido.'));
          this.loadOrders();
        }
      });
  }

  private showAlert(type: AlertMessage['type'], text: string): void {
    this.alert.set({ type, text });
  }
}

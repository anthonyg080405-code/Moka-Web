import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ORDER_STATUS_META, OrderResponse } from '../../models';
import { OrderService } from '../../services/order.service';
import { extractHttpErrorMessage } from '../../utils/http-error.util';

@Component({
  selector: 'app-my-orders',
  imports: [RouterLink, DatePipe, DecimalPipe],
  template: `
    <section class="container page-offset" style="min-height: 78vh;">
      <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <h1 class="fw-bold text-brown mb-1"><i class="bi bi-bag-check me-2"></i>Mis Pedidos</h1>
          <p class="text-muted mb-0">Historial y estado actualizado de tus pedidos en MOKA</p>
        </div>
        <button type="button" class="btn btn-outline-secondary rounded-pill px-4" (click)="loadOrders()">
          <i class="bi bi-arrow-clockwise me-1"></i> Actualizar
        </button>
      </div>

      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-brown" role="status"></div>
          <p class="text-muted mt-3">Consultando tus pedidos...</p>
        </div>
      } @else if (errorMessage()) {
        <div class="alert alert-danger rounded-4 p-4">
          <i class="bi bi-exclamation-triangle-fill me-2"></i> {{ errorMessage() }}
        </div>
      } @else if (orders().length === 0) {
        <div class="card border-0 shadow-sm rounded-4 p-5 text-center bg-white">
          <i class="bi bi-cup-hot text-muted opacity-50" style="font-size: 4rem;"></i>
          <h4 class="fw-bold text-brown mt-3">Aún no has realizado pedidos</h4>
          <p class="text-muted mb-4">Explora nuestra carta y realiza tu primer pedido en línea.</p>
          <div>
            <a routerLink="/carta" class="btn btn-moka rounded-pill px-5 py-2 fw-bold">Ir a la Carta</a>
          </div>
        </div>
      } @else {
        <div class="row g-4">
          @for (order of orders(); track order.id) {
            <div class="col-lg-6">
              <div class="card border-0 shadow-sm rounded-4 h-100 bg-white">
                <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center rounded-top-4">
                  <div>
                    <h5 class="fw-bold text-brown mb-0">Pedido #MOKA-{{ order.id }}</h5>
                    <small class="text-muted">{{ order.createdAt | date:'dd/MM/yyyy HH:mm' }}</small>
                  </div>
                  <span class="badge rounded-pill px-3 py-2" [class]="statusMeta[order.status].badgeClass">
                    {{ statusMeta[order.status].label }}
                  </span>
                </div>

                <div class="card-body">
                  <ul class="list-group list-group-flush">
                    @for (item of order.items; track item.productId) {
                      <li class="list-group-item px-0 d-flex justify-content-between">
                        <span>
                          <strong>{{ item.quantity }}×</strong> {{ item.productName }}
                        </span>
                        <span class="fw-semibold">S/ {{ item.subtotal | number:'1.2-2' }}</span>
                      </li>
                    }
                  </ul>

                  @if (order.notes) {
                    <div class="mt-3 p-2 bg-light rounded-3 small text-muted">
                      <strong>Notas:</strong> {{ order.notes }}
                    </div>
                  }
                </div>

                <div class="card-footer bg-light border-0 py-3 d-flex justify-content-between align-items-center rounded-bottom-4">
                  <span class="text-muted fw-bold">Total</span>
                  <span class="fs-5 fw-bold text-success">S/ {{ order.total | number:'1.2-2' }}</span>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </section>
  `
})
export class MyOrders implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly destroyRef = inject(DestroyRef);

  readonly statusMeta = ORDER_STATUS_META;
  readonly orders = signal<OrderResponse[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.orderService
      .getMyOrders()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => {
          this.orders.set(data);
          this.loading.set(false);
        },
        error: err => {
          this.errorMessage.set(extractHttpErrorMessage(err, 'No se pudieron cargar tus pedidos.'));
          this.loading.set(false);
        }
      });
  }
}

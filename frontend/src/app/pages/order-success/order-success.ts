import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ORDER_STATUS_META, OrderResponse } from '../../models';
import { OrderService } from '../../services/order.service';
import { extractHttpErrorMessage } from '../../utils/http-error.util';

@Component({
  selector: 'app-order-success',
  imports: [RouterLink, DatePipe, DecimalPipe],
  template: `
    <section class="container page-offset d-flex align-items-center justify-content-center" style="min-height: 78vh;">
      @if (loading()) {
        <div class="text-center py-5">
          <div class="spinner-border text-brown" role="status"></div>
          <p class="text-muted mt-3">Cargando resumen del pedido...</p>
        </div>
      } @else if (errorMessage()) {
        <div class="card border-0 shadow-lg p-5 rounded-5 text-center" style="max-width: 560px;">
          <i class="bi bi-exclamation-circle text-danger mb-3" style="font-size: 4rem;"></i>
          <h3 class="fw-bold text-brown">No pudimos cargar el pedido</h3>
          <p class="text-muted">{{ errorMessage() }}</p>
          <a routerLink="/mis-pedidos" class="btn btn-moka rounded-pill px-4 mt-2">Ir a Mis Pedidos</a>
        </div>
      } @else if (order(); as ord) {
        <div class="card border-0 shadow-lg p-4 p-md-5 rounded-5 text-center w-100" style="max-width: 640px;">
          <div class="mb-3">
            <i class="bi bi-check-circle-fill text-success" style="font-size: 4.5rem;"></i>
          </div>
          <h2 class="fw-bold text-brown mb-2">¡Pedido Confirmado!</h2>
          <p class="text-muted mb-4">
            Tu pedido ya está registrado en nuestra cocina. Puedes seguir su estado desde Mis Pedidos.
          </p>

          <div class="p-3 bg-light rounded-4 mb-4 border d-flex justify-content-between align-items-center">
            <div class="text-start">
              <span class="text-muted small text-uppercase fw-bold d-block">Número de Orden</span>
              <h4 class="fw-bold text-dark mb-0">#MOKA-{{ ord.id }}</h4>
              <small class="text-muted">{{ ord.createdAt | date:'dd/MM/yyyy HH:mm' }}</small>
            </div>
            <span class="badge rounded-pill px-3 py-2" [class]="statusMeta[ord.status].badgeClass">
              {{ statusMeta[ord.status].label }}
            </span>
          </div>

          <ul class="list-group list-group-flush text-start mb-4 border rounded-4 overflow-hidden">
            @for (item of ord.items; track item.productId) {
              <li class="list-group-item d-flex justify-content-between align-items-center">
                <span>
                  <strong>{{ item.quantity }}×</strong> {{ item.productName }}
                  <small class="text-muted">(S/ {{ item.unitPrice | number:'1.2-2' }})</small>
                </span>
                <span class="fw-bold text-brown">S/ {{ item.subtotal | number:'1.2-2' }}</span>
              </li>
            }
            @if (ord.notes) {
              <li class="list-group-item bg-light small text-muted">
                <strong>Notas:</strong> {{ ord.notes }}
              </li>
            }
            <li class="list-group-item d-flex justify-content-between align-items-center bg-light">
              <strong class="text-dark">Total pagado</strong>
              <strong class="fs-5 text-success">S/ {{ ord.total | number:'1.2-2' }}</strong>
            </li>
          </ul>

          <div class="d-flex flex-wrap justify-content-center gap-3">
            <a routerLink="/mis-pedidos" class="btn btn-moka rounded-pill py-2 px-4 fw-bold">
              Ver Mis Pedidos
            </a>
            <a routerLink="/carta" class="btn btn-outline-secondary rounded-pill py-2 px-4 fw-bold">
              Volver a la Carta
            </a>
          </div>
        </div>
      }
    </section>
  `
})
export class OrderSuccess implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  private readonly destroyRef = inject(DestroyRef);

  readonly statusMeta = ORDER_STATUS_META;
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly order = signal<OrderResponse | null>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id || Number.isNaN(id)) {
      this.errorMessage.set('El número de pedido no es válido.');
      this.loading.set(false);
      return;
    }

    this.orderService
      .getById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: data => {
          this.order.set(data);
          this.loading.set(false);
        },
        error: err => {
          this.errorMessage.set(extractHttpErrorMessage(err, 'No se pudo obtener el detalle del pedido.'));
          this.loading.set(false);
        }
      });
  }
}

import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BackToTop } from '../../layout/back-to-top/back-to-top';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, BackToTop],
  template: `
    <section class="container page-offset">
      <div class="row g-5 align-items-center">
        <div class="col-lg-6">
          <span class="text-uppercase fw-bold" style="color: var(--moka-secondary);">Atención al Cliente</span>
          <h1 class="display-5 fw-bold text-brown mt-2">Estamos listos para atenderte</h1>
          <p class="lead text-muted mb-4">
            Déjanos tus datos y tu consulta; te redirigiremos a nuestro WhatsApp para una atención inmediata.
          </p>

          @if (sentNotice()) {
            <div class="alert alert-success rounded-4 mb-4">
              <i class="bi bi-check-circle-fill me-2"></i>
              Se abrió WhatsApp con tu mensaje. ¡Gracias por escribirnos!
            </div>
          }

          <form [formGroup]="contactForm" (ngSubmit)="sendWhatsApp()" class="moka-card p-4 p-md-5" novalidate>
            <div class="mb-3">
              <label for="nombreCliente" class="form-label fw-bold text-brown small">Tu Nombre y Apellido</label>
              <input
                type="text"
                id="nombreCliente"
                formControlName="name"
                class="form-control form-control-moka"
                placeholder="Ej. Juan Pérez"
              />
              @if (contactForm.controls.name.touched && contactForm.controls.name.errors?.['required']) {
                <small class="text-danger">Tu nombre es obligatorio.</small>
              }
            </div>

            <div class="mb-3">
              <label for="motivoContacto" class="form-label fw-bold text-brown small">¿En qué podemos ayudarte?</label>
              <select id="motivoContacto" formControlName="reason" class="form-select form-control-moka">
                <option value="" disabled>Selecciona una opción...</option>
                <option value="Hacer un pedido anticipado">Hacer un pedido anticipado</option>
                <option value="Reserva de mesa">Reserva de mesa para familia/amigos</option>
                <option value="Consulta sobre la carta">Consulta sobre la carta o precios</option>
                <option value="Sugerencia o felicitación">Sugerencia o felicitación</option>
              </select>
              @if (contactForm.controls.reason.touched && contactForm.controls.reason.errors?.['required']) {
                <small class="text-danger">Selecciona un motivo de contacto.</small>
              }
            </div>

            <div class="mb-4">
              <label for="mensajeCliente" class="form-label fw-bold text-brown small">Detalles de tu mensaje</label>
              <textarea
                id="mensajeCliente"
                formControlName="message"
                rows="4"
                class="form-control form-control-moka"
                placeholder="Cuéntanos más para poder ayudarte mejor..."
              ></textarea>
              @if (contactForm.controls.message.touched && contactForm.controls.message.errors?.['required']) {
                <small class="text-danger">El mensaje no puede estar vacío.</small>
              }
            </div>

            <button type="submit" class="btn btn-moka w-100 rounded-pill py-3 fw-bold fs-5">
              Enviar a WhatsApp <i class="bi bi-whatsapp ms-2"></i>
            </button>
          </form>
        </div>

        <div class="col-lg-6">
          <div class="moka-card p-4 p-md-5 h-100">
            <h2 class="h3 fw-bold text-brown mb-4 border-bottom pb-3">Datos de contacto</h2>

            <div class="d-flex align-items-center gap-4 mb-4">
              <div class="icon-box-contacto"><i class="bi bi-telephone fs-3"></i></div>
              <div>
                <p class="fw-bold text-brown mb-1">Llámanos o escríbenos</p>
                <p class="mb-0 text-muted">+51 930 696 125</p>
              </div>
            </div>

            <div class="d-flex align-items-center gap-4 mb-4">
              <div class="icon-box-contacto"><i class="bi bi-geo-alt fs-3"></i></div>
              <div>
                <p class="fw-bold text-brown mb-1">Nuestra Ubicación</p>
                <p class="mb-0 text-muted">La Esperanza, Trujillo, Perú</p>
              </div>
            </div>

            <div class="d-flex align-items-center gap-4 mb-4">
              <div class="icon-box-contacto"><i class="bi bi-clock fs-3"></i></div>
              <div>
                <p class="fw-bold text-brown mb-1">Horario de Atención</p>
                <p class="mb-0 text-muted">Lunes a Sábado: 7:30 AM - 9:30 PM</p>
              </div>
            </div>

            <div class="rounded-4 overflow-hidden border border-2 border-white shadow-sm" style="height: 250px;">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d826.5013967941619!2d-79.0434616401079!3d-8.07527169349749!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x91ad3ddfc67e4c3b%3A0x5ce964f4469fa124!2sBenito%20Juarez%201576%2C%20La%20Esperanza%2013012!5e0!3m2!1ses-419!2spe!4v1778541527574!5m2!1ses-419!2spe"
                width="100%"
                height="250"
                style="border:0;"
                allowfullscreen
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                title="Mapa MOKA"
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </section>

    <app-back-to-top />
  `
})
export class Contact {
  private readonly fb = inject(FormBuilder);
  readonly sentNotice = signal(false);

  readonly contactForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    reason: ['', [Validators.required]],
    message: ['', [Validators.required, Validators.minLength(5)]]
  });

  sendWhatsApp(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }

    const { name, reason, message } = this.contactForm.getRawValue();
    const text =
      `*¡Hola MOKA!*\n\n` +
      `Soy *${name.trim()}*.\n` +
      `*Motivo:* ${reason}\n` +
      `*Mensaje:* ${message.trim()}\n\n` +
      `Espero su respuesta, ¡gracias!`;

    if (typeof window !== 'undefined') {
      window.open(`https://wa.me/51930696125?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    }
    this.sentNotice.set(true);
  }
}

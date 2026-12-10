import { Component } from '@angular/core';
import { BackToTop } from '../../layout/back-to-top/back-to-top';
import { WhatsappFloat } from '../../layout/whatsapp-float/whatsapp-float';

@Component({
  selector: 'app-about',
  imports: [BackToTop, WhatsappFloat],
  template: `
    <header class="nosotros-header">
      <div class="container py-4">
        <h1 class="display-4 fw-bold">Nuestra Historia</h1>
        <p class="lead">Conoce el corazón de MOKA en La Esperanza</p>
      </div>
    </header>

    <section class="py-5" style="background-color: var(--moka-sand);">
      <div class="container">
        <div class="row align-items-center mb-5 g-5">
          <div class="col-md-6">
            <span class="text-uppercase fw-bold" style="color: var(--moka-primary); font-size: 0.85rem;">
              Nuestra Historia
            </span>
            <h2 class="text-brown fw-bold display-6 mb-3">¿Cómo empezó todo?</h2>
            <div class="separator-moka"></div>
            <p class="text-dark fs-5">
              MOKA nació de una conversación familiar, de esas que se tienen con una taza de café en mano.
              Queríamos crear un espacio en nuestro barrio donde la frescura del campo y el aroma del mejor grano se encontraran.
            </p>
            <div class="quote-moka">
              "Nuestro compromiso es con la comunidad de La Esperanza, brindando insumos de calidad y un trato cercano."
            </div>
            <p class="text-dark">
              Tratamos a cada cliente como si estuviera en casa de un viejo amigo, manteniendo la esencia de un
              emprendimiento que valora sus raíces.
            </p>
          </div>

          <div class="col-md-6">
            <div class="img-nosotros-container">
              <img src="/images/AmbienteLocal.webp" class="img-fluid img-nosotros" alt="Ambiente Moka" />
            </div>
          </div>
        </div>

        <div class="row g-4 py-4">
          <div class="col-md-6">
            <div class="card-valores shadow-sm h-100">
              <i class="bi bi-bullseye"></i>
              <h4 class="fw-bold text-brown">Nuestra Misión</h4>
              <p class="text-muted mb-0">
                Brindar experiencias únicas a través de productos naturales y café de especialidad, fomentando la unión
                familiar y el desarrollo de nuestra comunidad local.
              </p>
            </div>
          </div>
          <div class="col-md-6">
            <div class="card-valores shadow-sm h-100">
              <i class="bi bi-eye"></i>
              <h4 class="fw-bold text-brown">Nuestra Visión</h4>
              <p class="text-muted mb-0">
                Ser reconocidos como la juguería y café referente en Trujillo por nuestra innovación, calidad constante y
                compromiso con el sabor auténtico peruano.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <app-whatsapp-float />
    <app-back-to-top />
  `
})
export class About {}

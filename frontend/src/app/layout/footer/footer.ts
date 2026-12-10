import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  template: `
    <footer class="bg-dark text-white pt-5 pb-3 mt-auto">
      <div class="container">
        <div class="row g-4 text-center text-md-start">
          <div class="col-md-4">
            <img
              src="/images/Logo.jpeg"
              width="80"
              class="rounded-circle mb-3 border border-2 border-warning"
              alt="Logo Moka"
            />
            <h5 class="fw-bold mb-3">MOKA Juguería & Café</h5>
            <p class="text-white-50">
              Calidad y sabor en cada detalle. Ven y vive la experiencia Moka en familia.
            </p>
          </div>
          <div class="col-md-4">
            <h5 class="fw-bold mb-3">Enlaces Rápidos</h5>
            <ul class="list-unstyled">
              <li>
                <a routerLink="/" class="text-white-50 text-decoration-none mb-2 d-block">Inicio</a>
              </li>
              <li>
                <a routerLink="/nosotros" class="text-white-50 text-decoration-none mb-2 d-block">Nosotros</a>
              </li>
              <li>
                <a routerLink="/carta" class="text-white-50 text-decoration-none mb-2 d-block">Nuestra Carta</a>
              </li>
              <li>
                <a routerLink="/contacto" class="text-white-50 text-decoration-none mb-2 d-block">Contáctanos</a>
              </li>
            </ul>
          </div>
          <div class="col-md-4 text-center">
            <h5 class="fw-bold mb-3">Síguenos</h5>
            <div class="d-flex justify-content-center gap-3">
              <a
                href="https://www.facebook.com"
                target="_blank"
                rel="noopener"
                class="btn btn-outline-light rounded-circle"
                aria-label="Facebook"
              >
                <i class="bi bi-facebook"></i>
              </a>
              <a
                href="https://www.instagram.com/mokajugueriaycafe?igsh=bWFzM3AyMjI3bHZu"
                target="_blank"
                rel="noopener"
                class="btn btn-outline-light rounded-circle"
                aria-label="Instagram"
              >
                <i class="bi bi-instagram"></i>
              </a>
              <a
                href="https://surli.cc/cfjjvh"
                target="_blank"
                rel="noopener"
                class="btn btn-outline-light rounded-circle"
                aria-label="TikTok"
              >
                <i class="bi bi-tiktok"></i>
              </a>
            </div>
            <p class="mt-4 text-white-50 small">📞 +51 930 696 125</p>
          </div>
        </div>
        <hr class="my-4 border-white border-opacity-25" />
        <p class="text-center text-white-50 small mb-0">
          © 2026 MOKA. Desarrollo Web Integrado - UTP.
        </p>
      </div>
    </footer>
  `
})
export class Footer {}

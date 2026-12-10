import { Component } from '@angular/core';

@Component({
  selector: 'app-whatsapp-float',
  template: `
    <a
      href="https://wa.me/51930696125?text=Hola%20Moka!%20Quiero%20hacer%20un%20pedido."
      class="whatsapp-float shadow-lg"
      target="_blank"
      rel="noopener"
    >
      <i class="bi bi-whatsapp"></i>
      <span class="tooltip-text">¿Hambre? Escríbenos</span>
    </a>
  `
})
export class WhatsappFloat {}

export type AlertType = 'success' | 'danger' | 'warning' | 'info';

/** Mensaje de alerta reutilizable en pantallas (éxito o error HTTP) */
export interface AlertMessage {
  type: AlertType;
  text: string;
}

/** Datos del formulario de Contáctanos (envío por WhatsApp) */
export interface ContactMessage {
  name: string;
  reason: string;
  message: string;
}

import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../models';

export function extractHttpErrorMessage(err: unknown, fallback = 'No se pudo completar la operación.'): string {
  if (!(err instanceof HttpErrorResponse)) {
    return fallback;
  }

  if (err.status === 0) {
    return 'No se pudo conectar con el servidor. Verifica que Spring Boot esté activo en el puerto 8080.';
  }

  const body = err.error as Partial<ApiError> | null;

  if (body?.fieldErrors && typeof body.fieldErrors === 'object') {
    const messages = Object.values(body.fieldErrors).filter(Boolean);
    if (messages.length > 0) {
      return messages.join(' | ');
    }
  }

  if (body?.message) {
    return body.message;
  }

  switch (err.status) {
    case 400:
      return 'Los datos enviados no son válidos (HTTP 400).';
    case 401:
      return 'Sesión expirada o credenciales incorrectas (HTTP 401).';
    case 403:
      return 'Acceso denegado: no tienes permisos para esta acción (HTTP 403).';
    case 404:
      return 'El recurso solicitado no existe (HTTP 404).';
    case 409:
      return 'Conflicto: el registro ya existe o está en uso (HTTP 409).';
    default:
      return `Error HTTP ${err.status}: ${fallback}`;
  }
}

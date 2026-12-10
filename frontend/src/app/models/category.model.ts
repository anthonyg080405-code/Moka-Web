/** Payload enviado a POST /api/categories y PUT /api/categories/{id} */
export interface CategoryRequest {
  title: string;
  iconClass: string;
  colorClass: string;
}

/** Respuesta recibida de GET /api/categories y operaciones CRUD */
export interface Category {
  id: number;
  title: string;
  iconClass: string;
  colorClass: string;
}

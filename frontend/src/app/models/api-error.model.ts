/** Estructura estándar de error HTTP devuelta por Spring Boot */
export interface ApiError {
  status: number;
  error: string;
  message: string;
  fieldErrors?: Record<string, string> | null;
  timestamp?: string;
}

export type Role = 'USER' | 'ADMIN';

/** Payload enviado a POST /api/auth/login */
export interface LoginRequest {
  username: string;
  password: string;
}

/** Payload enviado a POST /api/auth/register */
export interface RegisterRequest {
  username: string;
  password: string;
}

/** Respuesta recibida del backend al autenticar o registrar */
export interface AuthResponse {
  token: string;
  username: string;
  role: Role;
}

/** Estructura interna de los claims del JWT (solo para leer expiración y rol en cliente) */
export interface JwtPayload {
  sub: string;
  role: string;
  iat: number;
  exp: number;
}

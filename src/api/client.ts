import type { ApiErrorResponse } from './types';

const BASE_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  public status: number;
  public data: ApiErrorResponse;

  constructor(status: number, data: ApiErrorResponse) {
    super(data.message || 'Error en la comunicación con el servidor');
    this.status = status;
    this.data = data;
    this.name = 'ApiError';
  }
}

interface RequestOptions extends RequestInit {
  idempotencyKey?: string;
}

export async function apiFetch<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const token = localStorage.getItem('minibank_token');

  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (options.idempotencyKey) {
    headers.set('Idempotency-Key', options.idempotencyKey);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Intercepción de sesión expirada
  if (response.status === 401) {
    localStorage.removeItem('minibank_token');
    // Si no estamos ya en login, redirigimos limpiamente
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
    throw new ApiError(401, {
      status: 401,
      error: 'Unauthorized',
      message: 'Sesión expirada o credenciales inválidas.',
      timestamp: new Date().toISOString(),
    });
  }

  if (!response.ok) {
    let errorData: ApiErrorResponse;
    try {
      errorData = await response.json();
    } catch {
      errorData = {
        status: response.status,
        error: response.statusText,
        message: 'Ocurrió un error inesperado al procesar la respuesta del servidor.',
        timestamp: new Date().toISOString(),
      };
    }
    throw new ApiError(response.status, errorData);
  }

  // Soporte para respuestas 204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  return response.json() as Promise<T>;
}
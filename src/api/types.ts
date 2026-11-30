export interface User {
  id?: number;
  email: string;
  name?: string;
  role?: 'USER' | 'ADMIN';
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresInMinutes: number;
}

export type TransactionType = 'DEPOSIT' | 'TRANSFER';

export type Currency = 'USD' | 'ARS'; // (o directamente 'USD' | 'ARS' en los campos)

export interface Account {
  id: number;
  userId: number;
  currency: 'USD' | 'ARS';
  balance: number; // Solo lectura para formatear en pantalla
  createdAt: string;
}

export interface TransactionResponse {
  id: number;
  type: TransactionType;
  fromAccountId: number | null;
  toAccountId: number;
  amount: number;
  currency: 'USD' | 'ARS';
  createdAt: string;
}

export interface DepositRequest {
  amount: number;
}

export interface TransferRequest {
  fromAccountId: number;
  toAccountId: number;
  amount: number;
}

export interface ApiErrorResponse {
  status: number;
  error: string;
  message: string;
  timestamp: string;
  validationErrors?: Record<string, string> | null;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  empty: boolean;
  first: boolean;
  last: boolean;
}
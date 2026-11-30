import { apiFetch } from '../../api/client';
import type { DepositRequest, TransactionResponse, TransferRequest } from '../../api/types';

export function depositToAccount(
  accountId: number,
  payload: DepositRequest
): Promise<TransactionResponse> {
  return apiFetch<TransactionResponse>(`/accounts/${accountId}/deposits`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function createTransfer(
  payload: TransferRequest,
  idempotencyKey: string
): Promise<TransactionResponse> {
  return apiFetch<TransactionResponse>('/transfers', {
    method: 'POST',
    idempotencyKey,
    body: JSON.stringify(payload),
  });
}

export function getTransactionsByAccount(accountId: number): Promise<TransactionResponse[]> {
  return apiFetch<TransactionResponse[]>(`/accounts/${accountId}/transactions`, {
    method: 'GET',
  });
}
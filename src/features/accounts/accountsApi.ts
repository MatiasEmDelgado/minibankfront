import { apiFetch } from '../../api/client';
import type { Account } from '../../api/types';

export function getAccountsByUserId(userId: number): Promise<Account[]> {
  return apiFetch<Account[]>(`/users/${userId}/accounts`, {
    method: 'GET',
  });
}

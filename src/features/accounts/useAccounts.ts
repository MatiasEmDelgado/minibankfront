import { useState, useEffect, useCallback } from 'react';
import { getAccountsByUserId } from './accountsApi';
import { ApiError } from '../../api/client';
import type { Account } from '../../api/types';

interface UseAccountsResult {
  accounts: Account[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useAccounts(userId: number | undefined): UseAccountsResult {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await getAccountsByUserId(userId);
      setAccounts(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.data.message);
      } else {
        setError('No se pudieron cargar las cuentas. Verificá tu conexión.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      if (!userId) {
        if (isMounted) setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await getAccountsByUserId(userId);
        if (isMounted) setAccounts(data);
      } catch (err) {
        if (isMounted) {
          if (err instanceof ApiError) {
            setError(err.data.message);
          } else {
            setError('No se pudieron cargar las cuentas. Verificá tu conexión.');
          }
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, [userId]);

  return {
    accounts,
    isLoading,
    error,
    refetch: fetchAccounts,
  };
}
import { useState, useEffect, useCallback } from 'react';
import { getTransactionsByAccount } from './transactionsApi';
import { ApiError } from '../../api/client';
import type { TransactionResponse } from '../../api/types';

export function useTransactions(accountId: number | undefined) {
  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = useCallback(async () => {
    if (!accountId) {
      setTransactions([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await getTransactionsByAccount(accountId);
      setTransactions(data);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.data.message);
      } else {
        setError('No se pudo cargar el historial de movimientos.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [accountId]);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      if (!accountId) {
        if (isMounted) setTransactions([]);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const data = await getTransactionsByAccount(accountId);
        if (isMounted) setTransactions(data);
      } catch (err) {
        if (isMounted) {
          if (err instanceof ApiError) {
            setError(err.data.message);
          } else {
            setError('No se pudo cargar el historial de movimientos.');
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
  }, [accountId]);

  return {
    transactions,
    isLoading,
    error,
    refetch: fetchTransactions,
  };
}
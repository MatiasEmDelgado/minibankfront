import { useState, type FormEvent } from 'react';
import type { Account, TransactionResponse } from '../../api/types';
import { createTransfer, depositToAccount } from './transactionsApi';
import { ApiError } from '../../api/client';
import { downloadTransactionReceipt } from '../../shared/utils/receiptPdf';

interface OperationsPanelProps {
  accounts: Account[];
  onOperationSuccess: () => Promise<void>;
  userEmail?: string;
}

export function OperationsPanel({
  accounts,
  onOperationSuccess,
  userEmail,
}: OperationsPanelProps) {
  const [mode, setMode] = useState<'TRANSFER' | 'DEPOSIT'>('TRANSFER');
  const [sourceAccountId, setSourceAccountId] = useState<string>('');
  const [toAccountId, setToAccountId] = useState<string>('');
  const [amount, setAmount] = useState<string>('');

  const [idempotencyKey, setIdempotencyKey] = useState<string>(() => crypto.randomUUID());

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [lastTransaction, setLastTransaction] = useState<TransactionResponse | null>(null);

  const effectiveAccountId = sourceAccountId || (accounts[0] ? String(accounts[0].id) : '');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setLastTransaction(null);

    const parsedAmount = Number(amount);
    const parsedFromId = Number(effectiveAccountId);

    if (!parsedFromId || parsedAmount <= 0) {
      setError('Ingresá un monto válido mayor a 0.');
      return;
    }

    setIsSubmitting(true);

    try {
      let createdTx: TransactionResponse;

      if (mode === 'DEPOSIT') {
        createdTx = await depositToAccount(parsedFromId, { amount: parsedAmount });
        setSuccessMessage('Depósito acreditado correctamente.');
      } else {
        const parsedToId = Number(toAccountId);
        if (!parsedToId) {
          setError('Ingresá el ID de la cuenta destino.');
          setIsSubmitting(false);
          return;
        }
        createdTx = await createTransfer(
          {
            fromAccountId: parsedFromId,
            toAccountId: parsedToId,
            amount: parsedAmount,
          },
          idempotencyKey
        );
        setIdempotencyKey(crypto.randomUUID());
        setSuccessMessage('Transferencia realizada con éxito.');
      }

      setLastTransaction(createdTx);
      setAmount('');
      setToAccountId('');
      await onOperationSuccess();
    } catch (err) {
      if (err instanceof ApiError) {
        const fieldErrors = err.data.validationErrors
          ? Object.values(err.data.validationErrors).join('. ')
          : null;
        setError(fieldErrors || err.data.message);
      } else {
        setError('Error de red. Podés reintentar de forma segura sin duplicar el envío.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (accounts.length === 0) return null;

  return (
    <section className="rounded-xl bg-slate-800 border border-slate-700 p-6 shadow-md">
      <div className="flex items-center justify-between border-b border-slate-700 pb-4 mb-5">
        <h2 className="text-lg font-semibold text-slate-200">Operaciones</h2>
        <div className="flex rounded-lg bg-slate-900 p-1 border border-slate-700">
          <button
            type="button"
            onClick={() => {
              setMode('TRANSFER');
              setError(null);
              setSuccessMessage(null);
              setLastTransaction(null);
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              mode === 'TRANSFER'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Transferir
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('DEPOSIT');
              setError(null);
              setSuccessMessage(null);
              setLastTransaction(null);
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              mode === 'DEPOSIT'
                ? 'bg-emerald-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Depositar
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-500 text-red-200 text-sm"
        >
          {error}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-500 text-emerald-200 text-sm flex items-center justify-between gap-3"
        >
          <span>{successMessage}</span>
          {lastTransaction && (
            <button
              type="button"
              onClick={() => downloadTransactionReceipt(lastTransaction, userEmail)}
              className="px-3 py-1 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold whitespace-nowrap transition-colors"
            >
              Descargar PDF
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="account-select" className="block text-sm font-medium text-slate-300">
            {mode === 'TRANSFER' ? 'Cuenta origen' : 'Cuenta a acreditar'}
          </label>
          <select
            id="account-select"
            value={effectiveAccountId}
            onChange={(e) => setSourceAccountId(e.target.value)}
            className="mt-1 w-full rounded-lg bg-slate-900 border border-slate-600 px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                Caja de Ahorro #{acc.id} ({acc.currency})
              </option>
            ))}
          </select>
        </div>

        {mode === 'TRANSFER' && (
          <div>
            <label htmlFor="to-account" className="block text-sm font-medium text-slate-300">
              ID Cuenta Destino
            </label>
            <input
              id="to-account"
              type="number"
              min="1"
              required
              value={toAccountId}
              onChange={(e) => setToAccountId(e.target.value)}
              placeholder="Ej: 26"
              className="mt-1 w-full rounded-lg bg-slate-900 border border-slate-600 px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        )}

        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-slate-300">
            Monto
          </label>
          <input
            id="amount"
            type="number"
            step="0.01"
            min="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="mt-1 w-full rounded-lg bg-slate-900 border border-slate-600 px-3 py-2 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-semibold transition-colors"
        >
          {isSubmitting
            ? 'Procesando...'
            : mode === 'TRANSFER'
              ? 'Enviar Transferencia'
              : 'Confirmar Depósito'}
        </button>

        {mode === 'TRANSFER' && (
          <p className="text-[11px] text-slate-500 font-mono truncate">
            Idempotency-Key: {idempotencyKey}
          </p>
        )}
      </form>
    </section>
  );
}
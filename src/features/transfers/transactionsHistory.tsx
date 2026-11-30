import type { Account, TransactionResponse } from '../../api/types';
import { formatCurrency, formatDate } from '../../shared/utils/formatters';
import { downloadTransactionReceipt } from '../../shared/utils/receiptPdf';

interface TransactionsHistoryProps {
  accounts: Account[];
  selectedAccountId: number | undefined;
  onSelectAccount: (accountId: number) => void;
  transactions: TransactionResponse[];
  isLoading: boolean;
  error: string | null;
  userEmail?: string;
}

export function TransactionsHistory({
  accounts,
  selectedAccountId,
  onSelectAccount,
  transactions,
  isLoading,
  error,
  userEmail,
}: TransactionsHistoryProps) {
  if (accounts.length === 0) return null;

  return (
    <section className="rounded-xl bg-slate-800 border border-slate-700 p-6 shadow-md">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700 pb-4 mb-5">
        <h2 className="text-lg font-semibold text-slate-200">Historial de Movimientos</h2>

        <div className="flex gap-2">
          {accounts.map((acc) => {
            const isSelected = acc.id === selectedAccountId;
            return (
              <button
                key={acc.id}
                type="button"
                onClick={() => onSelectAccount(acc.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  isSelected
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                #{acc.id} ({acc.currency})
              </button>
            );
          })}
        </div>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-lg bg-slate-900/70 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && error && (
        <div role="alert" className="p-4 rounded-lg bg-red-950/50 border border-red-500 text-red-200 text-sm">
          {error}
        </div>
      )}

      {!isLoading && !error && transactions.length === 0 && (
        <p className="text-center text-slate-400 text-sm py-8">
          Esta cuenta todavía no registra movimientos.
        </p>
      )}

      {!isLoading && !error && transactions.length > 0 && (
        <ul className="divide-y divide-slate-700/70">
          {transactions.map((tx) => {
            const isIncoming = tx.toAccountId === selectedAccountId;
            const label =
              tx.type === 'DEPOSIT'
                ? 'Depósito en cuenta'
                : isIncoming
                  ? `Transferencia recibida de cuenta #${tx.fromAccountId}`
                  : `Transferencia enviada a cuenta #${tx.toAccountId}`;

            return (
              <li key={tx.id} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-slate-200">{label}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{formatDate(tx.createdAt)}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-sm font-bold whitespace-nowrap ${
                      isIncoming ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {isIncoming ? '+' : '-'} {formatCurrency(tx.amount, tx.currency)}
                  </span>

                  <button
                    type="button"
                    onClick={() => downloadTransactionReceipt(tx, userEmail)}
                    title="Descargar comprobante PDF"
                    aria-label={`Descargar comprobante PDF de operación ${tx.id}`}
                    className="px-2.5 py-1 rounded-md bg-slate-900 hover:bg-slate-700 border border-slate-600 text-xs font-medium text-slate-300 transition-colors"
                  >
                    PDF
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
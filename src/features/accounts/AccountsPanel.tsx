import type { Account } from '../../api/types';
import { formatCurrency, formatDate } from '../../shared/utils/formatters';

interface AccountsPanelProps {
  accounts: Account[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function AccountsPanel({ accounts, isLoading, error, onRetry }: AccountsPanelProps) {
  if (isLoading) {
    return (
      <section aria-label="Cargando cuentas" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[1, 2].map((skeleton) => (
          <div
            key={skeleton}
            className="h-40 rounded-xl bg-slate-800/70 border border-slate-700 p-6 animate-pulse flex flex-col justify-between"
          >
            <div className="flex justify-between items-center">
              <div className="h-5 w-24 bg-slate-700 rounded" />
              <div className="h-6 w-14 bg-slate-700 rounded-full" />
            </div>
            <div className="h-8 w-44 bg-slate-700 rounded" />
            <div className="h-4 w-32 bg-slate-700 rounded" />
          </div>
        ))}
      </section>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="p-6 rounded-xl bg-red-950/50 border border-red-500/60 text-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="font-semibold text-red-100">Error al cargar tus cuentas</h2>
          <p className="text-sm mt-1">{error}</p>
        </div>
        <button
          onClick={onRetry}
          className="px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-400 text-sm font-medium transition-colors self-start sm:self-auto"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="p-8 rounded-xl bg-slate-800 border border-slate-700 text-center text-slate-400">
        No se encontraron cuentas asociadas a tu usuario.
      </div>
    );
  }

  return (
    <section aria-label="Mis Cuentas">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-200">Mis Cuentas</h2>
        <span className="text-xs text-slate-400">
          {accounts.length} {accounts.length === 1 ? 'cuenta activa' : 'cuentas activas'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {accounts.map((account) => {
          const isUsd = account.currency === 'USD';
          return (
            <article
              key={account.id}
              className="rounded-xl bg-slate-800 border border-slate-700 hover:border-slate-600 p-6 shadow-md transition-colors flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-400">
                  Caja de Ahorro #{account.id}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide ${
                    isUsd
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                  }`}
                >
                  {account.currency}
                </span>
              </div>

              <div className="my-5">
                <p className="text-xs uppercase tracking-wider text-slate-400 mb-1">
                  Saldo disponible
                </p>
                <p className="text-3xl font-bold text-slate-100 tracking-tight">
                  {formatCurrency(account.balance, account.currency)}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-700/70 flex justify-between items-center text-xs text-slate-400">
                <span>Apertura: {formatDate(account.createdAt)}</span>
                <span className="text-emerald-400/90 font-medium">Activa</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
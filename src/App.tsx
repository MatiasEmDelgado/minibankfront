import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './features/auth/AuthContext';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { ProtectedRoute } from './features/auth/ProtectedRoute';
import { useAccounts } from './features/accounts/useAccounts';
import { AccountsPanel } from './features/accounts/AccountsPanel';
import { useTransactions } from './features/transfers/useTransactions';
import { OperationsPanel } from './features/transfers/operationsPanel';
import { TransactionsHistory } from './features/transfers/transactionsHistory';

function DashboardPage() {
  const { user, logout } = useAuth();
  const { accounts, isLoading: isLoadingAccounts, error: accountsError, refetch: refetchAccounts } = useAccounts(user?.id);

  const [manualSelectedAccountId, setManualSelectedAccountId] = useState<number | undefined>(undefined);
  const selectedAccountId = manualSelectedAccountId ?? accounts[0]?.id;

  const {
    transactions,
    isLoading: isLoadingTx,
    error: txError,
    refetch: refetchTransactions,
  } = useTransactions(selectedAccountId);

  const handleOperationSuccess = async () => {
    await Promise.all([refetchAccounts(), refetchTransactions()]);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b border-slate-700 pb-5">
          <div>
            <h1 className="text-2xl font-bold text-emerald-400">MiniBank Dashboard</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              Bienvenido, <span className="text-slate-200 font-medium">{user?.email}</span>
            </p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-medium transition-colors self-start sm:self-auto"
          >
            Cerrar sesión
          </button>
        </header>

        <main className="space-y-8">
          <AccountsPanel
            accounts={accounts}
            isLoading={isLoadingAccounts}
            error={accountsError}
            onRetry={refetchAccounts}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <OperationsPanel
              accounts={accounts}
              onOperationSuccess={handleOperationSuccess}
              userEmail={user?.email}
            />

            <TransactionsHistory
              accounts={accounts}
              selectedAccountId={selectedAccountId}
              onSelectAccount={setManualSelectedAccountId}
              transactions={transactions}
              isLoading={isLoadingTx}
              error={txError}
              userEmail={user?.email}
            />
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
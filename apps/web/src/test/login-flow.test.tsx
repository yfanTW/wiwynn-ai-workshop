import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { useAuth } from '@/stores/auth';

function renderApp(initialPath = '/login') {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('login → dashboard happy path', () => {
  beforeEach(() => {
    useAuth.setState({ user: null, token: null });
    localStorage.clear();
  });

  it('admin logs in and reaches dashboard with KPI data', async () => {
    const user = userEvent.setup();
    renderApp('/login');

    await user.type(screen.getByLabelText('帳號'), 'admin');
    await user.type(screen.getByLabelText('密碼'), 'admin123');
    await user.click(screen.getByRole('button', { name: '登入' }));

    await waitFor(() => {
      expect(useAuth.getState().user?.role).toBe('admin');
    });
    await waitFor(() => {
      expect(screen.getByText('儀表板')).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByText('車輛總數')).toBeInTheDocument();
    });
  });

  it('rejects invalid credentials with inline error', async () => {
    const user = userEvent.setup();
    renderApp('/login');

    await user.type(screen.getByLabelText('帳號'), 'admin');
    await user.type(screen.getByLabelText('密碼'), 'wrong');
    await user.click(screen.getByRole('button', { name: '登入' }));

    await waitFor(() => {
      expect(screen.getByText(/Invalid username or password/i)).toBeInTheDocument();
    });
    expect(useAuth.getState().user).toBeNull();
  });
});

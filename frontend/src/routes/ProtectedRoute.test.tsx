import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from './ProtectedRoute';

const mockUseAuth = vi.fn();
const mockShowError = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('../context/ModalContext', () => ({
  useModal: () => ({ showError: mockShowError }),
}));

function renderRoutes(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/" element={<div>Home User</div>} />
        <Route path="/login" element={<div>Login Page</div>} />
        <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
          <Route path="/my-reports" element={<div>My Reports</div>} />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<div>Admin Dashboard</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects unauthenticated guests to /login', () => {
    mockUseAuth.mockReturnValue({ user: null, isLoading: false });
    renderRoutes('/my-reports');
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('allows USER into USER-only route and blocks USER from /admin', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 2, name: 'Budi', email: 'budi@test.id', role: 'USER' },
      isLoading: false,
    });

    const { unmount } = renderRoutes('/my-reports');
    expect(screen.getByText('My Reports')).toBeInTheDocument();
    unmount();

    renderRoutes('/admin');
    expect(screen.getByText('Home User')).toBeInTheDocument();
    expect(mockShowError).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Akses Ditolak' }),
    );
  });

  it('allows ADMIN into /admin and redirects ADMIN away from USER-only route', () => {
    mockUseAuth.mockReturnValue({
      user: { id: 1, name: 'Admin', email: 'admin@test.id', role: 'ADMIN' },
      isLoading: false,
    });

    const { unmount } = renderRoutes('/admin');
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
    unmount();

    renderRoutes('/my-reports');
    expect(screen.getByText('Admin Dashboard')).toBeInTheDocument();
    expect(mockShowError).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Akses Ditolak' }),
    );
  });
});

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TOKEN_STORAGE_KEY } from '../api/client';
import { ChangePasswordCard } from './ChangePasswordCard';

const mockUpdateMyPassword = vi.fn();
const mockShowSuccess = vi.fn();
const mockShowError = vi.fn();

vi.mock('../api/users', () => ({
  updateMyPassword: (payload: unknown) => mockUpdateMyPassword(payload),
}));

vi.mock('../context/ModalContext', () => ({
  useModal: () => ({
    showSuccess: mockShowSuccess,
    showError: mockShowError,
  }),
}));

describe('ChangePasswordCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('validates password confirmation mismatch before calling API', async () => {
    render(<ChangePasswordCard />);

    fireEvent.change(screen.getByLabelText('Password saat ini'), {
      target: { value: 'oldpass123' },
    });
    fireEvent.change(screen.getByLabelText('Password baru'), {
      target: { value: 'newpass123' },
    });
    fireEvent.change(screen.getByLabelText('Konfirmasi password baru'), {
      target: { value: 'different123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ubah Password' }));

    expect(
      await screen.findByText('Konfirmasi password tidak cocok.'),
    ).toBeInTheDocument();
    expect(mockUpdateMyPassword).not.toHaveBeenCalled();
  });

  it('calls API, saves rotated accessToken, and shows success modal', async () => {
    mockUpdateMyPassword.mockResolvedValue({
      message: 'Password berhasil diperbarui',
      accessToken: 'rotated-jwt-token',
    });

    render(<ChangePasswordCard />);

    fireEvent.change(screen.getByLabelText('Password saat ini'), {
      target: { value: 'oldpass123' },
    });
    fireEvent.change(screen.getByLabelText('Password baru'), {
      target: { value: 'newpass123' },
    });
    fireEvent.change(screen.getByLabelText('Konfirmasi password baru'), {
      target: { value: 'newpass123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ubah Password' }));

    await waitFor(() => {
      expect(mockUpdateMyPassword).toHaveBeenCalledWith({
        currentPassword: 'oldpass123',
        newPassword: 'newpass123',
      });
    });

    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('rotated-jwt-token');
    expect(mockShowSuccess).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Password Diperbarui' }),
    );
  });
});

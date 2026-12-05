import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Modal, type ModalVariant } from '../components/Modal';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  busyLabel?: string;
  cancelLabel?: string;
  onConfirm: () => Promise<void> | void;
}

export interface SuccessOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm?: () => void;
}

export interface ErrorOptions {
  title: string;
  message: string;
  retryLabel?: string;
  closeLabel?: string;
  onRetry?: () => void;
}

interface ActiveModalState {
  id: number;
  variant: ModalVariant;
  title: string;
  message: string;
  confirmLabel: string;
  busyLabel?: string;
  cancelLabel: string;
  confirmTone: 'primary' | 'danger';
  showCancel: boolean;
  onConfirm?: () => Promise<void> | void;
}

interface ModalContextValue {
  confirmDelete: (options: ConfirmOptions) => void;
  showSuccess: (options: SuccessOptions) => void;
  showError: (options: ErrorOptions) => void;
  closeModal: () => void;
}

const ModalContext = createContext<ModalContextValue | undefined>(undefined);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [modal, setModal] = useState<ActiveModalState | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const nextIdRef = useRef(1);
  const activeIdRef = useRef<number | null>(null);

  const closeModal = useCallback(() => {
    activeIdRef.current = null;
    setIsBusy(false);
    setModal(null);
  }, []);

  const openModal = useCallback((config: Omit<ActiveModalState, 'id'>) => {
    const id = nextIdRef.current++;
    activeIdRef.current = id;
    setIsBusy(false);
    setModal({ ...config, id });
  }, []);

  const confirmDelete = useCallback(
    (options: ConfirmOptions) => {
      openModal({
        variant: 'warning',
        title: options.title,
        message: options.message,
        confirmLabel: options.confirmLabel ?? 'Hapus',
        busyLabel: options.busyLabel ?? 'Menghapus...',
        cancelLabel: options.cancelLabel ?? 'Batal',
        confirmTone: 'danger',
        showCancel: true,
        onConfirm: options.onConfirm,
      });
    },
    [openModal],
  );

  const showSuccess = useCallback(
    (options: SuccessOptions) => {
      openModal({
        variant: 'success',
        title: options.title,
        message: options.message,
        confirmLabel: options.confirmLabel ?? 'Oke',
        cancelLabel: 'Tutup',
        confirmTone: 'primary',
        showCancel: false,
        onConfirm: options.onConfirm,
      });
    },
    [openModal],
  );

  const showError = useCallback(
    (options: ErrorOptions) => {
      openModal({
        variant: 'error',
        title: options.title,
        message: options.message,
        confirmLabel: options.onRetry
          ? (options.retryLabel ?? 'Coba Lagi')
          : (options.closeLabel ?? 'Tutup'),
        cancelLabel: options.closeLabel ?? 'Tutup',
        confirmTone: 'primary',
        showCancel: Boolean(options.onRetry),
        onConfirm: options.onRetry,
      });
    },
    [openModal],
  );

  const handleConfirm = useCallback(async () => {
    if (!modal) return;
    const currentId = modal.id;
    const action = modal.onConfirm;

    if (!action) {
      closeModal();
      return;
    }

    setIsBusy(true);
    try {
      await action();
      // Tutup hanya jika action tidak membuka modal baru (mis. modal sukses/error)
      if (activeIdRef.current === currentId) {
        closeModal();
      }
    } finally {
      if (activeIdRef.current === currentId) {
        setIsBusy(false);
      }
    }
  }, [modal, closeModal]);

  const value = useMemo<ModalContextValue>(
    () => ({ confirmDelete, showSuccess, showError, closeModal }),
    [confirmDelete, showSuccess, showError, closeModal],
  );

  return (
    <ModalContext.Provider value={value}>
      {children}
      <Modal
        open={Boolean(modal)}
        variant={modal?.variant ?? 'info'}
        title={modal?.title ?? ''}
        message={modal?.message ?? ''}
        confirmLabel={
          isBusy && modal?.busyLabel
            ? modal.busyLabel
            : (modal?.confirmLabel ?? 'Oke')
        }
        cancelLabel={modal?.cancelLabel}
        confirmTone={modal?.confirmTone}
        showCancel={modal?.showCancel}
        isBusy={isBusy}
        onConfirm={() => void handleConfirm()}
        onClose={closeModal}
      />
    </ModalContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useModal(): ModalContextValue {
  const ctx = useContext(ModalContext);
  if (!ctx) {
    throw new Error('useModal harus digunakan di dalam <ModalProvider>');
  }
  return ctx;
}

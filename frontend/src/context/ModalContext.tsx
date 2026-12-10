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
import modalStyles from '../styles/Modal.module.css';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  busyLabel?: string;
  cancelLabel?: string;
  onConfirm: () => Promise<void> | void;
}

export interface ConfirmActionOptions extends ConfirmOptions {
  variant?: ModalVariant;
  confirmTone?: 'primary' | 'danger';
}

export interface ConfirmWithReasonOptions {
  title: string;
  message: string;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  confirmLabel?: string;
  busyLabel?: string;
  cancelLabel?: string;
  variant?: ModalVariant;
  confirmTone?: 'primary' | 'danger';
  onConfirm: (reason: string) => Promise<void> | void;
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
  withReason?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  onConfirm?: (reason: string) => Promise<void> | void;
}

interface ModalContextValue {
  confirmDelete: (options: ConfirmOptions) => void;
  confirmAction: (options: ConfirmActionOptions) => void;
  confirmWithReason: (options: ConfirmWithReasonOptions) => void;
  showSuccess: (options: SuccessOptions) => void;
  showError: (options: ErrorOptions) => void;
  closeModal: () => void;
}

const ModalContext = createContext<ModalContextValue | undefined>(undefined);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [modal, setModal] = useState<ActiveModalState | null>(null);
  const [reason, setReason] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const nextIdRef = useRef(1);
  const activeIdRef = useRef<number | null>(null);

  const closeModal = useCallback(() => {
    activeIdRef.current = null;
    setIsBusy(false);
    setReason('');
    setModal(null);
  }, []);

  const openModal = useCallback((config: Omit<ActiveModalState, 'id'>) => {
    const id = nextIdRef.current++;
    activeIdRef.current = id;
    setIsBusy(false);
    setReason('');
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
        onConfirm: () => options.onConfirm(),
      });
    },
    [openModal],
  );

  const confirmAction = useCallback(
    (options: ConfirmActionOptions) => {
      openModal({
        variant: options.variant ?? 'info',
        title: options.title,
        message: options.message,
        confirmLabel: options.confirmLabel ?? 'Konfirmasi',
        busyLabel: options.busyLabel ?? 'Memproses...',
        cancelLabel: options.cancelLabel ?? 'Batal',
        confirmTone: options.confirmTone ?? 'primary',
        showCancel: true,
        onConfirm: () => options.onConfirm(),
      });
    },
    [openModal],
  );

  const confirmWithReason = useCallback(
    (options: ConfirmWithReasonOptions) => {
      openModal({
        variant: options.variant ?? 'warning',
        title: options.title,
        message: options.message,
        confirmLabel: options.confirmLabel ?? 'Konfirmasi',
        busyLabel: options.busyLabel ?? 'Memproses...',
        cancelLabel: options.cancelLabel ?? 'Batal',
        confirmTone: options.confirmTone ?? 'danger',
        showCancel: true,
        withReason: true,
        reasonLabel: options.reasonLabel ?? 'Alasan (opsional)',
        reasonPlaceholder:
          options.reasonPlaceholder ??
          'Tuliskan alasan penolakan agar pengklaim mengetahui detailnya...',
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
        onConfirm: options.onConfirm ? () => options.onConfirm?.() : undefined,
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
        onConfirm: options.onRetry ? () => options.onRetry?.() : undefined,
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
      await action(reason);
      if (activeIdRef.current === currentId) {
        closeModal();
      }
    } finally {
      if (activeIdRef.current === currentId) {
        setIsBusy(false);
      }
    }
  }, [modal, reason, closeModal]);

  const value = useMemo<ModalContextValue>(
    () => ({
      confirmDelete,
      confirmAction,
      confirmWithReason,
      showSuccess,
      showError,
      closeModal,
    }),
    [
      confirmDelete,
      confirmAction,
      confirmWithReason,
      showSuccess,
      showError,
      closeModal,
    ],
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
      >
        {modal?.withReason && (
          <div className={modalStyles.reasonWrap}>
            <label htmlFor="modal-reason-input" className={modalStyles.reasonLabel}>
              {modal.reasonLabel}
            </label>
            <textarea
              id="modal-reason-input"
              maxLength={500}
              disabled={isBusy}
              className={modalStyles.reasonTextarea}
              placeholder={modal.reasonPlaceholder}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        )}
      </Modal>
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

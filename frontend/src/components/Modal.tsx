import { useEffect, useId, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import styles from '../styles/Modal.module.css';

export type ModalVariant = 'warning' | 'success' | 'error' | 'info';

export interface ModalProps {
  open: boolean;
  variant: ModalVariant;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmTone?: 'primary' | 'danger';
  showCancel?: boolean;
  isBusy?: boolean;
  onConfirm?: () => void;
  onClose: () => void;
  children?: ReactNode;
}

const VARIANT_ICON_CLASS: Record<ModalVariant, string> = {
  warning: styles.iconWarning,
  success: styles.iconSuccess,
  error: styles.iconError,
  info: styles.iconInfo,
};

function VariantIcon({ variant }: { variant: ModalVariant }) {
  switch (variant) {
    case 'warning':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 9V13M12 16.5H12.01M10.29 3.86L1.82 18A2 2 0 0 0 3.53 21H20.47A2 2 0 0 0 22.18 18L13.71 3.86A2 2 0 0 0 10.29 3.86Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'success':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M20 6L9 17L4 12"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'error':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <path
            d="M15 9L9 15M9 9L15 15"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'info':
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
          <path
            d="M12 11V16M12 8H12.01"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export function Modal({
  open,
  variant,
  title,
  message,
  confirmLabel = 'Oke',
  cancelLabel = 'Batal',
  confirmTone = 'primary',
  showCancel = false,
  isBusy = false,
  onConfirm,
  onClose,
  children,
}: ModalProps) {
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isBusy) {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, isBusy, onClose]);

  if (!open) {
    return null;
  }

  const confirmClass =
    confirmTone === 'danger'
      ? `${styles.btn} ${styles.btnDanger}`
      : `${styles.btn} ${styles.btnPrimary}`;

  return createPortal(
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) {
          onClose();
        }
      }}
    >
      <div
        role={variant === 'warning' || variant === 'error' ? 'alertdialog' : 'dialog'}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        className={styles.panel}
      >
        <div className={`${styles.iconWrap} ${VARIANT_ICON_CLASS[variant]}`}>
          <VariantIcon variant={variant} />
        </div>

        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        <p id={descId} className={styles.message}>
          {message}
        </p>

        {children}

        <div className={styles.actions}>
          {showCancel && (
            <button
              type="button"
              disabled={isBusy}
              onClick={onClose}
              className={`${styles.btn} ${styles.btnSecondary}`}
            >
              {cancelLabel}
            </button>
          )}
          <button
            type="button"
            autoFocus
            disabled={isBusy}
            onClick={onConfirm ?? onClose}
            className={confirmClass}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

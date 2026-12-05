import styles from '../styles/FieldError.module.css';

export interface FieldErrorProps {
  id?: string;
  message?: string;
}

export function FieldError({ id, message }: FieldErrorProps) {
  if (!message) {
    return null;
  }

  return (
    <p id={id} className={styles.errorText} role="alert">
      {message}
    </p>
  );
}

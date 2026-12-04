import type { FormEvent, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import styles from '../styles/AuthPage.module.css';

export interface AuthCardProps {
  headingId: string;
  title: string;
  subtitle: string;
  error: string | null;
  submitLabel: string;
  submittingLabel: string;
  isSubmitting: boolean;
  onSubmit: (e: FormEvent) => void;
  footerText: string;
  footerLinkLabel: string;
  footerLinkTo: string;
  children: ReactNode;
}

export function AuthCard({
  headingId,
  title,
  subtitle,
  error,
  submitLabel,
  submittingLabel,
  isSubmitting,
  onSubmit,
  footerText,
  footerLinkLabel,
  footerLinkTo,
  children,
}: AuthCardProps) {
  return (
    <section className={styles.wrapper} aria-labelledby={headingId}>
      <div className={styles.card}>
        <div className={styles.brand}>
          <BrandMark size={24} />
          <span>temu.in</span>
        </div>

        <h1 id={headingId} className={styles.title}>
          {title}
        </h1>
        <p className={styles.subtitle}>{subtitle}</p>

        {error && (
          <p className={styles.errorBanner} role="alert">
            {error}
          </p>
        )}

        <form className={styles.form} onSubmit={onSubmit}>
          {children}

          <button
            type="submit"
            disabled={isSubmitting}
            className={styles.submitButton}
          >
            {isSubmitting ? submittingLabel : submitLabel}
          </button>
        </form>

        <p className={styles.footer}>
          {footerText}{' '}
          <Link to={footerLinkTo} className={styles.footerLink}>
            {footerLinkLabel}
          </Link>
        </p>
      </div>
    </section>
  );
}

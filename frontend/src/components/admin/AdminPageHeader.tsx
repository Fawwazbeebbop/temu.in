import type { ReactNode } from 'react';
import { useAuth } from '../../context/AuthContext';
import styles from '../../styles/AdminPages.module.css';

export interface AdminPageHeaderProps {
  headingId: string;
  title: string;
  subtitle: string;
  actions?: ReactNode;
}

export function AdminPageHeader({
  headingId,
  title,
  subtitle,
  actions,
}: AdminPageHeaderProps) {
  const { user } = useAuth();

  return (
    <header className={styles.header}>
      <div className={styles.headerText}>
        <h1 id={headingId} className={styles.title}>
          {title}
        </h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </div>

      <div className={styles.headerRight}>
        {actions ? (
          <div className={styles.headerActions}>{actions}</div>
        ) : (
          <div className={styles.adminIdentityBlock}>
            <span className={styles.adminIdentityName}>
              {user?.name ?? 'Administrator'}
            </span>
            <span className={styles.adminIdentityMeta}>Admin · temu.in</span>
          </div>
        )}
      </div>
    </header>
  );
}

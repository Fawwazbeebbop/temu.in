import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '../../api/categories';
import { extractApiErrorMessage } from '../../api/client';
import { AdminPageHeader } from '../../components/admin/AdminPageHeader';
import { FieldError } from '../../components/FieldError';
import { Skeleton } from '../../components/Skeleton';
import { useModal } from '../../context/ModalContext';
import type { Category } from '../../types';
import { validateRequired } from '../../utils/validation';
import styles from '../../styles/AdminPages.module.css';

export function AdminCategoriesPage() {
  const { confirmDelete, showSuccess, showError } = useModal();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const [newName, setNewName] = useState('');
  const [createError, setCreateError] = useState<string | undefined>(undefined);
  const [isCreating, setIsCreating] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editError, setEditError] = useState<string | undefined>(undefined);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const reload = useCallback(() => {
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setHasError(false);

    void getCategories()
      .then((list) => {
        if (!cancelled) {
          setCategories(list);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setHasError(true);
          setCategories([]);
          showError({
            title: 'Gagal Memuat Kategori',
            message: extractApiErrorMessage(
              err,
              'Daftar kategori tidak dapat dimuat dari server.',
            ),
            onRetry: reload,
          });
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick, reload, showError]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const trimmed = newName.trim();
    const validationErr =
      validateRequired(newName, 'Nama kategori') ??
      (trimmed.length < 2 ? 'Nama kategori minimal 2 karakter.' : undefined);

    if (validationErr) {
      setCreateError(validationErr);
      return;
    }

    setCreateError(undefined);
    setIsCreating(true);
    try {
      const created = await createCategory({ name: trimmed });
      setCategories((prev) => [...prev, created]);
      setNewName('');
      showSuccess({
        title: 'Kategori Ditambahkan',
        message: `Kategori "${created.name}" berhasil ditambahkan.`,
      });
    } catch (err: unknown) {
      const message = extractApiErrorMessage(
        err,
        'Gagal menambah kategori. Pastikan nama kategori belum ada.',
      );
      setCreateError(message);
      showError({
        title: 'Gagal Menambah Kategori',
        message,
      });
    } finally {
      setIsCreating(false);
    }
  }

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditError(undefined);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName('');
    setEditError(undefined);
  }

  async function handleSaveEdit(id: number) {
    const trimmed = editName.trim();
    const validationErr =
      validateRequired(editName, 'Nama kategori') ??
      (trimmed.length < 2 ? 'Nama kategori minimal 2 karakter.' : undefined);

    if (validationErr) {
      setEditError(validationErr);
      return;
    }

    setEditError(undefined);
    setIsSavingEdit(true);
    try {
      const updated = await updateCategory(id, { name: trimmed });
      setCategories((prev) =>
        prev.map((cat) => (cat.id === id ? updated : cat)),
      );
      cancelEdit();
      showSuccess({
        title: 'Kategori Diperbarui',
        message: `Nama kategori berhasil diubah menjadi "${updated.name}".`,
      });
    } catch (err: unknown) {
      const message = extractApiErrorMessage(
        err,
        'Gagal memperbarui kategori. Periksa kembali nama kategori.',
      );
      setEditError(message);
      showError({
        title: 'Gagal Memperbarui Kategori',
        message,
      });
    } finally {
      setIsSavingEdit(false);
    }
  }

  function handleDelete(cat: Category) {
    confirmDelete({
      title: 'Hapus Kategori?',
      message: `Kategori "${cat.name}" akan dihapus permanen. Kategori yang masih digunakan pada laporan barang tidak dapat dihapus.`,
      confirmLabel: 'Hapus',
      busyLabel: 'Menghapus...',
      onConfirm: async () => {
        setDeletingId(cat.id);
        try {
          await deleteCategory(cat.id);
          setCategories((prev) => prev.filter((item) => item.id !== cat.id));
          if (editingId === cat.id) {
            cancelEdit();
          }
          showSuccess({
            title: 'Kategori Dihapus',
            message: `Kategori "${cat.name}" berhasil dihapus.`,
          });
        } catch (err: unknown) {
          showError({
            title: 'Gagal Menghapus Kategori',
            message: extractApiErrorMessage(
              err,
              `Kategori "${cat.name}" tidak dapat dihapus.`,
            ),
          });
        } finally {
          setDeletingId(null);
        }
      },
    });
  }

  return (
    <section className={styles.page} aria-labelledby="admin-categories-heading">
      <AdminPageHeader
        headingId="admin-categories-heading"
        title="Kelola Kategori"
        subtitle="Tambah, ubah, atau hapus kategori barang untuk laporan temu.in."
        actions={
          <Link
            to="/admin/items"
            className={`${styles.btnOutline} ${styles.btnOutlineLg}`}
          >
            ← Kembali ke Laporan
          </Link>
        }
      />

      <div className={styles.card}>
        <h2 className={styles.sectionTitle}>Tambah Kategori Baru</h2>
        <form
          className={styles.inlineForm}
          onSubmit={handleCreate}
          noValidate
        >
          <div className={styles.inlineField}>
            <input
              type="text"
              aria-label="Nama kategori baru"
              aria-invalid={Boolean(createError) || undefined}
              placeholder="Contoh: Elektronik, Dokumen, Kunci..."
              className={
                createError
                  ? `${styles.input} ${styles.inputError}`
                  : styles.input
              }
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (createError) setCreateError(undefined);
              }}
            />
            <FieldError message={createError} />
          </div>
          <button
            type="submit"
            disabled={isCreating}
            className={styles.btnPrimary}
          >
            {isCreating ? 'Menambahkan...' : '+ Tambah Kategori'}
          </button>
        </form>
      </div>

      <div className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            Daftar Kategori ({categories.length})
          </h2>
        </div>

        {loading ? (
          <div className={styles.skeletonList} aria-busy="true">
            <Skeleton width="100%" height={48} borderRadius={10} />
            <Skeleton width="100%" height={48} borderRadius={10} />
            <Skeleton width="100%" height={48} borderRadius={10} />
          </div>
        ) : hasError ? (
          <div className={styles.emptyState} role="alert">
            <p className={styles.emptyTitle}>Gagal memuat kategori</p>
            <p className={styles.emptyDescription}>
              Periksa koneksi server lalu coba muat ulang.
            </p>
            <button
              type="button"
              onClick={reload}
              className={styles.btnOutline}
            >
              Coba Lagi
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className={styles.emptyState}>
            <p className={styles.emptyTitle}>Belum ada kategori</p>
            <p className={styles.emptyDescription}>
              Tambahkan kategori pertama melalui formulir di atas.
            </p>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={`${styles.table} ${styles.tableCompact}`}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nama Kategori</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => {
                  const isEditing = editingId === cat.id;
                  const isDeleting = deletingId === cat.id;

                  return (
                    <tr key={cat.id}>
                      <td className={styles.cellMuted}>#{cat.id}</td>
                      <td>
                        {isEditing ? (
                          <div className={styles.cellStack}>
                            <input
                              type="text"
                              aria-label="Edit nama kategori"
                              aria-invalid={Boolean(editError) || undefined}
                              className={
                                editError
                                  ? `${styles.input} ${styles.inputCompact} ${styles.inputError}`
                                  : `${styles.input} ${styles.inputCompact}`
                              }
                              value={editName}
                              onChange={(e) => {
                                setEditName(e.target.value);
                                if (editError) setEditError(undefined);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  void handleSaveEdit(cat.id);
                                } else if (e.key === 'Escape') {
                                  cancelEdit();
                                }
                              }}
                            />
                            <FieldError message={editError} />
                          </div>
                        ) : (
                          <span className={styles.cellPrimary}>{cat.name}</span>
                        )}
                      </td>
                      <td>
                        <div className={styles.actionsGroup}>
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                disabled={isSavingEdit}
                                onClick={() => void handleSaveEdit(cat.id)}
                                className={`${styles.btnPrimary} ${styles.btnPrimarySm}`}
                              >
                                {isSavingEdit ? 'Menyimpan...' : 'Simpan'}
                              </button>
                              <button
                                type="button"
                                disabled={isSavingEdit}
                                onClick={cancelEdit}
                                className={styles.btnOutline}
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => startEdit(cat)}
                                className={styles.btnOutline}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => handleDelete(cat)}
                                className={styles.btnDanger}
                              >
                                {isDeleting ? 'Menghapus...' : 'Hapus'}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

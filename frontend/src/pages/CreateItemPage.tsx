import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getCategories } from '../api/categories';
import { createItem } from '../api/items';
import { ItemReportForm } from '../components/ItemReportForm';
import { useModal } from '../context/ModalContext';
import type { Category } from '../types';
import { readFromNav, readReturnTo } from '../utils/navigation';

export function CreateItemPage() {
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const isAdminRoute = routeLocation.pathname.startsWith('/admin');
  const fromNav = readFromNav(routeLocation.state);
  const returnTo = readReturnTo(routeLocation.state);
  const cancelPath =
    returnTo ?? fromNav ?? (isAdminRoute ? '/admin/items' : '/my-reports');
  const { showSuccess, showError } = useModal();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const retryLoad = useCallback(() => {
    setRetryTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    void getCategories()
      .then((list) => {
        if (!cancelled) {
          setCategories(list);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCategories([]);
          setLoadError('Gagal memuat data kategori.');
          showError({
            title: 'Gagal Memuat Data',
            message: 'Daftar kategori tidak dapat dimuat dari server.',
            onRetry: retryLoad,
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
  }, [retryTick, retryLoad, showError]);

  async function handleCreate(formData: FormData) {
    const created = await createItem(formData);
    navigate(isAdminRoute ? `/admin/items/${created.id}` : `/items/${created.id}`, {
      state: isAdminRoute
        ? { returnTo: '/admin/items' }
        : fromNav
          ? { fromNav }
          : undefined,
    });
    showSuccess({
      title: 'Laporan Berhasil Dibuat',
      message: `Laporan "${created.name}" telah berhasil dipublikasikan.`,
    });
  }

  return (
    <ItemReportForm
      headingId="create-item-heading"
      title="Buat Laporan"
      subtitle="Isi informasi barang dengan jelas dan lengkap."
      categories={categories}
      loading={loading}
      loadError={loadError}
      onRetryLoad={retryLoad}
      submitLabel="Kirim Laporan"
      submittingLabel="Mengirim..."
      cancelTo={cancelPath}
      submitErrorMessage="Gagal mengirim laporan. Periksa kembali isian form."
      onSubmit={handleCreate}
    />
  );
}

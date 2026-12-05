import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { getCategories } from '../api/categories';
import { getItemById, updateItem } from '../api/items';
import {
  ItemReportForm,
  type ItemReportFormValues,
} from '../components/ItemReportForm';
import { useModal } from '../context/ModalContext';
import type { Category, Item } from '../types';
import { formatEventDate } from '../utils/date';
import { readFromNav } from '../utils/navigation';

export function EditItemPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const fromNav = readFromNav(routeLocation.state);
  const backPath = fromNav ?? '/my-reports';
  const { showSuccess, showError } = useModal();

  const [categories, setCategories] = useState<Category[]>([]);
  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);

  const retryLoad = useCallback(() => {
    setRetryTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setLoadError('Laporan tidak ditemukan.');
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    void Promise.all([getCategories(), getItemById(id)])
      .then(([cats, fetchedItem]) => {
        if (!cancelled) {
          setCategories(cats);
          setItem(fetchedItem);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setItem(null);
          setLoadError('Gagal memuat data laporan yang akan diedit.');
          showError({
            title: 'Gagal Memuat Laporan',
            message: 'Data laporan yang akan diedit tidak dapat dimuat.',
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
  }, [id, retryTick, retryLoad, showError]);

  const initialValues = useMemo<ItemReportFormValues | undefined>(() => {
    if (!item) return undefined;
    return {
      type: item.type,
      name: item.name,
      categoryId: String(item.categoryId),
      location: item.location,
      eventDate: item.eventDate ? formatEventDate(item.eventDate) : '',
      description: item.description,
    };
  }, [item]);

  async function handleUpdate(formData: FormData) {
    if (!id) return;
    await updateItem(id, formData);
    navigate(backPath);
    showSuccess({
      title: 'Perubahan Disimpan',
      message: 'Informasi laporan barang berhasil diperbarui.',
    });
  }

  return (
    <ItemReportForm
      headingId="edit-item-heading"
      title="Edit Laporan"
      subtitle="Isi informasi barang dengan jelas dan lengkap."
      categories={categories}
      loading={loading}
      loadError={loadError}
      onRetryLoad={retryLoad}
      initialValues={initialValues}
      submitLabel="Simpan Perubahan"
      submittingLabel="Menyimpan..."
      cancelTo={backPath}
      submitErrorMessage="Gagal menyimpan perubahan."
      onSubmit={handleUpdate}
    />
  );
}

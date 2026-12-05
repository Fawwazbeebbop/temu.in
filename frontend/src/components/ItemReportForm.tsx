import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ITEM_TYPE_OPTIONS } from '../constants/items';
import { useModal } from '../context/ModalContext';
import type { Category, ItemType } from '../types';
import { validateRequired } from '../utils/validation';
import { DatePicker } from './DatePicker';
import { Dropdown, type DropdownOption } from './Dropdown';
import { FieldError } from './FieldError';
import { Skeleton } from './Skeleton';
import styles from '../styles/ItemForm.module.css';

export interface ItemReportFormValues {
  type: ItemType | '';
  name: string;
  categoryId: string;
  location: string;
  eventDate: string;
  description: string;
}

type FormErrors = Partial<Record<keyof ItemReportFormValues, string>>;

export interface ItemReportFormProps {
  headingId: string;
  title: string;
  subtitle: string;
  categories: Category[];
  loading: boolean;
  loadError?: string | null;
  onRetryLoad?: () => void;
  initialValues?: ItemReportFormValues;
  submitLabel: string;
  submittingLabel: string;
  cancelTo: string;
  submitErrorMessage: string;
  onSubmit: (formData: FormData) => Promise<void>;
}

const EMPTY_VALUES: ItemReportFormValues = {
  type: '',
  name: '',
  categoryId: '',
  location: '',
  eventDate: '',
  description: '',
};

function ItemFormSkeleton() {
  return (
    <div className={styles.skeletonForm} aria-busy="true" aria-label="Memuat form">
      <Skeleton width="100%" height={44} borderRadius={10} />
      <div className={styles.rowTwo}>
        <Skeleton width="100%" height={44} borderRadius={10} />
        <Skeleton width="100%" height={44} borderRadius={10} />
      </div>
      <div className={styles.rowTwo}>
        <Skeleton width="100%" height={44} borderRadius={10} />
        <Skeleton width="100%" height={44} borderRadius={10} />
      </div>
      <Skeleton width="100%" height={112} borderRadius={10} />
      <Skeleton width="100%" height={44} borderRadius={10} />
    </div>
  );
}

export function ItemReportForm({
  headingId,
  title,
  subtitle,
  categories,
  loading,
  loadError = null,
  onRetryLoad,
  initialValues,
  submitLabel,
  submittingLabel,
  cancelTo,
  submitErrorMessage,
  onSubmit,
}: ItemReportFormProps) {
  const formId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { showError } = useModal();

  const [values, setValues] = useState<ItemReportFormValues>(
    initialValues ?? EMPTY_VALUES,
  );
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialValues) {
      setValues(initialValues);
      setFieldErrors({});
    }
  }, [initialValues]);

  const categoryOptions: DropdownOption[] = categories.map((cat) => ({
    value: String(cat.id),
    label: cat.name,
  }));

  function updateField<K extends keyof ItemReportFormValues>(
    key: K,
    nextValue: ItemReportFormValues[K],
  ) {
    setValues((prev) => ({ ...prev, [key]: nextValue }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: FormErrors = {
      type: values.type ? undefined : 'Jenis laporan wajib dipilih.',
      name: validateRequired(values.name, 'Nama barang'),
      categoryId: values.categoryId ? undefined : 'Kategori wajib dipilih.',
      location: validateRequired(values.location, 'Lokasi'),
      eventDate: values.eventDate ? undefined : 'Tanggal kejadian wajib diisi.',
      description: validateRequired(values.description, 'Deskripsi barang'),
    };

    if (Object.values(nextErrors).some(Boolean)) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setError(null);
    setIsSubmitting(true);

    const fd = new FormData();
    fd.append('type', values.type);
    fd.append('name', values.name.trim());
    fd.append('categoryId', values.categoryId);
    fd.append('location', values.location.trim());
    fd.append('eventDate', values.eventDate);
    fd.append('description', values.description.trim());
    if (image) {
      fd.append('image', image);
    }

    try {
      await onSubmit(fd);
    } catch {
      setError(submitErrorMessage);
      showError({
        title: 'Gagal Menyimpan Laporan',
        message: submitErrorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className={styles.page} aria-labelledby={headingId}>
      <header className={styles.header}>
        <h1 id={headingId} className={styles.title}>
          {title}
        </h1>
        <p className={styles.subtitle}>{subtitle}</p>
      </header>

      <div className={styles.card}>
        {loading ? (
          <>
            <p className={styles.infoBanner}>
              Hindari mencantumkan data pribadi sensitif pada laporan publik.
            </p>
            <ItemFormSkeleton />
          </>
        ) : loadError ? (
          <div className={styles.stateBox} role="alert">
            <p className={styles.stateTitle}>{loadError}</p>
            <p className={styles.stateDescription}>
              Periksa koneksi server lalu coba muat ulang.
            </p>
            <div className={styles.stateActions}>
              {onRetryLoad && (
                <button
                  type="button"
                  onClick={onRetryLoad}
                  className={styles.retryButton}
                >
                  Coba Lagi
                </button>
              )}
              <Link to={cancelTo} className={styles.cancelButton}>
                Kembali
              </Link>
            </div>
          </div>
        ) : (
          <>
            <p className={styles.infoBanner}>
              Hindari mencantumkan data pribadi sensitif pada laporan publik.
            </p>

            {error && (
              <p className={styles.errorBanner} role="alert">
                {error}
              </p>
            )}

            <form className={styles.form} onSubmit={handleFormSubmit} noValidate>
              <div className={styles.field}>
                <label htmlFor={`${formId}-type`} className={styles.label}>
                  Jenis laporan
                </label>
                <Dropdown
                  id={`${formId}-type`}
                  value={values.type}
                  onChange={(type) => updateField('type', type)}
                  options={ITEM_TYPE_OPTIONS}
                  placeholder="Pilih jenis laporan"
                  ariaLabel="Jenis laporan"
                  hasError={Boolean(fieldErrors.type)}
                />
                <FieldError message={fieldErrors.type} />
              </div>

              <div className={styles.rowTwo}>
                <div className={styles.field}>
                  <label htmlFor={`${formId}-name`} className={styles.label}>
                    Nama barang
                  </label>
                  <input
                    id={`${formId}-name`}
                    type="text"
                    aria-invalid={Boolean(fieldErrors.name) || undefined}
                    className={
                      fieldErrors.name
                        ? `${styles.input} ${styles.inputError}`
                        : styles.input
                    }
                    value={values.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="Masukkan nama barang"
                  />
                  <FieldError message={fieldErrors.name} />
                </div>

                <div className={styles.field}>
                  <label
                    htmlFor={`${formId}-category`}
                    className={styles.label}
                  >
                    Kategori
                  </label>
                  <Dropdown
                    id={`${formId}-category`}
                    value={values.categoryId}
                    onChange={(categoryId) =>
                      updateField('categoryId', categoryId)
                    }
                    options={categoryOptions}
                    placeholder="Pilih kategori"
                    ariaLabel="Kategori"
                    hasError={Boolean(fieldErrors.categoryId)}
                  />
                  <FieldError message={fieldErrors.categoryId} />
                </div>
              </div>

              <div className={styles.rowTwo}>
                <div className={styles.field}>
                  <label
                    htmlFor={`${formId}-location`}
                    className={styles.label}
                  >
                    Lokasi
                  </label>
                  <input
                    id={`${formId}-location`}
                    type="text"
                    aria-invalid={Boolean(fieldErrors.location) || undefined}
                    className={
                      fieldErrors.location
                        ? `${styles.input} ${styles.inputError}`
                        : styles.input
                    }
                    value={values.location}
                    onChange={(e) => updateField('location', e.target.value)}
                    placeholder="Masukkan lokasi"
                  />
                  <FieldError message={fieldErrors.location} />
                </div>

                <div className={styles.field}>
                  <label htmlFor={`${formId}-date`} className={styles.label}>
                    Tanggal kejadian
                  </label>
                  <DatePicker
                    id={`${formId}-date`}
                    value={values.eventDate}
                    onChange={(eventDate) => updateField('eventDate', eventDate)}
                    ariaLabel="Tanggal kejadian"
                    hasError={Boolean(fieldErrors.eventDate)}
                  />
                  <FieldError message={fieldErrors.eventDate} />
                </div>
              </div>

              <div className={styles.field}>
                <label
                  htmlFor={`${formId}-description`}
                  className={styles.label}
                >
                  Deskripsi
                </label>
                <textarea
                  id={`${formId}-description`}
                  rows={4}
                  aria-invalid={Boolean(fieldErrors.description) || undefined}
                  className={
                    fieldErrors.description
                      ? `${styles.textarea} ${styles.textareaError}`
                      : styles.textarea
                  }
                  value={values.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Jelaskan ciri-ciri barang..."
                />
                <FieldError message={fieldErrors.description} />
              </div>

              <div className={styles.field}>
                <label htmlFor={`${formId}-image`} className={styles.label}>
                  Foto barang (opsional)
                </label>
                <div className={styles.fileControl}>
                  <label
                    htmlFor={`${formId}-image`}
                    className={styles.fileTrigger}
                  >
                    <input
                      ref={fileInputRef}
                      id={`${formId}-image`}
                      type="file"
                      accept="image/*"
                      className={styles.fileInputHidden}
                      onChange={(e) => setImage(e.target.files?.[0] ?? null)}
                    />
                    <span
                      className={
                        image
                          ? `${styles.fileText} ${styles.fileTextSelected}`
                          : styles.fileText
                      }
                    >
                      {image ? image.name : 'Pilih file gambar'}
                    </span>
                  </label>
                  {image && (
                    <button
                      type="button"
                      className={styles.fileClearButton}
                      onClick={() => {
                        setImage(null);
                        if (fileInputRef.current) {
                          fileInputRef.current.value = '';
                        }
                      }}
                    >
                      Hapus
                    </button>
                  )}
                </div>
                <p className={styles.helperText}>
                  Foto hanya disimpan sementara dalam prototipe.
                </p>
              </div>

              <div className={styles.actions}>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={styles.submitButton}
                >
                  {isSubmitting ? submittingLabel : submitLabel}
                </button>
                <Link to={cancelTo} className={styles.cancelButton}>
                  Batal
                </Link>
              </div>
            </form>
          </>
        )}
      </div>
    </section>
  );
}

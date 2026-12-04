import { useEffect, useState } from 'react';
import { getCategories } from '../api/categories';
import { getItems } from '../api/items';
import type { Category, Item, ItemType } from '../types';

const SEARCH_DEBOUNCE_MS = 250;

export function useItemCatalog(limit: number) {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [type, setType] = useState<ItemType | ''>('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQ(q.trim());
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    let cancelled = false;
    void getCategories()
      .then((data) => {
        if (!cancelled) setCategories(data);
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setHasError(false);

    void getItems({
      q: debouncedQ,
      type,
      categoryId,
      limit,
      sort: 'newest',
    })
      .then((res) => {
        if (!cancelled) {
          setItems(res.data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasError(true);
          setItems([]);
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
  }, [debouncedQ, type, categoryId, limit, retryTick]);

  const hasActiveFilters = Boolean(q || type || categoryId);

  function resetFilters() {
    setQ('');
    setDebouncedQ('');
    setType('');
    setCategoryId('');
  }

  function retry() {
    setRetryTick((prev) => prev + 1);
  }

  return {
    items,
    categories,
    q,
    setQ,
    type,
    setType,
    categoryId,
    setCategoryId,
    loading,
    hasError,
    hasActiveFilters,
    resetFilters,
    retry,
  };
}

import { apiClient } from './client';
import type { Item, ItemStatus, ItemType, PaginatedResponse } from '../types';

export interface GetItemsParams {
  q?: string;
  type?: ItemType | '';
  categoryId?: number | '';
  status?: ItemStatus;
  page?: number;
  limit?: number;
  sort?: 'newest' | 'oldest';
}

export async function getItems(
  params: GetItemsParams = {},
): Promise<PaginatedResponse<Item>> {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== undefined),
  );
  const { data } = await apiClient.get<PaginatedResponse<Item>>('/items', {
    params: cleanParams,
  });
  return data;
}

export async function getMyItems(): Promise<Item[]> {
  const { data } = await apiClient.get<Item[]>('/items/me');
  return data;
}

export async function getItemById(id: number | string): Promise<Item> {
  const { data } = await apiClient.get<Item>(`/items/${id}`);
  return data;
}

export async function createItem(formData: FormData): Promise<Item> {
  const { data } = await apiClient.post<Item>('/items', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function updateItem(
  id: number | string,
  formData: FormData,
): Promise<Item> {
  const { data } = await apiClient.patch<Item>(`/items/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function deleteItem(id: number | string): Promise<{ message: string }> {
  const { data } = await apiClient.delete<{ message: string }>(`/items/${id}`);
  return data;
}

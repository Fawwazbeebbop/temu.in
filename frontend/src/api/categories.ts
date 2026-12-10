import { apiClient } from './client';
import type { Category } from '../types';

export interface CategoryPayload {
  name: string;
}

export async function getCategories(): Promise<Category[]> {
  const { data } = await apiClient.get<Category[]>('/categories');
  return data;
}

export async function createCategory(
  payload: CategoryPayload,
): Promise<Category> {
  const { data } = await apiClient.post<Category>('/categories', payload);
  return data;
}

export async function updateCategory(
  id: number,
  payload: CategoryPayload,
): Promise<Category> {
  const { data } = await apiClient.patch<Category>(
    `/categories/${id}`,
    payload,
  );
  return data;
}

export async function deleteCategory(id: number): Promise<{ message: string }> {
  const { data } = await apiClient.delete<{ message: string }>(
    `/categories/${id}`,
  );
  return data;
}

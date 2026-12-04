import { apiClient } from './client';
import type { User } from '../types';

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
}

export async function getMyProfile(): Promise<User> {
  const { data } = await apiClient.get<User>('/users/me');
  return data;
}

export async function updateMyProfile(payload: UpdateProfilePayload): Promise<User> {
  const { data } = await apiClient.patch<User>('/users/me', payload);
  return data;
}

import { apiClient } from './client';
import type { User } from '../types';

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
}

export interface UpdatePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface UpdatePasswordResponse {
  message: string;
  accessToken: string;
}

export async function getMyProfile(): Promise<User> {
  const { data } = await apiClient.get<User>('/users/me');
  return data;
}

export async function updateMyProfile(
  payload: UpdateProfilePayload,
): Promise<User> {
  const { data } = await apiClient.patch<User>('/users/me', payload);
  return data;
}

export async function updateMyPassword(
  payload: UpdatePasswordPayload,
): Promise<UpdatePasswordResponse> {
  const { data } = await apiClient.patch<UpdatePasswordResponse>(
    '/users/me/password',
    payload,
  );
  return data;
}

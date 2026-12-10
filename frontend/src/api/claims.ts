import { apiClient } from './client';
import type { Claim } from '../types';

export async function createClaim(
  itemId: number | string,
  payload: { proofDescription: string },
): Promise<Claim> {
  const { data } = await apiClient.post<Claim>(
    `/items/${itemId}/claims`,
    payload,
  );
  return data;
}

export async function getMyClaims(): Promise<Claim[]> {
  const { data } = await apiClient.get<Claim[]>('/claims/me');
  return data;
}

export async function getIncomingClaims(): Promise<Claim[]> {
  const { data } = await apiClient.get<Claim[]>('/claims/incoming');
  return data;
}

export async function approveClaim(claimId: number | string): Promise<Claim> {
  const { data } = await apiClient.patch<Claim>(`/claims/${claimId}/approve`);
  return data;
}

export async function rejectClaim(
  claimId: number | string,
  reason?: string,
): Promise<Claim> {
  const payload = reason?.trim() ? { reason: reason.trim() } : undefined;
  const { data } = await apiClient.patch<Claim>(
    `/claims/${claimId}/reject`,
    payload,
  );
  return data;
}

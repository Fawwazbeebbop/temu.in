import { describe, expect, it } from 'vitest';
import {
  canAccessPath,
  getHomePathForRole,
  resolvePostLoginPath,
} from './auth';

describe('auth navigation utilities', () => {
  it('returns correct home path per role', () => {
    expect(getHomePathForRole('USER')).toBe('/');
    expect(getHomePathForRole('ADMIN')).toBe('/admin');
  });

  it('prevents USER from accessing /admin paths', () => {
    expect(canAccessPath('USER', '/admin')).toBe(false);
    expect(canAccessPath('USER', '/admin/users')).toBe(false);
    expect(canAccessPath('ADMIN', '/admin')).toBe(true);
  });

  it('resolves post-login redirect safely according to role', () => {
    expect(
      resolvePostLoginPath('USER', { from: { pathname: '/admin/items' } }),
    ).toBe('/');
    expect(
      resolvePostLoginPath('USER', { from: { pathname: '/my-reports' } }),
    ).toBe('/my-reports');
    expect(
      resolvePostLoginPath('ADMIN', { from: { pathname: '/admin/claims' } }),
    ).toBe('/admin/claims');
    expect(resolvePostLoginPath('ADMIN', null)).toBe('/admin');
  });
});

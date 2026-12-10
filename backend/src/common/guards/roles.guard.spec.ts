import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { UserRole } from '../enums/role.enum';

function createMockContext(user?: {
  id: number;
  role: UserRole;
}): ExecutionContext {
  return {
    getHandler: () => (() => undefined) as unknown,
    getClass: () => class DummyController {},
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  let reflector: jest.Mocked<Pick<Reflector, 'getAllAndOverride'>>;
  let guard: RolesGuard;

  beforeEach(() => {
    reflector = {
      getAllAndOverride: jest.fn(),
    };
    guard = new RolesGuard(reflector as unknown as Reflector);
  });

  it('allows access when no roles metadata is defined', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    expect(guard.canActivate(createMockContext())).toBe(true);

    reflector.getAllAndOverride.mockReturnValue([]);
    expect(guard.canActivate(createMockContext())).toBe(true);
  });

  it('allows access when user role matches required role', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.ADMIN]);
    const ctx = createMockContext({ id: 1, role: UserRole.ADMIN });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('throws UnauthorizedException when request.user is missing on role-protected route', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.ADMIN]);
    const ctx = createMockContext(undefined);

    expect(() => guard.canActivate(ctx)).toThrow(UnauthorizedException);
  });

  it('throws ForbiddenException with Indonesian message when role does not match', () => {
    reflector.getAllAndOverride.mockReturnValue([UserRole.ADMIN]);
    const ctx = createMockContext({ id: 2, role: UserRole.USER });

    expect(() => guard.canActivate(ctx)).toThrow(
      new ForbiddenException(
        'Anda tidak memiliki akses untuk melakukan aksi ini',
      ),
    );
  });
});

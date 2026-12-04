import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { UserRole } from '../common/enums/role.enum';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: jest.Mocked<Partial<UsersService>>;
  let jwtService: jest.Mocked<Partial<JwtService>>;

  beforeEach(() => {
    usersService = {
      findByEmail: jest.fn(),
      findByEmailWithPassword: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
    };
    jwtService = {
      sign: jest.fn().mockReturnValue('signed-jwt-token'),
    };
    authService = new AuthService(
      usersService as UsersService,
      jwtService as JwtService,
    );
  });

  it('registers a new user and returns accessToken', async () => {
    (usersService.findByEmail as jest.Mock).mockResolvedValue(null);
    (usersService.create as jest.Mock).mockResolvedValue({
      id: 1,
      name: 'Budi',
      email: 'budi@example.com',
      role: UserRole.USER,
    });

    const result = await authService.register({
      name: 'Budi',
      email: 'budi@example.com',
      password: 'password123',
    });

    expect(result.accessToken).toBe('signed-jwt-token');
    expect(result.user.email).toBe('budi@example.com');
  });

  it('rejects duplicate email during registration', async () => {
    (usersService.findByEmail as jest.Mock).mockResolvedValue({ id: 1 });

    await expect(
      authService.register({
        name: 'Budi',
        email: 'budi@example.com',
        password: 'password123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('validates credentials on login', async () => {
    const hash = await bcrypt.hash('secret123', 4);
    (usersService.findByEmailWithPassword as jest.Mock).mockResolvedValue({
      id: 2,
      email: 'demo@example.com',
      passwordHash: hash,
      role: UserRole.USER,
    });
    (usersService.findById as jest.Mock).mockResolvedValue({
      id: 2,
      name: 'Demo',
      email: 'demo@example.com',
      role: UserRole.USER,
    });

    const ok = await authService.login({
      email: 'demo@example.com',
      password: 'secret123',
    });
    expect(ok.accessToken).toBe('signed-jwt-token');

    await expect(
      authService.login({
        email: 'demo@example.com',
        password: 'wrong-password',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});

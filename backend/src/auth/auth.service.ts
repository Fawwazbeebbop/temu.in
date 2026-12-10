import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const created = await this.usersService.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
    });
    const safeUser =
      (await this.usersService.findByIdForAuth?.(created.id)) ?? created;

    return this.buildAuthResponse(safeUser);
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const isPasswordValid = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email atau password salah');
    }

    if (user.isActive === false) {
      throw new ForbiddenException(
        'Akun Anda telah dinonaktifkan. Hubungi administrator.',
      );
    }

    const safeUser =
      (await this.usersService.findByIdForAuth?.(user.id)) ??
      (await this.usersService.findById(user.id));
    return this.buildAuthResponse(safeUser);
  }

  async me(userId: number) {
    return this.usersService.findById(userId);
  }

  async logout(userId: number): Promise<{ message: string }> {
    await this.usersService.incrementTokenVersion(userId);
    return { message: 'Berhasil keluar dan mencabut sesi aktif' };
  }

  issueAccessToken(
    user: Pick<User, 'id' | 'email' | 'role' | 'tokenVersion'>,
  ): string {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tokenVersion: user.tokenVersion ?? 0,
    };
    return this.jwtService.sign(payload);
  }

  private buildAuthResponse(user: User) {
    return {
      accessToken: this.issueAccessToken(user),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive ?? true,
      },
    };
  }
}

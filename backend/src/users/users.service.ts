import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
  ) {}

  async findById(id: number): Promise<User> {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }
    return user;
  }

  async findByIdForAuth(id: number): Promise<User> {
    const user = await this.usersRepo
      .createQueryBuilder('user')
      .addSelect('user.tokenVersion')
      .where('user.id = :id', { id })
      .getOne();
    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepo.findOne({
      where: { email: email.toLowerCase().trim() },
    });
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepo
      .createQueryBuilder('user')
      .addSelect(['user.passwordHash', 'user.tokenVersion'])
      .where('user.email = :email', { email: email.toLowerCase().trim() })
      .getOne();
  }

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<User> {
    const entity = this.usersRepo.create({
      name: data.name.trim(),
      email: data.email.toLowerCase().trim(),
      passwordHash: data.passwordHash,
    });
    const saved = await this.usersRepo.save(entity);
    return this.findById(saved.id);
  }

  async updateProfile(userId: number, dto: UpdateProfileDto): Promise<User> {
    const user = await this.findById(userId);

    if (dto.email) {
      const normalizedEmail = dto.email.toLowerCase().trim();
      if (normalizedEmail !== user.email) {
        const existing = await this.findByEmail(normalizedEmail);
        if (existing && existing.id !== userId) {
          throw new ConflictException('Email sudah digunakan oleh akun lain');
        }
        user.email = normalizedEmail;
      }
    }

    if (dto.name !== undefined) {
      user.name = dto.name.trim();
    }

    await this.usersRepo.save(user);
    return this.findById(userId);
  }

  async changePassword(userId: number, dto: UpdatePasswordDto): Promise<User> {
    const user = await this.usersRepo
      .createQueryBuilder('user')
      .addSelect(['user.passwordHash', 'user.tokenVersion'])
      .where('user.id = :id', { id: userId })
      .getOne();

    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }

    const valid = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!valid) {
      throw new BadRequestException('Password saat ini tidak sesuai');
    }

    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException(
        'Password baru harus berbeda dari password saat ini',
      );
    }

    user.passwordHash = await bcrypt.hash(dto.newPassword, 10);
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    await this.usersRepo.save(user);

    return this.findByIdForAuth(userId);
  }

  async incrementTokenVersion(userId: number): Promise<void> {
    await this.usersRepo.increment({ id: userId }, 'tokenVersion', 1);
  }
}

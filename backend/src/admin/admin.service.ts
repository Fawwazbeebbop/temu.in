import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { AdminAuditLog } from '../audit/entities/admin-audit-log.entity';
import { Claim } from '../claims/entities/claim.entity';
import { JwtUserPayload } from '../common/decorators/current-user.decorator';
import { PaginatedResult } from '../common/dto/pagination-query.dto';
import { ClaimStatus } from '../common/enums/claim-status.enum';
import { ItemStatus } from '../common/enums/item-status.enum';
import { ItemType } from '../common/enums/item-type.enum';
import { UserRole } from '../common/enums/role.enum';
import { Item } from '../items/entities/item.entity';
import { ItemsService } from '../items/items.service';
import { User } from '../users/entities/user.entity';
import {
  QueryAdminClaimsDto,
  QueryAdminItemsDto,
  QueryAdminUsersDto,
  QueryAuditLogsDto,
} from './dto/admin-query.dto';

export interface AdminStatsResponse {
  users: {
    total: number;
    admins: number;
  };
  items: {
    total: number;
    open: number;
    claimed: number;
    lost: number;
    found: number;
  };
  claims: {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
  };
}

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(Item)
    private readonly itemsRepo: Repository<Item>,
    @InjectRepository(Claim)
    private readonly claimsRepo: Repository<Claim>,
    private readonly itemsService: ItemsService,
    @Optional()
    private readonly auditService?: AuditService,
  ) {}

  async getStats(): Promise<AdminStatsResponse> {
    const [userRows, itemRows, claimRows] = await Promise.all([
      this.usersRepo
        .createQueryBuilder('user')
        .select('user.role', 'role')
        .addSelect('COUNT(user.id)', 'cnt')
        .groupBy('user.role')
        .getRawMany<{ role: UserRole; cnt: string | number }>(),
      this.itemsRepo
        .createQueryBuilder('item')
        .select('item.type', 'type')
        .addSelect('item.status', 'status')
        .addSelect('COUNT(item.id)', 'cnt')
        .groupBy('item.type')
        .addGroupBy('item.status')
        .getRawMany<{
          type: ItemType;
          status: ItemStatus;
          cnt: string | number;
        }>(),
      this.claimsRepo
        .createQueryBuilder('claim')
        .select('claim.status', 'status')
        .addSelect('COUNT(claim.id)', 'cnt')
        .groupBy('claim.status')
        .getRawMany<{ status: ClaimStatus; cnt: string | number }>(),
    ]);

    const users = { total: 0, admins: 0 };
    for (const row of userRows) {
      const count = Number(row.cnt) || 0;
      users.total += count;
      if (row.role === UserRole.ADMIN) {
        users.admins += count;
      }
    }

    const items = { total: 0, open: 0, claimed: 0, lost: 0, found: 0 };
    for (const row of itemRows) {
      const count = Number(row.cnt) || 0;
      items.total += count;
      if (row.status === ItemStatus.OPEN) {
        items.open += count;
      } else if (row.status === ItemStatus.CLAIMED) {
        items.claimed += count;
      }
      if (row.type === ItemType.LOST) {
        items.lost += count;
      } else if (row.type === ItemType.FOUND) {
        items.found += count;
      }
    }

    const claims = { total: 0, pending: 0, approved: 0, rejected: 0 };
    for (const row of claimRows) {
      const count = Number(row.cnt) || 0;
      claims.total += count;
      if (row.status === ClaimStatus.PENDING) {
        claims.pending += count;
      } else if (row.status === ClaimStatus.APPROVED) {
        claims.approved += count;
      } else if (row.status === ClaimStatus.REJECTED) {
        claims.rejected += count;
      }
    }

    return { users, items, claims };
  }

  async findUsers(query: QueryAdminUsersDto): Promise<PaginatedResult<User>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.usersRepo
      .createQueryBuilder('user')
      .select([
        'user.id',
        'user.name',
        'user.email',
        'user.role',
        'user.isActive',
        'user.createdAt',
        'user.updatedAt',
      ]);

    if (query.role) {
      qb.andWhere('user.role = :role', { role: query.role });
    }

    if (query.search && query.search.trim().length > 0) {
      const search = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(user.name) LIKE :search OR LOWER(user.email) LIKE :search)',
        { search },
      );
    }

    qb.orderBy('user.createdAt', 'DESC').addOrderBy('user.id', 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return this.toPaginatedResult(data, total, page, limit);
  }

  async updateUserRole(
    targetUserId: number,
    newRole: UserRole,
    currentAdmin: JwtUserPayload | number,
  ): Promise<User> {
    const adminId =
      typeof currentAdmin === 'number' ? currentAdmin : currentAdmin.id;
    const adminEmail =
      typeof currentAdmin === 'number' ? 'admin' : currentAdmin.email;

    const user = await this.usersRepo.findOne({ where: { id: targetUserId } });
    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }

    if (targetUserId === adminId && newRole !== UserRole.ADMIN) {
      throw new BadRequestException(
        'Anda tidak dapat menurunkan role Anda sendiri',
      );
    }

    if (user.role === UserRole.ADMIN && newRole !== UserRole.ADMIN) {
      const adminCount = await this.usersRepo.count({
        where: { role: UserRole.ADMIN },
      });
      if (adminCount <= 1) {
        throw new BadRequestException(
          'Tidak dapat menurunkan role admin terakhir',
        );
      }
    }

    const prevRole = user.role;
    user.role = newRole;
    const saved = await this.usersRepo.save(user);

    await this.auditService?.record({
      adminId,
      adminEmail,
      action: 'UPDATE_USER_ROLE',
      targetType: 'USER',
      targetId: targetUserId,
      details: `Mengubah role "${user.email}" dari ${prevRole} menjadi ${newRole}`,
    });

    return saved;
  }

  async updateUserStatus(
    targetUserId: number,
    isActive: boolean,
    currentAdmin: JwtUserPayload,
  ): Promise<User> {
    const user = await this.usersRepo
      .createQueryBuilder('user')
      .addSelect('user.tokenVersion')
      .where('user.id = :id', { id: targetUserId })
      .getOne();

    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan');
    }

    if (targetUserId === currentAdmin.id && !isActive) {
      throw new BadRequestException(
        'Anda tidak dapat menonaktifkan akun Anda sendiri',
      );
    }

    if (user.role === UserRole.ADMIN && !isActive) {
      const activeAdminCount = await this.usersRepo.count({
        where: { role: UserRole.ADMIN, isActive: true },
      });
      if (activeAdminCount <= 1) {
        throw new BadRequestException(
          'Tidak dapat menonaktifkan admin aktif terakhir',
        );
      }
    }

    user.isActive = isActive;
    if (!isActive) {
      user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    }
    await this.usersRepo.save(user);

    await this.auditService?.record({
      adminId: currentAdmin.id,
      adminEmail: currentAdmin.email,
      action: 'UPDATE_USER_STATUS',
      targetType: 'USER',
      targetId: targetUserId,
      details: `${isActive ? 'Mengaktifkan' : 'Menonaktifkan'} akun "${user.email}"`,
    });

    const refreshed = await this.usersRepo.findOne({
      where: { id: targetUserId },
    });
    return refreshed!;
  }

  async findClaims(
    query: QueryAdminClaimsDto,
  ): Promise<PaginatedResult<Claim>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.claimsRepo
      .createQueryBuilder('claim')
      .leftJoinAndSelect('claim.item', 'item')
      .leftJoinAndSelect('item.category', 'category')
      .leftJoin('item.reporter', 'reporter')
      .addSelect(['reporter.id', 'reporter.name', 'reporter.email'])
      .leftJoin('claim.claimant', 'claimant')
      .addSelect(['claimant.id', 'claimant.name', 'claimant.email']);

    if (query.status) {
      qb.andWhere('claim.status = :status', { status: query.status });
    }

    qb.orderBy('claim.createdAt', 'DESC').addOrderBy('claim.id', 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return this.toPaginatedResult(data, total, page, limit);
  }

  async findItems(query: QueryAdminItemsDto): Promise<PaginatedResult<Item>> {
    return this.itemsService.findAll(
      {
        page: query.page ?? 1,
        limit: query.limit ?? 10,
        q: query.search,
        status: query.status,
        type: query.type,
        categoryId: query.categoryId,
        sort: query.sort ?? 'newest',
      },
      { includeReporterEmail: true },
    );
  }

  async findAuditLogs(
    query: QueryAuditLogsDto,
  ): Promise<PaginatedResult<AdminAuditLog>> {
    if (!this.auditService) {
      return this.toPaginatedResult([], 0, query.page ?? 1, query.limit ?? 15);
    }
    return this.auditService.findAll({
      page: query.page ?? 1,
      limit: query.limit ?? 15,
      action: query.action,
    });
  }

  private toPaginatedResult<T>(
    data: T[],
    total: number,
    page: number,
    limit: number,
  ): PaginatedResult<T> {
    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginatedResult } from '../common/dto/pagination-query.dto';
import { AdminAuditLog } from './entities/admin-audit-log.entity';

export interface RecordAuditLogInput {
  adminId: number;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId?: number | null;
  details?: string | null;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AdminAuditLog)
    private readonly auditRepo: Repository<AdminAuditLog>,
  ) {}

  async record(input: RecordAuditLogInput): Promise<void> {
    const entry = this.auditRepo.create({
      adminId: input.adminId,
      adminEmail: input.adminEmail,
      action: input.action,
      targetType: input.targetType,
      targetId: input.targetId ?? null,
      details: input.details ?? null,
    });
    await this.auditRepo.save(entry);
  }

  async findAll(params: {
    page?: number;
    limit?: number;
    action?: string;
  }): Promise<PaginatedResult<AdminAuditLog>> {
    const page = params.page ?? 1;
    const limit = params.limit ?? 15;

    const qb = this.auditRepo.createQueryBuilder('log');
    if (params.action && params.action.trim().length > 0) {
      qb.andWhere('log.action = :action', { action: params.action.trim() });
    }

    qb.orderBy('log.createdAt', 'DESC').addOrderBy('log.id', 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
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

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as path from 'path';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { CategoriesService } from '../categories/categories.service';
import { Claim } from '../claims/entities/claim.entity';
import { JwtUserPayload } from '../common/decorators/current-user.decorator';
import { PaginatedResult } from '../common/dto/pagination-query.dto';
import { ClaimStatus } from '../common/enums/claim-status.enum';
import { ItemStatus } from '../common/enums/item-status.enum';
import { ItemType } from '../common/enums/item-type.enum';
import { UserRole } from '../common/enums/role.enum';
import {
  deleteUploadedFileSafe,
  resolveUploadDir,
} from '../common/utils/multer.config';
import { CreateItemDto, QueryItemsDto, UpdateItemDto } from './dto/item.dto';
import { Item } from './entities/item.entity';

export interface FindAllItemsOptions {
  includeReporterEmail?: boolean;
}

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private readonly itemsRepo: Repository<Item>,
    @InjectRepository(Claim)
    private readonly claimsRepo: Repository<Claim>,
    private readonly categoriesService: CategoriesService,
    @Optional()
    private readonly auditService?: AuditService,
  ) {}

  async findAll(
    query: QueryItemsDto,
    options: FindAllItemsOptions = {},
  ): Promise<PaginatedResult<Item>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;

    const reporterSelect = options.includeReporterEmail
      ? ['reporter.id', 'reporter.name', 'reporter.email']
      : ['reporter.id', 'reporter.name'];

    const qb = this.itemsRepo
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.category', 'category')
      .leftJoin('item.reporter', 'reporter')
      .addSelect(reporterSelect);

    if (query.type) {
      qb.andWhere('item.type = :type', { type: query.type });
    }

    if (query.categoryId) {
      qb.andWhere('item.categoryId = :categoryId', {
        categoryId: query.categoryId,
      });
    }

    if (query.status) {
      qb.andWhere('item.status = :status', { status: query.status });
    }

    if (query.q && query.q.trim().length > 0) {
      const search = `%${query.q.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(item.name) LIKE :search OR LOWER(item.location) LIKE :search OR LOWER(category.name) LIKE :search)',
        { search },
      );
    }

    const orderDir = query.sort === 'oldest' ? 'ASC' : 'DESC';
    qb.orderBy('item.createdAt', orderDir).addOrderBy('item.id', orderDir);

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

  async findMine(userId: number): Promise<Item[]> {
    return this.itemsRepo
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.category', 'category')
      .leftJoin('item.reporter', 'reporter')
      .addSelect(['reporter.id', 'reporter.name', 'reporter.email'])
      .where('item.reporterId = :userId', { userId })
      .orderBy('item.createdAt', 'DESC')
      .addOrderBy('item.id', 'DESC')
      .getMany();
  }

  async findOne(id: number, options: FindAllItemsOptions = {}): Promise<Item> {
    const reporterSelect = options.includeReporterEmail
      ? ['reporter.id', 'reporter.name', 'reporter.email']
      : ['reporter.id', 'reporter.name'];

    const item = await this.itemsRepo
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.category', 'category')
      .leftJoin('item.reporter', 'reporter')
      .addSelect(reporterSelect)
      .where('item.id = :id', { id })
      .getOne();

    if (!item) {
      throw new NotFoundException('Laporan barang tidak ditemukan');
    }
    return item;
  }

  async create(
    userId: number,
    dto: CreateItemDto,
    imageFilename?: string,
  ): Promise<Item> {
    await this.categoriesService.findOne(dto.categoryId);

    const entity = this.itemsRepo.create({
      reporterId: userId,
      categoryId: dto.categoryId,
      type: dto.type,
      name: dto.name.trim(),
      location: dto.location.trim(),
      eventDate: dto.eventDate,
      description: dto.description.trim(),
      imageUrl: imageFilename ? `/uploads/${imageFilename}` : null,
    });

    const saved = await this.itemsRepo.save(entity);
    return this.findOne(saved.id);
  }

  async update(
    id: number,
    user: JwtUserPayload,
    dto: UpdateItemDto,
    imageFilename?: string,
  ): Promise<Item> {
    const item = await this.findOne(id);
    this.assertOwnerOrAdmin(item, user, 'mengubah');

    if (dto.status !== undefined && dto.status !== item.status) {
      await this.assertValidStatusTransition(item, dto.status, user);
      item.status = dto.status;
    }

    if (dto.categoryId !== undefined) {
      await this.categoriesService.findOne(dto.categoryId);
      item.categoryId = dto.categoryId;
    }
    if (dto.type !== undefined) {
      item.type = dto.type;
    }
    if (dto.name !== undefined) {
      item.name = dto.name.trim();
    }
    if (dto.location !== undefined) {
      item.location = dto.location.trim();
    }
    if (dto.eventDate !== undefined) {
      item.eventDate = dto.eventDate;
    }
    if (dto.description !== undefined) {
      item.description = dto.description.trim();
    }
    if (imageFilename) {
      this.removeUploadedFileIfExists(item.imageUrl);
      item.imageUrl = `/uploads/${imageFilename}`;
    } else if (dto.removeImage) {
      this.removeUploadedFileIfExists(item.imageUrl);
      item.imageUrl = null;
    }

    await this.itemsRepo.save(item);

    if (user.role === UserRole.ADMIN && item.reporterId !== user.id) {
      await this.auditService?.record({
        adminId: user.id,
        adminEmail: user.email,
        action: 'UPDATE_ITEM',
        targetType: 'ITEM',
        targetId: item.id,
        details: `Admin memperbarui laporan "${item.name}"`,
      });
    }

    return this.findOne(id);
  }

  async remove(id: number, user: JwtUserPayload): Promise<{ message: string }> {
    const item = await this.findOne(id);
    this.assertOwnerOrAdmin(item, user, 'menghapus');

    const itemName = item.name;
    const isAdminOverride =
      user.role === UserRole.ADMIN && item.reporterId !== user.id;

    this.removeUploadedFileIfExists(item.imageUrl);
    await this.itemsRepo.remove(item);

    if (isAdminOverride) {
      await this.auditService?.record({
        adminId: user.id,
        adminEmail: user.email,
        action: 'DELETE_ITEM',
        targetType: 'ITEM',
        targetId: id,
        details: `Admin menghapus laporan "${itemName}"`,
      });
    }

    return { message: 'Laporan berhasil dihapus' };
  }

  private async assertValidStatusTransition(
    item: Item,
    nextStatus: ItemStatus,
    user: JwtUserPayload,
  ): Promise<void> {
    if (
      item.type === ItemType.FOUND &&
      nextStatus === ItemStatus.CLAIMED &&
      user.role !== UserRole.ADMIN
    ) {
      throw new BadRequestException(
        'Barang ditemukan hanya dapat berstatus diklaim melalui persetujuan klaim',
      );
    }

    if (item.status === ItemStatus.CLAIMED && nextStatus === ItemStatus.OPEN) {
      const approvedClaim = await this.claimsRepo.findOne({
        where: { itemId: item.id, status: ClaimStatus.APPROVED },
      });
      if (approvedClaim) {
        throw new BadRequestException(
          'Barang dengan klaim yang sudah disetujui tidak dapat dikembalikan ke status terbuka',
        );
      }
    }
  }

  private assertOwnerOrAdmin(
    item: Item,
    user: JwtUserPayload,
    actionLabel: string,
  ): void {
    if (item.reporterId !== user.id && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException(
        `Anda tidak berhak ${actionLabel} laporan ini`,
      );
    }
  }

  private removeUploadedFileIfExists(imageUrl: string | null): void {
    if (!imageUrl || !imageUrl.startsWith('/uploads/')) {
      return;
    }
    const filename = path.basename(imageUrl);
    const fullPath = path.join(resolveUploadDir(), filename);
    deleteUploadedFileSafe(fullPath);
  }
}

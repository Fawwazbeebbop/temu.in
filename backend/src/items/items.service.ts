import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs';
import * as path from 'path';
import { Repository } from 'typeorm';
import { Item } from './entities/item.entity';
import { CreateItemDto, QueryItemsDto, UpdateItemDto } from './dto/item.dto';
import { CategoriesService } from '../categories/categories.service';
import { PaginatedResult } from '../common/dto/pagination-query.dto';
import { JwtUserPayload } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums/role.enum';
import { resolveUploadDir } from '../common/utils/multer.config';

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private readonly itemsRepo: Repository<Item>,
    private readonly categoriesService: CategoriesService,
  ) {}

  async findAll(query: QueryItemsDto): Promise<PaginatedResult<Item>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;

    const qb = this.itemsRepo
      .createQueryBuilder('item')
      .leftJoinAndSelect('item.category', 'category')
      .leftJoinAndSelect('item.reporter', 'reporter');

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
    return this.itemsRepo.find({
      where: { reporterId: userId },
      relations: ['category', 'reporter'],
      order: { createdAt: 'DESC', id: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Item> {
    const item = await this.itemsRepo.findOne({
      where: { id },
      relations: ['category', 'reporter'],
    });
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
    if (dto.status !== undefined) {
      item.status = dto.status;
    }
    if (imageFilename) {
      this.removeUploadedFileIfExists(item.imageUrl);
      item.imageUrl = `/uploads/${imageFilename}`;
    }

    await this.itemsRepo.save(item);
    return this.findOne(id);
  }

  async remove(id: number, user: JwtUserPayload): Promise<{ message: string }> {
    const item = await this.findOne(id);
    this.assertOwnerOrAdmin(item, user, 'menghapus');

    this.removeUploadedFileIfExists(item.imageUrl);
    await this.itemsRepo.remove(item);
    return { message: 'Laporan berhasil dihapus' };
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
    if (fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch {
        // Ignore unlink errors so DB update is not blocked
      }
    }
  }
}

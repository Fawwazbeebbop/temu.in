import {
  ConflictException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { JwtUserPayload } from '../common/decorators/current-user.decorator';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from './dto/create-category.dto';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepo: Repository<Category>,
    @Optional()
    private readonly auditService?: AuditService,
  ) {}

  findAll(): Promise<Category[]> {
    return this.categoriesRepo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<Category> {
    const category = await this.categoriesRepo.findOne({ where: { id } });
    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }
    return category;
  }

  async create(
    dto: CreateCategoryDto,
    admin?: JwtUserPayload,
  ): Promise<Category> {
    const name = dto.name.trim();
    const existing = await this.categoriesRepo.findOne({ where: { name } });
    if (existing) {
      throw new ConflictException('Nama kategori sudah ada');
    }
    const saved = await this.categoriesRepo.save(
      this.categoriesRepo.create({ name }),
    );
    if (admin) {
      await this.auditService?.record({
        adminId: admin.id,
        adminEmail: admin.email,
        action: 'CREATE_CATEGORY',
        targetType: 'CATEGORY',
        targetId: saved.id,
        details: `Menambahkan kategori "${saved.name}"`,
      });
    }
    return saved;
  }

  async update(
    id: number,
    dto: UpdateCategoryDto,
    admin?: JwtUserPayload,
  ): Promise<Category> {
    const category = await this.findOne(id);
    const oldName = category.name;
    const name = dto.name.trim();
    const existing = await this.categoriesRepo.findOne({ where: { name } });
    if (existing && existing.id !== id) {
      throw new ConflictException('Nama kategori sudah ada');
    }
    category.name = name;
    const saved = await this.categoriesRepo.save(category);
    if (admin) {
      await this.auditService?.record({
        adminId: admin.id,
        adminEmail: admin.email,
        action: 'UPDATE_CATEGORY',
        targetType: 'CATEGORY',
        targetId: saved.id,
        details: `Mengubah kategori "${oldName}" menjadi "${saved.name}"`,
      });
    }
    return saved;
  }

  async remove(
    id: number,
    admin?: JwtUserPayload,
  ): Promise<{ message: string }> {
    const category = await this.findOne(id);
    const categoryName = category.name;
    await this.categoriesRepo.remove(category);
    if (admin) {
      await this.auditService?.record({
        adminId: admin.id,
        adminEmail: admin.email,
        action: 'DELETE_CATEGORY',
        targetType: 'CATEGORY',
        targetId: id,
        details: `Menghapus kategori "${categoryName}"`,
      });
    }
    return { message: 'Kategori berhasil dihapus' };
  }
}

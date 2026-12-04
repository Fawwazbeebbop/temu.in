import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './entities/category.entity';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepo: Repository<Category>,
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

  async create(dto: CreateCategoryDto): Promise<Category> {
    const name = dto.name.trim();
    const existing = await this.categoriesRepo.findOne({ where: { name } });
    if (existing) {
      throw new ConflictException('Nama kategori sudah ada');
    }
    return this.categoriesRepo.save(this.categoriesRepo.create({ name }));
  }

  async update(id: number, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);
    const name = dto.name.trim();
    const existing = await this.categoriesRepo.findOne({ where: { name } });
    if (existing && existing.id !== id) {
      throw new ConflictException('Nama kategori sudah ada');
    }
    category.name = name;
    return this.categoriesRepo.save(category);
  }

  async remove(id: number): Promise<{ message: string }> {
    const category = await this.findOne(id);
    await this.categoriesRepo.remove(category);
    return { message: 'Kategori berhasil dihapus' };
  }
}

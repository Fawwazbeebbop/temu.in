import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Auth } from '../common/decorators/auth.decorator';
import {
  CurrentUser,
  JwtUserPayload,
} from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums/role.enum';
import { CategoriesService } from './categories.service';
import {
  CreateCategoryDto,
  UpdateCategoryDto,
} from './dto/create-category.dto';

@ApiTags('Categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  @ApiOperation({ summary: 'Daftar semua kategori barang' })
  findAll() {
    return this.categoriesService.findAll();
  }

  @Post()
  @Auth(UserRole.ADMIN)
  @ApiOperation({ summary: 'Tambah kategori baru (Admin)' })
  create(@Body() dto: CreateCategoryDto, @CurrentUser() admin: JwtUserPayload) {
    return this.categoriesService.create(dto, admin);
  }

  @Patch(':id')
  @Auth(UserRole.ADMIN)
  @ApiOperation({ summary: 'Ubah nama kategori (Admin)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCategoryDto,
    @CurrentUser() admin: JwtUserPayload,
  ) {
    return this.categoriesService.update(id, dto, admin);
  }

  @Delete(':id')
  @Auth(UserRole.ADMIN)
  @ApiOperation({ summary: 'Hapus kategori (Admin)' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() admin: JwtUserPayload,
  ) {
    return this.categoriesService.remove(id, admin);
  }
}

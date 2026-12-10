import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { ItemType } from '../../common/enums/item-type.enum';
import { ItemStatus } from '../../common/enums/item-status.enum';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class CreateItemDto {
  @ApiProperty({ enum: ItemType, example: ItemType.FOUND })
  @IsEnum(ItemType)
  type: ItemType;

  @ApiProperty({ example: 'Dompet Cokelat' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoryId: number;

  @ApiProperty({ example: 'Perpustakaan Kampus' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  location: string;

  @ApiProperty({ example: '2026-12-02', description: 'Format YYYY-MM-DD' })
  @IsDateString()
  eventDate: string;

  @ApiProperty({
    example: 'Dompet berwarna cokelat ditemukan di area meja baca.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(3000)
  description: string;
}

export class UpdateItemDto {
  @ApiPropertyOptional({ enum: ItemType })
  @IsOptional()
  @IsEnum(ItemType)
  type?: ItemType;

  @ApiPropertyOptional({ example: 'Ponsel Hitam' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name?: string;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoryId?: number;

  @ApiPropertyOptional({ example: 'Gedung Kuliah' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  location?: string;

  @ApiPropertyOptional({ example: '2026-12-02' })
  @IsOptional()
  @IsDateString()
  eventDate?: string;

  @ApiPropertyOptional({
    example: 'Ponsel hitam dengan casing gelap hilang setelah kelas.',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(3000)
  description?: string;

  @ApiPropertyOptional({ enum: ItemStatus })
  @IsOptional()
  @IsEnum(ItemStatus)
  status?: ItemStatus;

  @ApiPropertyOptional({
    description: 'Set true untuk menghapus foto barang yang sudah ada',
  })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  removeImage?: boolean;
}

export class QueryItemsDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Cari pada nama barang, lokasi, atau nama kategori',
  })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({
    enum: ItemType,
    description: 'Filter jenis laporan: LOST (Hilang) atau FOUND (Ditemukan)',
  })
  @IsOptional()
  @IsEnum(ItemType)
  type?: ItemType;

  @ApiPropertyOptional({ description: 'Filter berdasarkan ID kategori' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoryId?: number;

  @ApiPropertyOptional({ enum: ItemStatus })
  @IsOptional()
  @IsEnum(ItemStatus)
  status?: ItemStatus;

  @ApiPropertyOptional({ enum: ['newest', 'oldest'], default: 'newest' })
  @IsOptional()
  @IsIn(['newest', 'oldest'])
  sort?: 'newest' | 'oldest' = 'newest';
}

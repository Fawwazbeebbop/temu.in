import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { ClaimStatus } from '../../common/enums/claim-status.enum';
import { ItemStatus } from '../../common/enums/item-status.enum';
import { ItemType } from '../../common/enums/item-type.enum';
import { UserRole } from '../../common/enums/role.enum';

const toOptionalNumber = ({ value }: { value: unknown }) =>
  value === '' || value === undefined || value === null
    ? undefined
    : Number(value);

const emptyToUndefined = ({ value }: { value: unknown }) =>
  value === '' ? undefined : value;

export class AdminPaginationQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 10, minimum: 1, maximum: 100 })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}

export class QueryAdminUsersDto extends AdminPaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Cari pengguna berdasarkan nama atau email',
  })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: UserRole,
    description: 'Filter berdasarkan role pengguna',
  })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEnum(UserRole)
  role?: UserRole;
}

export class QueryAdminClaimsDto extends AdminPaginationQueryDto {
  @ApiPropertyOptional({
    enum: ClaimStatus,
    description: 'Filter berdasarkan status klaim',
  })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEnum(ClaimStatus)
  status?: ClaimStatus;
}

export class QueryAdminItemsDto extends AdminPaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Cari pada nama barang, lokasi, atau nama kategori',
  })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: ItemStatus })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEnum(ItemStatus)
  status?: ItemStatus;

  @ApiPropertyOptional({ enum: ItemType })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsEnum(ItemType)
  type?: ItemType;

  @ApiPropertyOptional({ description: 'Filter berdasarkan ID kategori' })
  @IsOptional()
  @Transform(toOptionalNumber)
  @IsInt()
  @Min(1)
  categoryId?: number;

  @ApiPropertyOptional({ enum: ['newest', 'oldest'], default: 'newest' })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsIn(['newest', 'oldest'])
  sort?: 'newest' | 'oldest' = 'newest';
}

export class QueryAuditLogsDto extends AdminPaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Filter berdasarkan jenis aksi admin (mis. UPDATE_USER_ROLE)',
  })
  @IsOptional()
  @Transform(emptyToUndefined)
  @IsString()
  action?: string;
}

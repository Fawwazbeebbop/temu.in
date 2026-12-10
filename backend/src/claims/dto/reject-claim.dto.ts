import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class RejectClaimDto {
  @ApiPropertyOptional({
    example: 'Bukti kepemilikan kurang spesifik untuk memverifikasi barang.',
    description: 'Alasan penolakan klaim (opsional)',
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  reason?: string;
}

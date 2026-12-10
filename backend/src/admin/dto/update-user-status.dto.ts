import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateUserStatusDto {
  @ApiProperty({
    example: false,
    description: 'Status aktif akun pengguna (true = aktif, false = nonaktif)',
  })
  @IsBoolean()
  isActive: boolean;
}

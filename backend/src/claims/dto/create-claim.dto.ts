import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateClaimDto {
  @ApiProperty({
    example:
      'Di dalam dompet terdapat KTM atas nama saya serta stiker biru di bagian lipatan dalam.',
    description: 'Ciri khusus barang sebagai bukti kepemilikan',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(2000)
  proofDescription: string;
}

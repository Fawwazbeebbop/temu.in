import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  JwtUserPayload,
} from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ClaimsService } from './claims.service';
import { CreateClaimDto } from './dto/create-claim.dto';
import { RejectClaimDto } from './dto/reject-claim.dto';

@ApiTags('Claims')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class ClaimsController {
  constructor(private readonly claimsService: ClaimsService) {}

  @Post('items/:id/claims')
  @ApiOperation({
    summary: 'Ajukan klaim kepemilikan atas barang ditemukan (FOUND)',
  })
  create(
    @Param('id', ParseIntPipe) itemId: number,
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: CreateClaimDto,
  ) {
    return this.claimsService.create(itemId, user.id, dto);
  }

  @Get('items/:id/claims')
  @ApiOperation({
    summary: 'Daftar klaim untuk suatu barang (khusus pelapor barang/admin)',
  })
  findByItem(
    @Param('id', ParseIntPipe) itemId: number,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.claimsService.findByItem(itemId, user);
  }

  @Get('claims/me')
  @ApiOperation({
    summary: 'Daftar klaim yang diajukan oleh pengguna saat ini',
  })
  findMine(@CurrentUser() user: JwtUserPayload) {
    return this.claimsService.findMine(user.id);
  }

  @Get('claims/incoming')
  @ApiOperation({
    summary:
      'Daftar klaim masuk terhadap laporan barang milik pengguna saat ini',
  })
  findIncoming(@CurrentUser() user: JwtUserPayload) {
    return this.claimsService.findIncoming(user.id);
  }

  @Patch('claims/:id/approve')
  @ApiOperation({
    summary:
      'Setujui klaim (mengubah status barang jadi CLAIMED & menolak klaim lain)',
  })
  approve(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.claimsService.approve(id, user);
  }

  @Patch('claims/:id/reject')
  @ApiOperation({
    summary: 'Tolak klaim kepemilikan (opsional disertai alasan)',
  })
  reject(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtUserPayload,
    @Body() dto?: RejectClaimDto,
  ) {
    return this.claimsService.reject(id, user, dto?.reason);
  }
}

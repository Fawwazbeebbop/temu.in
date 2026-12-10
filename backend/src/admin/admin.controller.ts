import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Auth } from '../common/decorators/auth.decorator';
import {
  CurrentUser,
  JwtUserPayload,
} from '../common/decorators/current-user.decorator';
import { ClaimStatus } from '../common/enums/claim-status.enum';
import { ItemStatus } from '../common/enums/item-status.enum';
import { ItemType } from '../common/enums/item-type.enum';
import { UserRole } from '../common/enums/role.enum';
import { AdminService } from './admin.service';
import {
  QueryAdminClaimsDto,
  QueryAdminItemsDto,
  QueryAdminUsersDto,
  QueryAuditLogsDto,
} from './dto/admin-query.dto';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@Auth(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  @ApiOperation({
    summary: 'Ringkasan statistik pengguna, laporan barang, dan klaim (Admin)',
  })
  getStats() {
    return this.adminService.getStats();
  }

  @Get('users')
  @ApiOperation({
    summary:
      'Daftar seluruh pengguna terpaginasi dengan pencarian & filter role (Admin)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'role', required: false, enum: UserRole })
  findUsers(@Query() query: QueryAdminUsersDto) {
    return this.adminService.findUsers(query);
  }

  @Patch('users/:id/role')
  @ApiOperation({
    summary: 'Ubah role pengguna (Admin)',
  })
  updateUserRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserRoleDto,
    @CurrentUser() currentUser: JwtUserPayload,
  ) {
    return this.adminService.updateUserRole(id, dto.role, currentUser);
  }

  @Patch('users/:id/status')
  @ApiOperation({
    summary: 'Aktifkan atau nonaktifkan akun pengguna (Admin)',
  })
  updateUserStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserStatusDto,
    @CurrentUser() currentUser: JwtUserPayload,
  ) {
    return this.adminService.updateUserStatus(id, dto.isActive, currentUser);
  }

  @Get('claims')
  @ApiOperation({
    summary:
      'Daftar seluruh klaim terpaginasi beserta detail barang & pihak terkait (Admin)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'status', required: false, enum: ClaimStatus })
  findClaims(@Query() query: QueryAdminClaimsDto) {
    return this.adminService.findClaims(query);
  }

  @Get('items')
  @ApiOperation({
    summary:
      'Daftar seluruh laporan barang terpaginasi beserta pelapor (Admin)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, enum: ItemStatus })
  @ApiQuery({ name: 'type', required: false, enum: ItemType })
  @ApiQuery({ name: 'categoryId', required: false, type: Number })
  @ApiQuery({
    name: 'sort',
    required: false,
    enum: ['newest', 'oldest'],
  })
  findItems(@Query() query: QueryAdminItemsDto) {
    return this.adminService.findItems(query);
  }

  @Get('audit-logs')
  @ApiOperation({
    summary: 'Riwayat aktivitas administratif (Audit Log) (Admin)',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 15 })
  @ApiQuery({ name: 'action', required: false, type: String })
  findAuditLogs(@Query() query: QueryAuditLogsDto) {
    return this.adminService.findAuditLogs(query);
  }
}

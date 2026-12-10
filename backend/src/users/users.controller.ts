import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from '../auth/auth.service';
import {
  CurrentUser,
  JwtUserPayload,
} from '../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly authService: AuthService,
  ) {}

  @Get('me')
  @ApiOperation({ summary: 'Ambil profil pengguna yang sedang login' })
  getProfile(@CurrentUser() user: JwtUserPayload) {
    return this.usersService.findById(user.id);
  }

  @Patch('me')
  @ApiOperation({
    summary: 'Perbarui nama atau email pengguna yang sedang login',
  })
  updateProfile(
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(user.id, dto);
  }

  @Patch('me/password')
  @ApiOperation({
    summary: 'Ubah password pengguna dan perbarui token sesi aktif',
  })
  async updatePassword(
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: UpdatePasswordDto,
  ) {
    const updatedUser = await this.usersService.changePassword(user.id, dto);
    const accessToken = this.authService.issueAccessToken(updatedUser);
    return {
      message: 'Password berhasil diperbarui',
      accessToken,
    };
  }
}

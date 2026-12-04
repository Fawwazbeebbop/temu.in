import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ItemsService } from './items.service';
import { CreateItemDto, QueryItemsDto, UpdateItemDto } from './dto/item.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import {
  CurrentUser,
  JwtUserPayload,
} from '../common/decorators/current-user.decorator';
import { itemImageMulterOptions } from '../common/utils/multer.config';

@ApiTags('Items')
@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  @ApiOperation({
    summary:
      'Daftar laporan barang (mendukung search, filter status & kategori, pagination)',
  })
  findAll(@Query() query: QueryItemsDto) {
    return this.itemsService.findAll(query);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Daftar laporan milik pengguna yang sedang login (Laporan Saya)',
  })
  findMine(@CurrentUser() user: JwtUserPayload) {
    return this.itemsService.findMine(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail satu laporan barang' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.itemsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data', 'application/json')
  @UseInterceptors(FileInterceptor('image', itemImageMulterOptions))
  @ApiOperation({
    summary: 'Buat laporan barang hilang/ditemukan (+ foto opsional)',
  })
  create(
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: CreateItemDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.itemsService.create(user.id, dto, file?.filename);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data', 'application/json')
  @UseInterceptors(FileInterceptor('image', itemImageMulterOptions))
  @ApiOperation({ summary: 'Edit laporan barang (hanya pelapor/admin)' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtUserPayload,
    @Body() dto: UpdateItemDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.itemsService.update(id, user, dto, file?.filename);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Hapus laporan barang (hanya pelapor/admin)' })
  remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: JwtUserPayload,
  ) {
    return this.itemsService.remove(id, user);
  }
}

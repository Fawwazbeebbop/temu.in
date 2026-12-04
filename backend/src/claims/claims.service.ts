import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Not, Repository } from 'typeorm';
import { Claim } from './entities/claim.entity';
import { CreateClaimDto } from './dto/create-claim.dto';
import { Item } from '../items/entities/item.entity';
import { ItemType } from '../common/enums/item-type.enum';
import { ItemStatus } from '../common/enums/item-status.enum';
import { ClaimStatus } from '../common/enums/claim-status.enum';
import { JwtUserPayload } from '../common/decorators/current-user.decorator';
import { UserRole } from '../common/enums/role.enum';

@Injectable()
export class ClaimsService {
  constructor(
    @InjectRepository(Claim)
    private readonly claimsRepo: Repository<Claim>,
    @InjectRepository(Item)
    private readonly itemsRepo: Repository<Item>,
    private readonly dataSource: DataSource,
  ) {}

  async create(
    itemId: number,
    userId: number,
    dto: CreateClaimDto,
  ): Promise<Claim> {
    const item = await this.itemsRepo.findOne({ where: { id: itemId } });
    if (!item) {
      throw new NotFoundException('Laporan barang tidak ditemukan');
    }

    if (item.type !== ItemType.FOUND) {
      throw new BadRequestException(
        'Laporan barang hilang tidak dapat diklaim; klaim hanya berlaku untuk barang ditemukan',
      );
    }

    if (item.reporterId === userId) {
      throw new BadRequestException(
        'Anda tidak dapat mengajukan klaim pada laporan Anda sendiri',
      );
    }

    if (item.status !== ItemStatus.OPEN) {
      throw new BadRequestException(
        'Barang ini sudah diklaim dan tidak menerima klaim baru',
      );
    }

    const existingPending = await this.claimsRepo.findOne({
      where: {
        itemId,
        claimantId: userId,
        status: ClaimStatus.PENDING,
      },
    });
    if (existingPending) {
      throw new ConflictException(
        'Anda sudah memiliki pengajuan klaim yang sedang diproses untuk barang ini',
      );
    }

    const created = await this.claimsRepo.save(
      this.claimsRepo.create({
        itemId,
        claimantId: userId,
        proofDescription: dto.proofDescription.trim(),
        status: ClaimStatus.PENDING,
      }),
    );

    return this.findOneWithRelations(created.id);
  }

  async findMine(userId: number): Promise<Claim[]> {
    return this.claimsRepo.find({
      where: { claimantId: userId },
      relations: ['item', 'item.category', 'item.reporter', 'claimant'],
      order: { createdAt: 'DESC', id: 'DESC' },
    });
  }

  async findIncoming(userId: number): Promise<Claim[]> {
    return this.claimsRepo
      .createQueryBuilder('claim')
      .innerJoinAndSelect('claim.item', 'item')
      .leftJoinAndSelect('item.category', 'category')
      .innerJoinAndSelect('claim.claimant', 'claimant')
      .where('item.reporterId = :userId', { userId })
      .orderBy('claim.createdAt', 'DESC')
      .addOrderBy('claim.id', 'DESC')
      .getMany();
  }

  async findByItem(itemId: number, user: JwtUserPayload): Promise<Claim[]> {
    const item = await this.itemsRepo.findOne({ where: { id: itemId } });
    if (!item) {
      throw new NotFoundException('Laporan barang tidak ditemukan');
    }
    if (item.reporterId !== user.id && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException(
        'Hanya pelapor barang yang dapat melihat daftar klaim pada barang ini',
      );
    }
    return this.claimsRepo.find({
      where: { itemId },
      relations: ['claimant', 'item', 'item.category'],
      order: { createdAt: 'DESC', id: 'DESC' },
    });
  }

  async approve(claimId: number, user: JwtUserPayload): Promise<Claim> {
    await this.dataSource.transaction(async (manager) => {
      const claimRepo = manager.getRepository(Claim);
      const itemRepo = manager.getRepository(Item);

      const claim = await claimRepo.findOne({
        where: { id: claimId },
        relations: ['item'],
      });
      if (!claim) {
        throw new NotFoundException('Pengajuan klaim tidak ditemukan');
      }

      if (claim.item.reporterId !== user.id && user.role !== UserRole.ADMIN) {
        throw new ForbiddenException(
          'Hanya pelapor barang yang dapat menyetujui klaim ini',
        );
      }

      if (claim.status !== ClaimStatus.PENDING) {
        throw new BadRequestException('Klaim ini sudah diproses sebelumnya');
      }

      if (claim.item.status !== ItemStatus.OPEN) {
        throw new BadRequestException('Barang ini sudah berstatus diklaim');
      }

      claim.status = ClaimStatus.APPROVED;
      await claimRepo.save(claim);

      claim.item.status = ItemStatus.CLAIMED;
      await itemRepo.save(claim.item);

      await claimRepo.update(
        {
          itemId: claim.itemId,
          id: Not(claim.id),
          status: ClaimStatus.PENDING,
        },
        { status: ClaimStatus.REJECTED },
      );
    });

    return this.findOneWithRelations(claimId);
  }

  async reject(claimId: number, user: JwtUserPayload): Promise<Claim> {
    const claim = await this.claimsRepo.findOne({
      where: { id: claimId },
      relations: ['item'],
    });
    if (!claim) {
      throw new NotFoundException('Pengajuan klaim tidak ditemukan');
    }

    if (claim.item.reporterId !== user.id && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException(
        'Hanya pelapor barang yang dapat menolak klaim ini',
      );
    }

    if (claim.status !== ClaimStatus.PENDING) {
      throw new BadRequestException('Klaim ini sudah diproses sebelumnya');
    }

    claim.status = ClaimStatus.REJECTED;
    await this.claimsRepo.save(claim);
    return this.findOneWithRelations(claimId);
  }

  private async findOneWithRelations(id: number): Promise<Claim> {
    const claim = await this.claimsRepo.findOne({
      where: { id },
      relations: ['item', 'item.category', 'item.reporter', 'claimant'],
    });
    if (!claim) {
      throw new NotFoundException('Pengajuan klaim tidak ditemukan');
    }
    return claim;
  }
}

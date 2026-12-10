import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Not, Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { JwtUserPayload } from '../common/decorators/current-user.decorator';
import { ClaimStatus } from '../common/enums/claim-status.enum';
import { ItemStatus } from '../common/enums/item-status.enum';
import { ItemType } from '../common/enums/item-type.enum';
import { UserRole } from '../common/enums/role.enum';
import { Item } from '../items/entities/item.entity';
import { CreateClaimDto } from './dto/create-claim.dto';
import { Claim } from './entities/claim.entity';

@Injectable()
export class ClaimsService {
  constructor(
    @InjectRepository(Claim)
    private readonly claimsRepo: Repository<Claim>,
    @InjectRepository(Item)
    private readonly itemsRepo: Repository<Item>,
    private readonly dataSource: DataSource,
    @Optional()
    private readonly auditService?: AuditService,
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
    const claims = await this.claimsRepo
      .createQueryBuilder('claim')
      .leftJoinAndSelect('claim.item', 'item')
      .leftJoinAndSelect('item.category', 'category')
      .leftJoin('item.reporter', 'reporter')
      .addSelect(['reporter.id', 'reporter.name', 'reporter.email'])
      .leftJoin('claim.claimant', 'claimant')
      .addSelect(['claimant.id', 'claimant.name'])
      .where('claim.claimantId = :userId', { userId })
      .orderBy('claim.createdAt', 'DESC')
      .addOrderBy('claim.id', 'DESC')
      .getMany();

    return claims.map((claim) => {
      if (claim.status !== ClaimStatus.APPROVED && claim.item?.reporter) {
        claim.item.reporter = {
          id: claim.item.reporter.id,
          name: claim.item.reporter.name,
        } as Claim['item']['reporter'];
      }
      return claim;
    });
  }

  async findIncoming(userId: number): Promise<Claim[]> {
    const claims = await this.claimsRepo
      .createQueryBuilder('claim')
      .innerJoinAndSelect('claim.item', 'item')
      .leftJoinAndSelect('item.category', 'category')
      .innerJoin('claim.claimant', 'claimant')
      .addSelect(['claimant.id', 'claimant.name', 'claimant.email'])
      .where('item.reporterId = :userId', { userId })
      .orderBy('claim.createdAt', 'DESC')
      .addOrderBy('claim.id', 'DESC')
      .getMany();

    return claims.map((claim) => {
      if (claim.status !== ClaimStatus.APPROVED && claim.claimant) {
        claim.claimant = {
          id: claim.claimant.id,
          name: claim.claimant.name,
        } as Claim['claimant'];
      }
      return claim;
    });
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
    return this.claimsRepo
      .createQueryBuilder('claim')
      .leftJoinAndSelect('claim.item', 'item')
      .leftJoinAndSelect('item.category', 'category')
      .leftJoin('claim.claimant', 'claimant')
      .addSelect(['claimant.id', 'claimant.name', 'claimant.email'])
      .where('claim.itemId = :itemId', { itemId })
      .orderBy('claim.createdAt', 'DESC')
      .addOrderBy('claim.id', 'DESC')
      .getMany();
  }

  async approve(claimId: number, user: JwtUserPayload): Promise<Claim> {
    let isAdminOverride = false;
    let itemName = '';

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

      isAdminOverride =
        user.role === UserRole.ADMIN && claim.item.reporterId !== user.id;
      itemName = claim.item.name;

      claim.status = ClaimStatus.APPROVED;
      claim.rejectionReason = null;
      await claimRepo.save(claim);

      claim.item.status = ItemStatus.CLAIMED;
      await itemRepo.save(claim.item);

      await claimRepo.update(
        {
          itemId: claim.itemId,
          id: Not(claim.id),
          status: ClaimStatus.PENDING,
        },
        {
          status: ClaimStatus.REJECTED,
          rejectionReason:
            'Klaim lain untuk barang ini telah disetujui oleh pemilik/admin.',
        },
      );
    });

    if (isAdminOverride) {
      await this.auditService?.record({
        adminId: user.id,
        adminEmail: user.email,
        action: 'APPROVE_CLAIM',
        targetType: 'CLAIM',
        targetId: claimId,
        details: `Admin menyetujui klaim #${claimId} pada barang "${itemName}"`,
      });
    }

    return this.findOneWithRelations(claimId);
  }

  async reject(
    claimId: number,
    user: JwtUserPayload,
    reason?: string,
  ): Promise<Claim> {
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

    const trimmedReason = reason?.trim() || null;
    claim.status = ClaimStatus.REJECTED;
    claim.rejectionReason = trimmedReason;
    await this.claimsRepo.save(claim);

    if (user.role === UserRole.ADMIN && claim.item.reporterId !== user.id) {
      await this.auditService?.record({
        adminId: user.id,
        adminEmail: user.email,
        action: 'REJECT_CLAIM',
        targetType: 'CLAIM',
        targetId: claimId,
        details: trimmedReason
          ? `Admin menolak klaim #${claimId} (${trimmedReason})`
          : `Admin menolak klaim #${claimId} pada barang "${claim.item.name}"`,
      });
    }

    return this.findOneWithRelations(claimId);
  }

  private async findOneWithRelations(id: number): Promise<Claim> {
    const claim = await this.claimsRepo
      .createQueryBuilder('claim')
      .leftJoinAndSelect('claim.item', 'item')
      .leftJoinAndSelect('item.category', 'category')
      .leftJoin('item.reporter', 'reporter')
      .addSelect(['reporter.id', 'reporter.name'])
      .leftJoin('claim.claimant', 'claimant')
      .addSelect(['claimant.id', 'claimant.name'])
      .where('claim.id = :id', { id })
      .getOne();

    if (!claim) {
      throw new NotFoundException('Pengajuan klaim tidak ditemukan');
    }
    return claim;
  }
}

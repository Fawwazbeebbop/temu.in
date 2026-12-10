import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { ClaimStatus } from '../common/enums/claim-status.enum';
import { ItemStatus } from '../common/enums/item-status.enum';
import { ItemType } from '../common/enums/item-type.enum';
import { UserRole } from '../common/enums/role.enum';
import { Item } from '../items/entities/item.entity';
import { ClaimsService } from './claims.service';
import { Claim } from './entities/claim.entity';

describe('ClaimsService', () => {
  let service: ClaimsService;
  let claimsRepo: jest.Mocked<Partial<Repository<Claim>>>;
  let itemsRepo: jest.Mocked<Partial<Repository<Item>>>;
  let dataSource: jest.Mocked<Partial<DataSource>>;
  let auditService: jest.Mocked<Partial<AuditService>>;

  beforeEach(() => {
    claimsRepo = {
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((x) => x),
      save: jest.fn().mockImplementation((x) => Promise.resolve(x as Claim)),
      createQueryBuilder: jest.fn(),
    };
    itemsRepo = {
      findOne: jest.fn(),
    };
    dataSource = {
      transaction: jest.fn(),
    };
    auditService = {
      record: jest.fn().mockResolvedValue(undefined),
    };

    service = new ClaimsService(
      claimsRepo as Repository<Claim>,
      itemsRepo as Repository<Item>,
      dataSource as DataSource,
      auditService as AuditService,
    );
  });

  it('blocks claims on LOST items (business rule: only FOUND items can be claimed)', async () => {
    (itemsRepo.findOne as jest.Mock).mockResolvedValue({
      id: 10,
      reporterId: 1,
      type: ItemType.LOST,
      status: ItemStatus.OPEN,
    });

    await expect(
      service.create(10, 2, { proofDescription: 'Ciri khusus barang saya' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('blocks reporter from claiming their own FOUND item', async () => {
    (itemsRepo.findOne as jest.Mock).mockResolvedValue({
      id: 11,
      reporterId: 5,
      type: ItemType.FOUND,
      status: ItemStatus.OPEN,
    });

    await expect(
      service.create(11, 5, { proofDescription: 'Ciri khusus barang saya' }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('blocks non-reporter from rejecting a claim', async () => {
    (claimsRepo.findOne as jest.Mock).mockResolvedValue({
      id: 99,
      status: ClaimStatus.PENDING,
      item: { id: 11, reporterId: 5 },
    });

    await expect(
      service.reject(99, {
        id: 2,
        email: 'other@example.com',
        role: UserRole.USER,
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('saves rejectionReason and records audit log when admin rejects another user claim', async () => {
    const claimRecord = {
      id: 42,
      status: ClaimStatus.PENDING,
      rejectionReason: null,
      item: { id: 11, name: 'Dompet', reporterId: 5 },
    };
    (claimsRepo.findOne as jest.Mock).mockResolvedValue(claimRecord);

    const qb = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      leftJoin: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue({
        ...claimRecord,
        status: ClaimStatus.REJECTED,
        rejectionReason: 'Bukti tidak cocok',
      }),
    };
    (claimsRepo.createQueryBuilder as jest.Mock).mockReturnValue(qb);

    const res = await service.reject(
      42,
      { id: 1, email: 'admin@temuin.ac.id', role: UserRole.ADMIN },
      'Bukti tidak cocok',
    );

    expect(claimsRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        status: ClaimStatus.REJECTED,
        rejectionReason: 'Bukti tidak cocok',
      }),
    );
    expect(auditService.record).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'REJECT_CLAIM',
        targetId: 42,
      }),
    );
    expect(res.rejectionReason).toBe('Bukti tidak cocok');
  });

  it('hides reporter email on findMine unless claim is APPROVED', async () => {
    const qb = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      leftJoin: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([
        {
          id: 1,
          status: ClaimStatus.PENDING,
          item: { reporter: { id: 2, name: 'Budi', email: 'budi@test.id' } },
        },
        {
          id: 2,
          status: ClaimStatus.APPROVED,
          item: { reporter: { id: 2, name: 'Budi', email: 'budi@test.id' } },
        },
      ]),
    };
    (claimsRepo.createQueryBuilder as jest.Mock).mockReturnValue(qb);

    const claims = await service.findMine(9);

    expect(claims[0].item?.reporter?.email).toBeUndefined();
    expect(claims[1].item?.reporter?.email).toBe('budi@test.id');
  });
});

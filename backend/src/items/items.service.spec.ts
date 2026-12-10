import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { CategoriesService } from '../categories/categories.service';
import { Claim } from '../claims/entities/claim.entity';
import { ClaimStatus } from '../common/enums/claim-status.enum';
import { ItemStatus } from '../common/enums/item-status.enum';
import { ItemType } from '../common/enums/item-type.enum';
import { UserRole } from '../common/enums/role.enum';
import { ItemsService } from './items.service';
import { Item } from './entities/item.entity';

describe('ItemsService', () => {
  let service: ItemsService;
  let itemsRepo: jest.Mocked<Partial<Repository<Item>>>;
  let claimsRepo: jest.Mocked<Partial<Repository<Claim>>>;
  let categoriesService: jest.Mocked<Partial<CategoriesService>>;
  let auditService: jest.Mocked<Partial<AuditService>>;

  beforeEach(() => {
    itemsRepo = {
      createQueryBuilder: jest.fn(),
      save: jest.fn().mockImplementation((x) => Promise.resolve(x as Item)),
      remove: jest.fn().mockResolvedValue(undefined),
    };
    claimsRepo = {
      findOne: jest.fn(),
    };
    categoriesService = {
      findOne: jest.fn(),
    };
    auditService = {
      record: jest.fn().mockResolvedValue(undefined),
    };

    service = new ItemsService(
      itemsRepo as Repository<Item>,
      claimsRepo as Repository<Claim>,
      categoriesService as CategoriesService,
      auditService as AuditService,
    );
  });

  it('excludes reporter email on public findAll queries', async () => {
    const qb = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      leftJoin: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
    };
    (itemsRepo.createQueryBuilder as jest.Mock).mockReturnValue(qb);

    await service.findAll({ page: 1, limit: 12 });
    expect(qb.addSelect).toHaveBeenCalledWith(['reporter.id', 'reporter.name']);

    await service.findAll(
      { page: 1, limit: 12 },
      { includeReporterEmail: true },
    );
    expect(qb.addSelect).toHaveBeenCalledWith([
      'reporter.id',
      'reporter.name',
      'reporter.email',
    ]);
  });

  it('blocks non-admin user from manually marking FOUND item as CLAIMED', async () => {
    const qb = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      leftJoin: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue({
        id: 1,
        reporterId: 2,
        type: ItemType.FOUND,
        status: ItemStatus.OPEN,
        name: 'Dompet',
      }),
    };
    (itemsRepo.createQueryBuilder as jest.Mock).mockReturnValue(qb);

    await expect(
      service.update(
        1,
        { id: 2, email: 'user@test.id', role: UserRole.USER },
        { status: ItemStatus.CLAIMED },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('blocks reopening a CLAIMED item that already has an APPROVED claim', async () => {
    const qb = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      leftJoin: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue({
        id: 1,
        reporterId: 2,
        type: ItemType.FOUND,
        status: ItemStatus.CLAIMED,
        name: 'Dompet',
      }),
    };
    (itemsRepo.createQueryBuilder as jest.Mock).mockReturnValue(qb);
    (claimsRepo.findOne as jest.Mock).mockResolvedValue({
      id: 10,
      status: ClaimStatus.APPROVED,
    });

    await expect(
      service.update(
        1,
        { id: 1, email: 'admin@temuin.ac.id', role: UserRole.ADMIN },
        { status: ItemStatus.OPEN },
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('blocks non-owner regular user from deleting another user item', async () => {
    const qb = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      leftJoin: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue({
        id: 1,
        reporterId: 5,
        name: 'Kunci',
        imageUrl: null,
      }),
    };
    (itemsRepo.createQueryBuilder as jest.Mock).mockReturnValue(qb);

    await expect(
      service.remove(1, { id: 2, email: 'other@test.id', role: UserRole.USER }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('records audit log when admin deletes another user item', async () => {
    const qb = {
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      leftJoin: jest.fn().mockReturnThis(),
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue({
        id: 7,
        reporterId: 5,
        name: 'Kunci Motor',
        imageUrl: null,
      }),
    };
    (itemsRepo.createQueryBuilder as jest.Mock).mockReturnValue(qb);

    await service.remove(7, {
      id: 1,
      email: 'admin@temuin.ac.id',
      role: UserRole.ADMIN,
    });

    expect(itemsRepo.remove).toHaveBeenCalled();
    expect(auditService.record).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'DELETE_ITEM',
        targetId: 7,
      }),
    );
  });
});

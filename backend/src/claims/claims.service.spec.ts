import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { ClaimsService } from './claims.service';
import { Claim } from './entities/claim.entity';
import { Item } from '../items/entities/item.entity';
import { ItemType } from '../common/enums/item-type.enum';
import { ItemStatus } from '../common/enums/item-status.enum';
import { ClaimStatus } from '../common/enums/claim-status.enum';
import { UserRole } from '../common/enums/role.enum';

describe('ClaimsService', () => {
  let service: ClaimsService;
  let claimsRepo: jest.Mocked<Partial<Repository<Claim>>>;
  let itemsRepo: jest.Mocked<Partial<Repository<Item>>>;
  let dataSource: jest.Mocked<Partial<DataSource>>;

  beforeEach(() => {
    claimsRepo = {
      findOne: jest.fn(),
      create: jest.fn().mockImplementation((x) => x),
      save: jest.fn(),
    };
    itemsRepo = {
      findOne: jest.fn(),
    };
    dataSource = {
      transaction: jest.fn(),
    };

    service = new ClaimsService(
      claimsRepo as Repository<Claim>,
      itemsRepo as Repository<Item>,
      dataSource as DataSource,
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
});

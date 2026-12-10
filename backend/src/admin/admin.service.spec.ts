import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { AuditService } from '../audit/audit.service';
import { Claim } from '../claims/entities/claim.entity';
import { ClaimStatus } from '../common/enums/claim-status.enum';
import { ItemStatus } from '../common/enums/item-status.enum';
import { ItemType } from '../common/enums/item-type.enum';
import { UserRole } from '../common/enums/role.enum';
import { Item } from '../items/entities/item.entity';
import { ItemsService } from '../items/items.service';
import { User } from '../users/entities/user.entity';
import { AdminService } from './admin.service';

function createAggregateQueryBuilder(rows: unknown[]) {
  return {
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    addGroupBy: jest.fn().mockReturnThis(),
    getRawMany: jest.fn().mockResolvedValue(rows),
  };
}

function createSingleUserQueryBuilder(user: Partial<User> | null) {
  return {
    addSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    getOne: jest.fn().mockResolvedValue(user),
  };
}

describe('AdminService', () => {
  let service: AdminService;
  let usersRepo: jest.Mocked<Partial<Repository<User>>>;
  let itemsRepo: jest.Mocked<Partial<Repository<Item>>>;
  let claimsRepo: jest.Mocked<Partial<Repository<Claim>>>;
  let itemsService: jest.Mocked<Partial<ItemsService>>;
  let auditService: jest.Mocked<Partial<AuditService>>;

  beforeEach(() => {
    usersRepo = {
      createQueryBuilder: jest.fn(),
      findOne: jest.fn(),
      count: jest.fn(),
      save: jest.fn().mockImplementation((u) => Promise.resolve(u as User)),
    };
    itemsRepo = {
      createQueryBuilder: jest.fn(),
    };
    claimsRepo = {
      createQueryBuilder: jest.fn(),
    };
    itemsService = {
      findAll: jest.fn(),
    };
    auditService = {
      record: jest.fn().mockResolvedValue(undefined),
      findAll: jest.fn(),
    };

    service = new AdminService(
      usersRepo as Repository<User>,
      itemsRepo as Repository<Item>,
      claimsRepo as Repository<Claim>,
      itemsService as ItemsService,
      auditService as AuditService,
    );
  });

  describe('getStats', () => {
    it('aggregates user, item, and claim statistics using GROUP BY queries', async () => {
      const userQb = createAggregateQueryBuilder([
        { role: UserRole.USER, cnt: '4' },
        { role: UserRole.ADMIN, cnt: '2' },
      ]);
      const itemQb = createAggregateQueryBuilder([
        { type: ItemType.LOST, status: ItemStatus.OPEN, cnt: '2' },
        { type: ItemType.FOUND, status: ItemStatus.OPEN, cnt: '3' },
        { type: ItemType.FOUND, status: ItemStatus.CLAIMED, cnt: '1' },
      ]);
      const claimQb = createAggregateQueryBuilder([
        { status: ClaimStatus.PENDING, cnt: '2' },
        { status: ClaimStatus.APPROVED, cnt: '1' },
        { status: ClaimStatus.REJECTED, cnt: '3' },
      ]);

      (usersRepo.createQueryBuilder as jest.Mock).mockReturnValue(userQb);
      (itemsRepo.createQueryBuilder as jest.Mock).mockReturnValue(itemQb);
      (claimsRepo.createQueryBuilder as jest.Mock).mockReturnValue(claimQb);

      const stats = await service.getStats();

      expect(stats).toEqual({
        users: { total: 6, admins: 2 },
        items: { total: 6, open: 5, claimed: 1, lost: 2, found: 4 },
        claims: { total: 6, pending: 2, approved: 1, rejected: 3 },
      });
    });
  });

  describe('updateUserRole', () => {
    it('promotes a USER to ADMIN successfully and records audit log', async () => {
      (usersRepo.findOne as jest.Mock).mockResolvedValue({
        id: 2,
        name: 'Budi',
        email: 'budi@example.com',
        role: UserRole.USER,
      });

      const updated = await service.updateUserRole(2, UserRole.ADMIN, {
        id: 1,
        email: 'admin@temuin.ac.id',
        role: UserRole.ADMIN,
      });

      expect(updated.role).toBe(UserRole.ADMIN);
      expect(usersRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({ id: 2, role: UserRole.ADMIN }),
      );
      expect(auditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'UPDATE_USER_ROLE',
          targetId: 2,
        }),
      );
    });

    it('demotes an ADMIN to USER when another admin exists', async () => {
      (usersRepo.findOne as jest.Mock).mockResolvedValue({
        id: 2,
        name: 'Admin Kedua',
        email: 'admin2@temuin.ac.id',
        role: UserRole.ADMIN,
      });
      (usersRepo.count as jest.Mock).mockResolvedValue(2);

      const updated = await service.updateUserRole(2, UserRole.USER, 1);

      expect(updated.role).toBe(UserRole.USER);
      expect(usersRepo.count).toHaveBeenCalledWith({
        where: { role: UserRole.ADMIN },
      });
    });

    it('throws NotFoundException when target user does not exist', async () => {
      (usersRepo.findOne as jest.Mock).mockResolvedValue(null);

      await expect(
        service.updateUserRole(999, UserRole.ADMIN, 1),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('rejects self-demotion with BadRequestException', async () => {
      (usersRepo.findOne as jest.Mock).mockResolvedValue({
        id: 1,
        name: 'Admin Utama',
        email: 'admin@temuin.ac.id',
        role: UserRole.ADMIN,
      });

      await expect(service.updateUserRole(1, UserRole.USER, 1)).rejects.toThrow(
        new BadRequestException(
          'Anda tidak dapat menurunkan role Anda sendiri',
        ),
      );
      expect(usersRepo.save).not.toHaveBeenCalled();
    });

    it('rejects demoting the last remaining admin with BadRequestException', async () => {
      (usersRepo.findOne as jest.Mock).mockResolvedValue({
        id: 2,
        name: 'Last Admin',
        email: 'last@temuin.ac.id',
        role: UserRole.ADMIN,
      });
      (usersRepo.count as jest.Mock).mockResolvedValue(1);

      await expect(
        service.updateUserRole(2, UserRole.USER, 99),
      ).rejects.toThrow(
        new BadRequestException('Tidak dapat menurunkan role admin terakhir'),
      );
      expect(usersRepo.save).not.toHaveBeenCalled();
    });
  });

  describe('updateUserStatus', () => {
    const adminActor = {
      id: 1,
      email: 'admin@temuin.ac.id',
      role: UserRole.ADMIN,
    };

    it('deactivates a user, increments tokenVersion, and records audit log', async () => {
      const qb = createSingleUserQueryBuilder({
        id: 2,
        name: 'Budi',
        email: 'budi@example.com',
        role: UserRole.USER,
        isActive: true,
        tokenVersion: 1,
      });
      (usersRepo.createQueryBuilder as jest.Mock).mockReturnValue(qb);
      (usersRepo.findOne as jest.Mock).mockResolvedValue({
        id: 2,
        name: 'Budi',
        email: 'budi@example.com',
        role: UserRole.USER,
        isActive: false,
      });

      const updated = await service.updateUserStatus(2, false, adminActor);

      expect(updated.isActive).toBe(false);
      expect(usersRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 2,
          isActive: false,
          tokenVersion: 2,
        }),
      );
      expect(auditService.record).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'UPDATE_USER_STATUS',
          targetId: 2,
        }),
      );
    });

    it('blocks self-deactivation', async () => {
      const qb = createSingleUserQueryBuilder({
        id: 1,
        email: 'admin@temuin.ac.id',
        role: UserRole.ADMIN,
        isActive: true,
      });
      (usersRepo.createQueryBuilder as jest.Mock).mockReturnValue(qb);

      await expect(
        service.updateUserStatus(1, false, adminActor),
      ).rejects.toThrow(
        new BadRequestException(
          'Anda tidak dapat menonaktifkan akun Anda sendiri',
        ),
      );
    });

    it('blocks deactivating the last active admin', async () => {
      const qb = createSingleUserQueryBuilder({
        id: 2,
        email: 'other-admin@temuin.ac.id',
        role: UserRole.ADMIN,
        isActive: true,
      });
      (usersRepo.createQueryBuilder as jest.Mock).mockReturnValue(qb);
      (usersRepo.count as jest.Mock).mockResolvedValue(1);

      await expect(
        service.updateUserStatus(2, false, adminActor),
      ).rejects.toThrow(
        new BadRequestException(
          'Tidak dapat menonaktifkan admin aktif terakhir',
        ),
      );
    });
  });

  describe('findItems', () => {
    it('delegates to ItemsService.findAll with includeReporterEmail=true', async () => {
      const mockedPage = {
        data: [],
        meta: { page: 1, limit: 10, total: 0, totalPages: 1 },
      };
      (itemsService.findAll as jest.Mock).mockResolvedValue(mockedPage);

      const res = await service.findItems({
        page: 1,
        limit: 10,
        search: 'Dompet',
        status: ItemStatus.OPEN,
        type: ItemType.FOUND,
        categoryId: 1,
      });

      expect(res).toEqual(mockedPage);
      expect(itemsService.findAll).toHaveBeenCalledWith(
        {
          page: 1,
          limit: 10,
          q: 'Dompet',
          status: ItemStatus.OPEN,
          type: ItemType.FOUND,
          categoryId: 1,
          sort: 'newest',
        },
        { includeReporterEmail: true },
      );
    });
  });
});

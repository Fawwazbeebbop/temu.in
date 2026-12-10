import { ExecutionContext, INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AdminController } from '../src/admin/admin.controller';
import { AdminService } from '../src/admin/admin.service';
import { UserRole } from '../src/common/enums/role.enum';
import { JwtAuthGuard } from '../src/common/guards/jwt-auth.guard';
import { RolesGuard } from '../src/common/guards/roles.guard';
import { HealthController } from '../src/health/health.controller';

describe('App RBAC & Health (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [HealthController, AdminController],
      providers: [
        Reflector,
        RolesGuard,
        {
          provide: DataSource,
          useValue: { query: jest.fn().mockResolvedValue([{ '1': 1 }]) },
        },
        {
          provide: AdminService,
          useValue: {
            getStats: jest.fn().mockResolvedValue({
              users: { total: 3, admins: 1 },
              items: { total: 5, open: 5, claimed: 0, lost: 2, found: 3 },
              claims: { total: 0, pending: 0, approved: 0, rejected: 0 },
            }),
            findAuditLogs: jest.fn().mockResolvedValue({
              data: [],
              meta: { page: 1, limit: 15, total: 0, totalPages: 1 },
            }),
          },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const req = context.switchToHttp().getRequest();
          const roleHeader = req.headers['x-test-role'];
          if (!roleHeader) {
            return false;
          }
          req.user = {
            id: 1,
            email:
              roleHeader === UserRole.ADMIN
                ? 'admin@temuin.ac.id'
                : 'user@temuin.ac.id',
            role: roleHeader,
          };
          return true;
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/health (GET)', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/health')
      .expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.db).toBe('up');
  });

  it('denies unauthenticated requests to /api/admin/stats with 403/401', async () => {
    const res = await request(app.getHttpServer()).get('/api/admin/stats');
    expect([401, 403]).toContain(res.status);
  });

  it('denies USER role access to /api/admin/stats with 403', async () => {
    await request(app.getHttpServer())
      .get('/api/admin/stats')
      .set('x-test-role', UserRole.USER)
      .expect(403);
  });

  it('allows ADMIN role access to /api/admin/stats and /api/admin/audit-logs', async () => {
    const statsRes = await request(app.getHttpServer())
      .get('/api/admin/stats')
      .set('x-test-role', UserRole.ADMIN)
      .expect(200);
    expect(statsRes.body.users.admins).toBe(1);

    await request(app.getHttpServer())
      .get('/api/admin/audit-logs')
      .set('x-test-role', UserRole.ADMIN)
      .expect(200);
  });
});

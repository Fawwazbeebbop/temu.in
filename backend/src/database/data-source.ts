import { DataSource } from 'typeorm';
import { loadDotEnv } from './load-env';
import { User } from '../users/entities/user.entity';
import { Category } from '../categories/entities/category.entity';
import { Item } from '../items/entities/item.entity';
import { Claim } from '../claims/entities/claim.entity';
import { AdminAuditLog } from '../audit/entities/admin-audit-log.entity';
import { InitialSchema1700000000000 } from './migrations/1700000000000-InitialSchema';
import { AddSecurityAndAuditFeatures1700000001000 } from './migrations/1700000001000-AddSecurityAndAuditFeatures';

loadDotEnv();

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USERNAME || 'temuin',
  password: process.env.DB_PASSWORD ?? 'temuin123',
  database: process.env.DB_NAME || 'temuin_db',
  extra: {
    allowPublicKeyRetrieval: true,
  },
  entities: [User, Category, Item, Claim, AdminAuditLog],
  migrations: [
    InitialSchema1700000000000,
    AddSecurityAndAuditFeatures1700000001000,
  ],
  synchronize: false,
});

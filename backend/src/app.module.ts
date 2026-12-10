import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module';
import { AuditModule } from './audit/audit.module';
import { AdminAuditLog } from './audit/entities/admin-audit-log.entity';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { Category } from './categories/entities/category.entity';
import { ClaimsModule } from './claims/claims.module';
import { Claim } from './claims/entities/claim.entity';
import { envValidationSchema } from './config/env.validation';
import { HealthModule } from './health/health.module';
import { Item } from './items/entities/item.entity';
import { ItemsModule } from './items/items.module';
import { User } from './users/entities/user.entity';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120,
      },
    ]),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 3306),
        username: configService.get<string>('DB_USERNAME', 'temuin'),
        password: configService.get<string>('DB_PASSWORD', 'temuin123'),
        database: configService.get<string>('DB_NAME', 'temuin_db'),
        extra: {
          allowPublicKeyRetrieval: true,
        },
        entities: [User, Category, Item, Claim, AdminAuditLog],
        synchronize: false,
      }),
    }),
    AuditModule,
    HealthModule,
    UsersModule,
    AuthModule,
    CategoriesModule,
    ItemsModule,
    ClaimsModule,
    AdminModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}

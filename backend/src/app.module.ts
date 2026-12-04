import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { envValidationSchema } from './config/env.validation';
import { HealthModule } from './health/health.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { ItemsModule } from './items/items.module';
import { ClaimsModule } from './claims/claims.module';
import { User } from './users/entities/user.entity';
import { Category } from './categories/entities/category.entity';
import { Item } from './items/entities/item.entity';
import { Claim } from './claims/entities/claim.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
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
        entities: [User, Category, Item, Claim],
        synchronize: false,
      }),
    }),
    HealthModule,
    UsersModule,
    AuthModule,
    CategoriesModule,
    ItemsModule,
    ClaimsModule,
  ],
})
export class AppModule {}

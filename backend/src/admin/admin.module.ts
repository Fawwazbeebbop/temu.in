import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Claim } from '../claims/entities/claim.entity';
import { Item } from '../items/entities/item.entity';
import { ItemsModule } from '../items/items.module';
import { User } from '../users/entities/user.entity';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, Item, Claim]), ItemsModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}

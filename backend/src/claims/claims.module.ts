import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Claim } from './entities/claim.entity';
import { Item } from '../items/entities/item.entity';
import { ClaimsService } from './claims.service';
import { ClaimsController } from './claims.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Claim, Item])],
  controllers: [ClaimsController],
  providers: [ClaimsService],
})
export class ClaimsModule {}

import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ItemType } from '../../common/enums/item-type.enum';
import { ItemStatus } from '../../common/enums/item-status.enum';
import { User } from '../../users/entities/user.entity';
import { Category } from '../../categories/entities/category.entity';
import { Claim } from '../../claims/entities/claim.entity';

@Entity('items')
@Index('IDX_items_type_status', ['type', 'status'])
@Index('IDX_items_category_id', ['categoryId'])
@Index('IDX_items_created_at', ['createdAt'])
export class Item {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'reporter_id' })
  reporterId: number;

  @Column({ name: 'category_id' })
  categoryId: number;

  @Column({ type: 'enum', enum: ItemType })
  type: ItemType;

  @Column({ length: 150 })
  name: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ length: 180 })
  location: string;

  @Column({ name: 'event_date', type: 'date' })
  eventDate: string;

  @Column({ name: 'image_url', type: 'varchar', length: 255, nullable: true })
  imageUrl: string | null;

  @Column({ type: 'enum', enum: ItemStatus, default: ItemStatus.OPEN })
  status: ItemStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reporter_id' })
  reporter: User;

  @ManyToOne(() => Category, (category) => category.items, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @OneToMany(() => Claim, (claim) => claim.item)
  claims: Claim[];
}

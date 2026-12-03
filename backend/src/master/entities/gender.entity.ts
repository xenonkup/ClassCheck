import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@ObjectType()
@Entity('master_gender')
export class Gender {
  @Field(() => Int)
  @PrimaryGeneratedColumn({ type: 'tinyint', unsigned: true })
  id: number;

  @Field()
  @Column({ type: 'char', length: 1 })
  code: string;

  @Field()
  @Column({ type: 'varchar', length: 20 })
  name: string;

  @Field()
  @Column({ name: 'name_en', type: 'varchar', length: 20 })
  nameEn: string;

  @Field(() => Int)
  @Column({ name: 'sort_order', type: 'tinyint', unsigned: true })
  sortOrder: number;

  @Field()
  @Column({ name: 'is_active', type: 'boolean' })
  isActive: boolean;
}

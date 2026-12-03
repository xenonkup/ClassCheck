import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@ObjectType()
@Entity('master_prefix')
export class Prefix {
  @Field(() => Int)
  @PrimaryGeneratedColumn({ type: 'tinyint', unsigned: true })
  id: number;

  @Field()
  @Column({ type: 'varchar', length: 50 })
  name: string;

  @Field()
  @Column({ name: 'short_name', type: 'varchar', length: 20 })
  shortName: string;

  @Field(() => Int, { nullable: true })
  @Column({
    name: 'gender_id',
    type: 'tinyint',
    unsigned: true,
    nullable: true,
  })
  genderId: number | null;

  @Field(() => Int)
  @Column({ name: 'sort_order', type: 'tinyint', unsigned: true })
  sortOrder: number;

  @Field()
  @Column({ name: 'is_active', type: 'boolean' })
  isActive: boolean;
}

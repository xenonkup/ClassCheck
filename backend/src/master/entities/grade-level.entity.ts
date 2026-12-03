import { ObjectType, Field, Int } from '@nestjs/graphql';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@ObjectType()
@Entity('grade_levels')
export class GradeLevel {
  @Field(() => Int)
  @PrimaryGeneratedColumn({ type: 'tinyint', unsigned: true })
  id: number;

  @Field()
  @Column({ type: 'varchar', length: 10 })
  code: string;

  @Field()
  @Column({ type: 'varchar', length: 50 })
  name: string;

  @Field()
  @Column({ name: 'full_name', type: 'varchar', length: 100 })
  fullName: string;

  @Field()
  @Column({ type: 'enum', enum: ['PRIMARY', 'SECONDARY'] })
  stage: string;

  @Field(() => Int)
  @Column({ name: 'sort_order', type: 'tinyint', unsigned: true })
  sortOrder: number;
}
